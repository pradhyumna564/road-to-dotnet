## The problem
**In plain words:** Design the **checkout** of an online store (or QuickBite's order flow): the customer clicks "Place order", and the system must **reserve the stock**, **take the payment exactly once**, **create the order**, and **tell the warehouse/restaurant**, even when services fail halfway, and even during a **flash sale** with 100× normal traffic.

> **Real life:** Buying the last concert ticket. The site must hold the seat while you pay, charge your card exactly once even if you click "Pay" twice, release the seat if payment fails, and not sell it to anyone else in the meantime.

This case study pulls together **sagas, idempotency, the outbox, caching and queues** from the earlier lessons.

## Step 1: Requirements and estimates
**Functional:**
- Cart → checkout → place order → payment → confirmation.
- Stock must never be oversold.
- Payment taken **exactly once** per order; refunds if the order can't be completed.
- Order history and status updates (Placed, Paid, Packed, Shipped/Out for delivery, Delivered, Cancelled).

**Non-functional:**
- **Correctness first** for stock and money (strong consistency where it matters).
- Checkout p99 under ~2 s (payment gateways are the slow part).
- Survive **flash sales**: e.g. 1,000 discounted phones, 500,000 people clicking at 12:00:00.

**Estimates (normal day):** 2 million orders/day ≈ 25/s, peak ~250/s; product page views ~100× that. Flash sale: ~500,000 requests in the first minute for one product.

## Step 2: Services and the happy path
```text
 Client ──► API gateway ──► Checkout / Order service (orchestrator)
                                   │
          ┌────────────────────────┼─────────────────────────┐
          ▼                        ▼                         ▼
   Inventory service        Payment service            Notification / Warehouse
   (stock, reservations)    (gateway: Razorpay/Stripe)  (react to OrderConfirmed events)
```

**Happy path:**
1. `POST /orders` with an **idempotency key** → Order created as `Pending`.
2. **Reserve** stock for each item (held for 10 minutes).
3. **Charge** the payment (with the same idempotency key passed to the payment gateway).
4. Mark the order `Confirmed`, **commit** the reservation (it becomes a real stock deduction).
5. Publish `OrderConfirmed` (via the **outbox**) → warehouse/restaurant, email, analytics.

Each service owns its own database, so steps 2–4 are **not** one ACID transaction. That's why we need the next sections.

## Step 3: Inventory reservation (never oversell)
**In plain words:** Don't subtract stock only after payment (two people could both pay for the last item), and don't subtract it permanently before payment (abandoned checkouts would lock stock forever). Instead, **reserve** it: a temporary hold that either becomes a sale or expires.

> **Real life:** A shop assistant puts a shirt behind the counter with your name on it for 30 minutes. If you come back and pay, it's yours; if not, it goes back on the rack.

**Stock fields:** `OnHand` (physically in the warehouse) and `Reserved` (held for checkouts). **Available = OnHand − Reserved.**

**Reserving atomically.** The check and the update must be **one** operation, or two checkouts can both see "1 left":

```sql
-- Succeeds only if enough is available; affects 0 rows otherwise (SQL Server / PostgreSQL)
UPDATE Inventory
SET    Reserved = Reserved + @qty
WHERE  ProductId = @productId
  AND  OnHand - Reserved >= @qty;

INSERT INTO Reservations (Id, OrderId, ProductId, Qty, ExpiresAt, Status)
VALUES (@id, @orderId, @productId, @qty, DATEADD(MINUTE, 10, SYSUTCDATETIME()), 'Held');
```

### The code: classes + a `Main` that calls them

`Main` plays the checkout service. First 10 customers try to grab the last 3 packs at the same moment (real threads), then four orders go through the full life of a hold: paid, failed, abandoned and out of stock. The lock stands in for the database running the conditional `UPDATE` above as one atomic statement.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;

public enum HoldStatus { Held, Committed, Released }

public class Reservation(string orderId, int qty, int expiresAt)
{
    public string OrderId { get; } = orderId;
    public int Qty { get; } = qty;
    public int ExpiresAt { get; } = expiresAt;
    public HoldStatus Status { get; set; } = HoldStatus.Held;
}

// Stands in for the Inventory row + Reservations table of one product
public class Inventory(int onHand)
{
    private readonly object _row = new();
    private readonly Dictionary<string, Reservation> _holds = new();
    public int OnHand { get; private set; } = onHand;
    public int Reserved { get; private set; }
    public int Available => OnHand - Reserved;

    public bool TryReserve(string orderId, int qty, int now)
    {
        lock (_row)                                             // = UPDATE ... WHERE OnHand - Reserved >= @qty
        {
            if (OnHand - Reserved < qty) return false;          // check and update together: no oversell
            Reserved += qty;
            _holds[orderId] = new Reservation(orderId, qty, expiresAt: now + 10);   // 10-minute hold
            return true;
        }
    }

    public void Commit(string orderId)                          // payment succeeded: the hold becomes a sale
    {
        lock (_row)
        {
            var h = _holds[orderId];
            if (h.Status != HoldStatus.Held) return;
            OnHand -= h.Qty; Reserved -= h.Qty; h.Status = HoldStatus.Committed;
        }
    }

    public void Release(string orderId)                         // payment failed or timed out: stock goes back
    {
        lock (_row)
        {
            var h = _holds[orderId];
            if (h.Status != HoldStatus.Held) return;
            Reserved -= h.Qty; h.Status = HoldStatus.Released;
        }
    }

    public List<string> ReleaseExpired(int now)                 // the background job that runs every minute
    {
        List<string> expired;
        lock (_row) expired = _holds.Values.Where(h => h.Status == HoldStatus.Held && h.ExpiresAt <= now).Select(h => h.OrderId).ToList();
        expired.ForEach(Release);
        return expired;
    }

    public override string ToString() => $"OnHand={OnHand} Reserved={Reserved} Available={Available}";
}

public static class Program
{
    public static void Main()
    {
        // 1. Ten customers press "Pay" for the last 3 packs at the same moment
        var rush = new Inventory(onHand: 3);
        int winners = 0;
        var threads = Enumerable.Range(1, 10).Select(i => new Thread(() =>
        {
            if (rush.TryReserve($"rush-{i}", 1, now: 0)) Interlocked.Increment(ref winners);
        })).ToList();
        threads.ForEach(t => t.Start());
        threads.ForEach(t => t.Join());
        Console.WriteLine($"Rush: {winners} of 10 checkouts got a hold -> {rush}");

        // 2. Four orders for 3 kits: one pays, one fails, one is abandoned, one is too late
        var stock = new Inventory(onHand: 3);
        foreach (var order in new[] { "A", "B", "C", "D" })
        {
            string result = stock.TryReserve(order, 1, now: 0) ? "held" : "OUT OF STOCK";
            Console.WriteLine($"t=0  reserve 1 for {order}: {result} -> {stock}");
        }
        stock.Commit("A");
        Console.WriteLine($"t=2  A paid, commit the hold -> {stock}");
        stock.Release("B");
        Console.WriteLine($"t=3  B payment failed, release -> {stock}");
        var expired = stock.ReleaseExpired(now: 11);
        Console.WriteLine($"t=11 expiry job released {string.Join(", ", expired)} -> {stock}");
    }
}
```

```java
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

enum HoldStatus { HELD, COMMITTED, RELEASED }

class Reservation {
    final String orderId; final int qty; final int expiresAt;
    HoldStatus status = HoldStatus.HELD;
    Reservation(String orderId, int qty, int expiresAt) { this.orderId = orderId; this.qty = qty; this.expiresAt = expiresAt; }
}

// Stands in for the Inventory row + Reservations table of one product
class Inventory {
    private final Map<String, Reservation> holds = new LinkedHashMap<>();
    private int onHand, reserved;
    Inventory(int onHand) { this.onHand = onHand; }

    synchronized boolean tryReserve(String orderId, int qty, int now) {   // = UPDATE ... WHERE OnHand - Reserved >= @qty
        if (onHand - reserved < qty) return false;                        // check and update together: no oversell
        reserved += qty;
        holds.put(orderId, new Reservation(orderId, qty, now + 10));      // 10-minute hold
        return true;
    }

    synchronized void commit(String orderId) {                            // payment succeeded: the hold becomes a sale
        Reservation h = holds.get(orderId);
        if (h.status != HoldStatus.HELD) return;
        onHand -= h.qty; reserved -= h.qty; h.status = HoldStatus.COMMITTED;
    }

    synchronized void release(String orderId) {                           // payment failed or timed out: stock goes back
        Reservation h = holds.get(orderId);
        if (h.status != HoldStatus.HELD) return;
        reserved -= h.qty; h.status = HoldStatus.RELEASED;
    }

    synchronized List<String> releaseExpired(int now) {                   // the background job that runs every minute
        List<String> expired = new ArrayList<>();
        for (Reservation h : holds.values()) if (h.status == HoldStatus.HELD && h.expiresAt <= now) expired.add(h.orderId);
        for (String id : expired) release(id);
        return expired;
    }

    @Override public synchronized String toString() {
        return "OnHand=" + onHand + " Reserved=" + reserved + " Available=" + (onHand - reserved);
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        // 1. Ten customers press "Pay" for the last 3 packs at the same moment
        Inventory rush = new Inventory(3);
        AtomicInteger winners = new AtomicInteger();
        List<Thread> threads = new ArrayList<>();
        for (int i = 1; i <= 10; i++) {
            String id = "rush-" + i;
            threads.add(new Thread(() -> { if (rush.tryReserve(id, 1, 0)) winners.incrementAndGet(); }));
        }
        for (Thread t : threads) t.start();
        for (Thread t : threads) t.join();
        System.out.println("Rush: " + winners.get() + " of 10 checkouts got a hold -> " + rush);

        // 2. Four orders for 3 kits: one pays, one fails, one is abandoned, one is too late
        Inventory stock = new Inventory(3);
        for (String order : List.of("A", "B", "C", "D")) {
            String result = stock.tryReserve(order, 1, 0) ? "held" : "OUT OF STOCK";
            System.out.println("t=0  reserve 1 for " + order + ": " + result + " -> " + stock);
        }
        stock.commit("A");
        System.out.println("t=2  A paid, commit the hold -> " + stock);
        stock.release("B");
        System.out.println("t=3  B payment failed, release -> " + stock);
        List<String> expired = stock.releaseExpired(11);
        System.out.println("t=11 expiry job released " + String.join(", ", expired) + " -> " + stock);
    }
}
```

```cpp
#include <atomic>
#include <iostream>
#include <map>
#include <mutex>
#include <string>
#include <thread>
#include <vector>
using namespace std;

enum class HoldStatus { Held, Committed, Released };

struct Reservation { string orderId; int qty; int expiresAt; HoldStatus status = HoldStatus::Held; };

// Stands in for the Inventory row + Reservations table of one product
class Inventory {
    mutable mutex row;
    map<string, Reservation> holds;
    int onHand, reserved = 0;

    void releaseLocked(const string& orderId) {
        Reservation& h = holds.at(orderId);
        if (h.status != HoldStatus::Held) return;
        reserved -= h.qty; h.status = HoldStatus::Released;
    }
public:
    explicit Inventory(int onHand) : onHand(onHand) {}

    bool tryReserve(const string& orderId, int qty, int now) {
        lock_guard lock(row);                                   // = UPDATE ... WHERE OnHand - Reserved >= @qty
        if (onHand - reserved < qty) return false;              // check and update together: no oversell
        reserved += qty;
        holds[orderId] = {orderId, qty, now + 10};              // 10-minute hold
        return true;
    }

    void commit(const string& orderId) {                        // payment succeeded: the hold becomes a sale
        lock_guard lock(row);
        Reservation& h = holds.at(orderId);
        if (h.status != HoldStatus::Held) return;
        onHand -= h.qty; reserved -= h.qty; h.status = HoldStatus::Committed;
    }

    void release(const string& orderId) { lock_guard lock(row); releaseLocked(orderId); }   // failed or timed out

    vector<string> releaseExpired(int now) {                    // the background job that runs every minute
        lock_guard lock(row);
        vector<string> expired;
        for (auto& [id, h] : holds) if (h.status == HoldStatus::Held && h.expiresAt <= now) expired.push_back(id);
        for (auto& id : expired) releaseLocked(id);
        return expired;
    }

    string describe() const {
        lock_guard lock(row);
        return "OnHand=" + to_string(onHand) + " Reserved=" + to_string(reserved) + " Available=" + to_string(onHand - reserved);
    }
};

int main() {
    // 1. Ten customers press "Pay" for the last 3 packs at the same moment
    Inventory rush(3);
    atomic<int> winners{0};
    vector<thread> threads;
    for (int i = 1; i <= 10; i++)
        threads.emplace_back([&, i] { if (rush.tryReserve("rush-" + to_string(i), 1, 0)) winners++; });
    for (auto& t : threads) t.join();
    cout << "Rush: " << winners << " of 10 checkouts got a hold -> " << rush.describe() << "\n";

    // 2. Four orders for 3 kits: one pays, one fails, one is abandoned, one is too late
    Inventory stock(3);
    for (string order : {"A", "B", "C", "D"}) {
        string result = stock.tryReserve(order, 1, 0) ? "held" : "OUT OF STOCK";
        cout << "t=0  reserve 1 for " << order << ": " << result << " -> " << stock.describe() << "\n";
    }
    stock.commit("A");
    cout << "t=2  A paid, commit the hold -> " << stock.describe() << "\n";
    stock.release("B");
    cout << "t=3  B payment failed, release -> " << stock.describe() << "\n";
    auto expired = stock.releaseExpired(11);
    string names;
    for (auto& id : expired) names += (names.empty() ? "" : ", ") + id;
    cout << "t=11 expiry job released " << names << " -> " << stock.describe() << "\n";
}
```

**Output**

```text
Rush: 3 of 10 checkouts got a hold -> OnHand=3 Reserved=3 Available=0
t=0  reserve 1 for A: held -> OnHand=3 Reserved=1 Available=2
t=0  reserve 1 for B: held -> OnHand=3 Reserved=2 Available=1
t=0  reserve 1 for C: held -> OnHand=3 Reserved=3 Available=0
t=0  reserve 1 for D: OUT OF STOCK -> OnHand=3 Reserved=3 Available=0
t=2  A paid, commit the hold -> OnHand=2 Reserved=2 Available=0
t=3  B payment failed, release -> OnHand=2 Reserved=1 Available=1
t=11 expiry job released C -> OnHand=2 Reserved=0 Available=2
```

**After payment:** **commit** the reservation: `OnHand -= qty`, `Reserved -= qty`, status `Committed`.
**If payment fails or the timer runs out:** **release** it: `Reserved -= qty`, status `Released`. A background job releases expired holds every minute.

> **Watch out:** showing "In stock" on the product page from a **cache** is fine (it's a hint), but the decision at checkout must use this atomic update on the source of truth.

> Remember: reserve with an atomic conditional update, commit on payment, release on failure or timeout.

## Step 4: Payment idempotency (charge exactly once)
**What can go wrong:**
- The customer double-clicks "Pay".
- The app times out waiting for the gateway and retries, but the first attempt had actually succeeded.
- A message is redelivered to the payment worker.

Any of these can **charge the card twice**: the worst bug an e-commerce company can have.

**Protection at every layer:**
1. **Client → API:** the app generates an **idempotency key** per checkout attempt; the Order API stores key → result and replays the result for repeats (see *API design → Idempotency keys*).
2. **One payment per order:** a unique constraint on `Payments(OrderId)` where status is successful.
3. **API → payment gateway:** pass your key (or the order id) as the gateway's idempotency key; Stripe and Razorpay will return the original charge instead of charging again.
4. **Unknown outcomes:** if the gateway call times out, **don't blindly retry with a new key**. Query the gateway for the payment's status, or wait for its **webhook**.
5. **Webhooks are retried by the gateway**, so the webhook handler is idempotent too (store processed event ids).

**Reconciliation:** a daily job compares your payment records with the gateway's settlement report and flags mismatches (paid but no order, order but no payment). Every serious payments system has this safety net.

> **Real life:** a cashier who gets distracted mid-transaction checks the card machine's receipt log before swiping again, instead of just swiping a second time "to be safe".

> Remember: idempotency key from the client, passed all the way to the gateway; one successful payment per order; query, don't re-charge, on timeouts; reconcile daily.

## Step 5: The checkout saga
Steps across Inventory, Payment and Order can't share one transaction, so checkout is a **saga** (see *Microservices → Saga*): local transactions plus **compensations**.

```text
Step                          Compensation if a later step fails
1. Create order (Pending)     → mark order Cancelled
2. Reserve stock              → release reservation
3. Charge payment             → refund payment
4. Confirm order + commit stock   (no later step can fail it)
5. Publish OrderConfirmed via the outbox → warehouse, email, analytics
```

**Orchestration** suits checkout: the flow is critical, has several failure cases, and needs to be easy to read and monitor. The Order service (or a workflow engine) runs it and **saves its progress** after every step, so it can resume after a crash.

```csharp
public async Task<CheckoutResult> CheckoutAsync(Order order, string idempotencyKey)
{
    await _orders.CreatePendingAsync(order);                                     // 1

    if (!await _inventory.ReserveAllAsync(order.Id, order.Lines))                // 2
    {
        await _orders.CancelAsync(order.Id, "Out of stock");
        return CheckoutResult.OutOfStock;
    }

    PaymentResult pay;
    try
    {
        pay = await _payments.ChargeAsync(order.Id, order.Total, idempotencyKey);   // 3 (idempotent at the gateway)
    }
    catch (TimeoutException)
    {
        await _orders.MarkPaymentPendingAsync(order.Id);    // outcome unknown: a webhook/status check finishes the saga later
        return CheckoutResult.Processing;
    }

    if (!pay.Succeeded)
    {
        await _inventory.ReleaseAllAsync(order.Id);                              // compensate step 2
        await _orders.CancelAsync(order.Id, "Payment failed");                   // compensate step 1
        return CheckoutResult.PaymentFailed;
    }

    await _orders.ConfirmWithOutboxAsync(order.Id, pay.PaymentId);              // 4 + 5: one DB transaction writes OrderConfirmed to the outbox
    await _inventory.CommitAllAsync(order.Id);                                   // idempotent; retried by a background job if it fails
    return CheckoutResult.Confirmed;
}
```

**If something fails after payment** (e.g. the restaurant rejects the order), the compensation is a **refund**, and the customer is told clearly. The UI shows honest intermediate states ("Payment received, confirming your order…").

**Tools:** MassTransit sagas/state machines, NServiceBus, Azure Durable Functions, Temporal, or Dapr Workflows persist saga state and handle retries.

> Remember: checkout = orchestrated saga: reserve → pay → confirm, with release and refund as compensations; publish events through the outbox.

## Step 6: Flash sales
**The problem:** 1,000 phones at ₹9,999, 500,000 people clicking "Buy" at exactly 12:00:00. Without care: the database row for that product becomes a **hot spot** (every request locks the same row), pages time out, and the site goes down for everyone.

> **Real life:** a store opening its doors for a Black Friday deal. If everyone rushes the single counter, nobody gets served. Successful stores hand out numbered tokens at the door (only as many as there are items), then serve token holders calmly.

**Techniques, from the edge inwards:**
1. **Serve the sale page from a CDN / cache.** Static content and the countdown are cached; only the "Buy" click reaches your servers.
2. **Rate limit and protect at the edge.** Per-user and per-IP limits, bot detection, CAPTCHA before the sale starts.
3. **Pre-load the stock count into Redis** and decrement it **atomically** there (`DECR` or a Lua script). Redis handles ~100k operations/s on one key; the SQL row doesn't need to see the stampede.
4. **Only winners go further.** If the Redis decrement result is ≥ 0, the user gets a **token/reservation** and continues to normal checkout; otherwise they get "Sold out" instantly. 499,000 requests end at Redis.
5. **Queue the winners** for order creation and payment, so the database sees a steady 1,000 orders over a minute or two, not a spike.
6. **Virtual waiting room** (Queue-it, Azure Front Door rules): let users in at a controlled rate.
7. **Unpaid reservations expire** and the units go back to Redis stock for the next people.

```csharp
// Atomic "take one unit" in Redis; the SQL reservation happens afterwards for winners only
public async Task<bool> TryClaimAsync(string saleId, string userId)
{
    var db = _redis.GetDatabase();
    if (!await db.SetAddAsync($"sale:{saleId}:buyers", userId)) return false;   // one unit per user
    long left = await db.StringDecrementAsync($"sale:{saleId}:stock");
    if (left >= 0) return true;                                                  // winner → continue to checkout

    await db.StringIncrementAsync($"sale:{saleId}:stock");                       // went below zero: undo
    await db.SetRemoveAsync($"sale:{saleId}:buyers", userId);
    return false;                                                                // sold out
}
```

**Keep the sale isolated:** run it on separate capacity or a separate service, so the rest of the store keeps working even if the sale struggles.

### The code: classes + a `Main` that calls them

`Main` plays a crowd of users tapping "Buy" for a sale with 3 units. The claim is one atomic step (in production: Redis commands or a Lua script); here a lock does the same job.

```csharp
using System;
using System.Collections.Generic;

public class FlashSale(int stock)
{
    private int _stock = stock;
    private readonly HashSet<string> _buyers = new();
    private readonly object _lock = new();
    public int StockLeft => _stock;

    public string TryClaim(string userId)
    {
        lock (_lock)
        {
            if (!_buyers.Add(userId)) return "already claimed (one per user)";
            if (--_stock >= 0) return "won";                    // took a unit
            _stock++;                                           // went below zero: undo
            _buyers.Remove(userId);
            return "sold out";
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var sale = new FlashSale(stock: 3);
        foreach (var user in new[] { "U1", "U2", "U2", "U3", "U4", "U5" })
            Console.WriteLine($"{user}: {sale.TryClaim(user)}");
        Console.WriteLine($"Stock left: {sale.StockLeft}");
    }
}
```

```java
import java.util.HashSet;
import java.util.Set;

class FlashSale {
    private int stock;
    private final Set<String> buyers = new HashSet<>();
    FlashSale(int stock) { this.stock = stock; }
    synchronized int stockLeft() { return stock; }

    synchronized String tryClaim(String userId) {
        if (!buyers.add(userId)) return "already claimed (one per user)";
        if (--stock >= 0) return "won";                         // took a unit
        stock++;                                                // went below zero: undo
        buyers.remove(userId);
        return "sold out";
    }
}

public class Main {
    public static void main(String[] args) {
        FlashSale sale = new FlashSale(3);
        for (String user : new String[] { "U1", "U2", "U2", "U3", "U4", "U5" })
            System.out.println(user + ": " + sale.tryClaim(user));
        System.out.println("Stock left: " + sale.stockLeft());
    }
}
```

```cpp
#include <iostream>
#include <mutex>
#include <set>
#include <string>
using namespace std;

class FlashSale {
public:
    explicit FlashSale(int stock) : stock_(stock) {}
    int stockLeft() { lock_guard<mutex> g(lock_); return stock_; }

    string tryClaim(const string& userId) {
        lock_guard<mutex> g(lock_);
        if (!buyers_.insert(userId).second) return "already claimed (one per user)";
        if (--stock_ >= 0) return "won";                        // took a unit
        stock_++;                                               // went below zero: undo
        buyers_.erase(userId);
        return "sold out";
    }
private:
    int stock_;
    set<string> buyers_;
    mutex lock_;
};

int main() {
    FlashSale sale(3);
    for (string user : {"U1", "U2", "U2", "U3", "U4", "U5"})
        cout << user << ": " << sale.tryClaim(user) << "\n";
    cout << "Stock left: " << sale.stockLeft() << "\n";
}
```

**Output**

```text
U1: won
U2: won
U2: already claimed (one per user)
U3: won
U4: sold out
U5: sold out
Stock left: 0
```

> Remember: cache the page, limit at the edge, count stock in Redis atomically, let only winners reach the database, and queue the rest of the work.

## The full design
```text
 Users ──► CDN (product pages, images) ──► API gateway (auth, rate limits, waiting room)
                                               │
              ┌────────────────────────────────┼──────────────────────────────┐
              ▼                                ▼                              ▼
       Catalog service                 Order service (saga orchestrator)   Cart service
       (SQL + Redis cache,             │  idempotency keys, outbox        (Redis)
        search index)                  │
                     ┌─────────────────┼────────────────────┐
                     ▼                 ▼                    ▼
              Inventory service   Payment service ◄── webhooks ── Payment gateway
              (SQL; Redis for     (SQL; idempotent;              (Stripe / Razorpay)
               flash-sale stock)   reconciliation job)
                                       │
                         Outbox relay ──► Service Bus topic "orders"
                                               ├──► Warehouse / Restaurant
                                               ├──► Notification service
                                               └──► Analytics
```

## Interview answers
**How do you prevent overselling inventory?**
Reserve stock at checkout with a single atomic conditional update on the source of truth, incrementing reserved only where on-hand minus reserved is enough, so concurrent checkouts can't both take the last unit. The reservation expires after a few minutes if unpaid and is committed into a real deduction after payment. Cached stock levels are only a display hint; for flash sales, an atomic Redis counter fronts the database so only winners reach it.

**How do you make sure a customer is charged only once?**
Use idempotency at every layer: a client-generated key on the order or checkout API, a unique constraint allowing one successful payment per order, and the same key passed to the payment gateway, which then returns the original charge on a repeat. On a timeout, query the gateway or wait for its webhook instead of charging again; webhooks are handled idempotently, and a daily reconciliation against the gateway's records catches anything that slips through.

**How do you keep orders, payments and inventory consistent across services?**
With a saga, usually orchestrated for checkout: create a pending order, reserve stock, charge payment, then confirm, with compensations (release the reservation, refund the payment, cancel the order) when a later step fails. Progress is persisted so the saga can resume after crashes, all steps are idempotent, and events are published through a transactional outbox so the database and messages never disagree.

**How would you handle a flash sale?**
Serve the page from a CDN; apply rate limits, bot protection and possibly a waiting room at the edge; preload the stock count into Redis and claim units with atomic decrements, so most requests are answered "sold out" without touching the database. Winners get a time-limited reservation and go through normal checkout, with order creation queued so the database sees a steady flow, and unpaid reservations return to stock. The sale runs on isolated capacity so the rest of the store is unaffected.

**What happens if payment succeeds but confirming the order fails?**
The saga must not lose that payment. Because progress is persisted, a retry or background job completes the confirmation idempotently; if the order genuinely can't be fulfilled, the compensation is an automatic refund and a clear message to the customer. Reconciliation between payment records, gateway settlements and orders acts as the final safety net.
