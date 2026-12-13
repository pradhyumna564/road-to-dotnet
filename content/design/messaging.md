## Why use messages at all?
**In plain words:** Normally one service calls another and **waits** for the answer (synchronous, like an HTTP call). With **messaging**, a service drops a message into a **queue or topic** and carries on; another service picks it up and processes it **later** (asynchronous).

> **Real life:** A phone call vs a WhatsApp message. A call needs the other person to answer **right now**; if they're busy, you're stuck. A message is left for them; they read it when they're free, and you get on with your day.

**The problem in QuickBite.** When an order is placed, the Order service calls: Payment → Restaurant → Delivery → Email → SMS → Loyalty points → Analytics, one after another.
- The customer waits for **all seven** (slow).
- If the Email service is down, does the whole order fail? (fragile)
- At dinner time, a spike in orders overloads every service at once (no buffer).

**With messaging:** the Order service does only what must happen now (save the order, take payment), then publishes **`OrderPlaced`**. Email, SMS, loyalty and analytics each pick it up in their own time.

```text
                                     ┌──► Email service
 Order service ──► [ OrderPlaced ] ──┼──► SMS service
  (responds to                       ├──► Loyalty service
   the customer at once)             └──► Analytics
```

**What messaging gives you:**
- **Decoupling:** the sender doesn't know or care who listens.
- **Resilience:** if a consumer is down, messages wait in the queue until it's back.
- **Load levelling:** a sudden spike fills the queue; workers drain it at a steady pace instead of crashing.
- **Scaling:** add more consumers to process faster.

**What it costs you:** things happen **eventually**, not instantly; debugging spans several services; and you must handle duplicates and failures (covered below).

> Remember: use messaging for work that doesn't need to finish before you answer the user.

## Queues vs publish/subscribe
**In plain words:**
- **Queue (point-to-point):** each message is processed by **exactly one** consumer. Several workers can share the queue, but each message goes to only one of them.
- **Pub/sub (topics):** each message is delivered to **every** subscriber. Each subscriber gets its own copy.

> **Real life:** A **queue** is the token system at a bank: each token is called by one free counter. **Pub/sub** is a WhatsApp group: everyone in the group receives every message.

```text
Queue:      Producer ──► [ m1 m2 m3 ] ──► Worker A gets m1
                                      └──► Worker B gets m2   (each message once)

Pub/sub:    Producer ──► Topic ──► Subscription "email"     gets m1, m2, m3
                               └──► Subscription "analytics" gets m1, m2, m3
```

| | Queue | Pub/sub topic |
|---|---|---|
| Each message goes to | One consumer | Every subscriber |
| Typical message | A **command**: "send this email", "resize this image" | An **event**: "order was placed" |
| Adding consumers | Shares the work (faster) | Adds a new reaction (another copy) |
| Azure Service Bus | Queue | Topic + subscriptions |

**Commands vs events:**
- A **command** says "please do X" (`SendWelcomeEmail`), has one intended handler, and is named in the imperative.
- An **event** says "X happened" (`OrderPlaced`), may have zero or many listeners, and is named in the past tense. The publisher doesn't expect anything back.

> Remember: queue = one worker per message (share work); pub/sub = everyone gets a copy (broadcast events).

## Delivery guarantees and idempotency
**In plain words:** Networks and servers fail at awkward moments. A consumer might process a message and crash **before** telling the broker "done". The broker then delivers it again. So brokers offer one of these guarantees:

| Guarantee | Meaning | Risk |
|---|---|---|
| **At-most-once** | Delivered 0 or 1 times | Messages can be **lost** |
| **At-least-once** (most common) | Delivered 1 or more times | **Duplicates** |
| **Exactly-once** | Exactly 1 time | Very hard end to end; usually "effectively once" = at-least-once + idempotency |

Almost every real system uses **at-least-once**, so **your consumers must handle duplicates safely**. That property is called **idempotency**: processing the same message twice has the same effect as processing it once.

> **Real life:** Pressing a lift button five times doesn't call five lifts. The button is idempotent. "Add ₹100 to wallet" is **not** idempotent: processing it twice adds ₹200.

**How to make a consumer idempotent:**
1. **Natural idempotency:** "set order status to Delivered" is safe to repeat; "add ₹100" isn't. Prefer "set" over "add".
2. **Remember processed message ids:** store each message id in a table with a unique constraint, **in the same transaction** as the work. If the id is already there, skip.
3. **Use business keys:** a unique constraint on `(order_id, type)` for refunds means a second refund insert simply fails.

```csharp
public class WalletCreditHandler
{
    private readonly AppDbContext _db;
    public WalletCreditHandler(AppDbContext db) => _db = db;

    public async Task HandleAsync(WalletCredited msg)
    {
        // ProcessedMessages has a UNIQUE index on MessageId
        if (await _db.ProcessedMessages.AnyAsync(p => p.MessageId == msg.MessageId))
            return;                                                     // duplicate → already done, skip

        await using var tx = await _db.Database.BeginTransactionAsync();
        var wallet = await _db.Wallets.SingleAsync(w => w.CustomerId == msg.CustomerId);
        wallet.Balance += msg.Amount;                                   // the real work
        _db.ProcessedMessages.Add(new ProcessedMessage { MessageId = msg.MessageId });   // record it in the SAME transaction
        await _db.SaveChangesAsync();                                   // if a duplicate races us, the unique index throws
        await tx.CommitAsync();
    }
}
```

```java
@Transactional
public void handle(WalletCredited msg) {
    if (processedRepo.existsById(msg.messageId())) return;            // already processed
    Wallet w = walletRepo.findByCustomerId(msg.customerId());
    w.setBalance(w.getBalance().add(msg.amount()));
    processedRepo.save(new ProcessedMessage(msg.messageId()));        // same transaction; unique key stops races
}
```

```python
def handle(msg, conn):
    with conn:                                                         # one transaction
        cur = conn.cursor()
        cur.execute("SELECT 1 FROM processed_messages WHERE id = %s", (msg["id"],))
        if cur.fetchone():
            return                                                     # duplicate
        cur.execute("UPDATE wallets SET balance = balance + %s WHERE customer_id = %s",
                    (msg["amount"], msg["customer_id"]))
        cur.execute("INSERT INTO processed_messages (id) VALUES (%s)", (msg["id"],))   # unique id
```

> **Watch out:** checking "already processed?" and then doing the work in **separate** transactions isn't enough: two copies can pass the check at the same moment. The unique constraint in the same transaction is what makes it safe.

### Run it: the complete program

`Main` plays the message broker. It delivers one message twice (which really happens with at-least-once delivery); the handler notices and skips the duplicate, so the wallet is credited once.

```csharp
using System;
using System.Collections.Generic;

public record WalletCredited(string MessageId, string CustomerId, decimal Amount);

public class FakeDb                                     // stands in for the database
{
    public Dictionary<string, decimal> Wallets { get; } = new() { ["C42"] = 0 };
    public HashSet<string> ProcessedMessages { get; } = new();   // in SQL: a table with a UNIQUE MessageId
}

public class WalletCreditHandler(FakeDb db)
{
    public void Handle(WalletCredited msg)
    {
        if (db.ProcessedMessages.Contains(msg.MessageId))
        {
            Console.WriteLine($"{msg.MessageId}: duplicate, skipped");
            return;
        }
        // In a real database these two writes go in ONE transaction
        db.Wallets[msg.CustomerId] += msg.Amount;              // the real work
        db.ProcessedMessages.Add(msg.MessageId);               // remember we did it
        Console.WriteLine($"{msg.MessageId}: credited {msg.Amount}, balance {db.Wallets[msg.CustomerId]}");
    }
}

public static class Program
{
    public static void Main()
    {
        var db = new FakeDb();
        var handler = new WalletCreditHandler(db);

        var deliveries = new[]
        {
            new WalletCredited("m1", "C42", 100),
            new WalletCredited("m2", "C42", 50),
            new WalletCredited("m1", "C42", 100),              // redelivered: the ack for m1 was lost
            new WalletCredited("m3", "C42", 25),
        };
        foreach (var msg in deliveries) handler.Handle(msg);
        Console.WriteLine($"Final balance: {db.Wallets["C42"]} (would be 275 without the check)");
    }
}
```

```java
import java.util.*;

class WalletCredited {
    final String messageId, customerId; final int amount;
    WalletCredited(String messageId, String customerId, int amount) { this.messageId = messageId; this.customerId = customerId; this.amount = amount; }
}

class FakeDb {                                          // stands in for the database
    final Map<String, Integer> wallets = new HashMap<>(Map.of("C42", 0));
    final Set<String> processedMessages = new HashSet<>();   // in SQL: a table with a UNIQUE MessageId
}

class WalletCreditHandler {
    private final FakeDb db;
    WalletCreditHandler(FakeDb db) { this.db = db; }

    void handle(WalletCredited msg) {
        if (db.processedMessages.contains(msg.messageId)) {
            System.out.println(msg.messageId + ": duplicate, skipped");
            return;
        }
        // In a real database these two writes go in ONE transaction
        db.wallets.merge(msg.customerId, msg.amount, Integer::sum);   // the real work
        db.processedMessages.add(msg.messageId);                       // remember we did it
        System.out.println(msg.messageId + ": credited " + msg.amount + ", balance " + db.wallets.get(msg.customerId));
    }
}

public class Main {
    public static void main(String[] args) {
        FakeDb db = new FakeDb();
        WalletCreditHandler handler = new WalletCreditHandler(db);

        List<WalletCredited> deliveries = List.of(
            new WalletCredited("m1", "C42", 100),
            new WalletCredited("m2", "C42", 50),
            new WalletCredited("m1", "C42", 100),              // redelivered: the ack for m1 was lost
            new WalletCredited("m3", "C42", 25));
        for (WalletCredited msg : deliveries) handler.handle(msg);
        System.out.println("Final balance: " + db.wallets.get("C42") + " (would be 275 without the check)");
    }
}
```

```python
class FakeDb:                                      # stands in for the database
    def __init__(self):
        self.wallets = {"C42": 0}
        self.processed_messages = set()            # in SQL: a table with a UNIQUE MessageId

class WalletCreditHandler:
    def __init__(self, db):
        self.db = db

    def handle(self, msg):
        if msg["id"] in self.db.processed_messages:
            print(f"{msg['id']}: duplicate, skipped")
            return
        # In a real database these two writes go in ONE transaction
        self.db.wallets[msg["customer"]] += msg["amount"]     # the real work
        self.db.processed_messages.add(msg["id"])             # remember we did it
        print(f"{msg['id']}: credited {msg['amount']}, balance {self.db.wallets[msg['customer']]}")


if __name__ == "__main__":
    db = FakeDb()
    handler = WalletCreditHandler(db)
    deliveries = [
        {"id": "m1", "customer": "C42", "amount": 100},
        {"id": "m2", "customer": "C42", "amount": 50},
        {"id": "m1", "customer": "C42", "amount": 100},    # redelivered: the ack for m1 was lost
        {"id": "m3", "customer": "C42", "amount": 25},
    ]
    for msg in deliveries:
        handler.handle(msg)
    print(f"Final balance: {db.wallets['C42']} (would be 275 without the check)")
```

```cpp
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>
using namespace std;

struct WalletCredited { string messageId, customerId; int amount; };

struct FakeDb {                                         // stands in for the database
    map<string, int> wallets = {{"C42", 0}};
    set<string> processedMessages;                      // in SQL: a table with a UNIQUE MessageId
};

class WalletCreditHandler {
public:
    explicit WalletCreditHandler(FakeDb& db) : db_(db) {}
    void handle(const WalletCredited& msg) {
        if (db_.processedMessages.count(msg.messageId)) {
            cout << msg.messageId << ": duplicate, skipped\n";
            return;
        }
        // In a real database these two writes go in ONE transaction
        db_.wallets[msg.customerId] += msg.amount;              // the real work
        db_.processedMessages.insert(msg.messageId);            // remember we did it
        cout << msg.messageId << ": credited " << msg.amount << ", balance " << db_.wallets[msg.customerId] << "\n";
    }
private:
    FakeDb& db_;
};

int main() {
    FakeDb db;
    WalletCreditHandler handler(db);
    vector<WalletCredited> deliveries = {
        {"m1", "C42", 100},
        {"m2", "C42", 50},
        {"m1", "C42", 100},                                     // redelivered: the ack for m1 was lost
        {"m3", "C42", 25},
    };
    for (auto& msg : deliveries) handler.handle(msg);
    cout << "Final balance: " << db.wallets["C42"] << " (would be 275 without the check)\n";
}
```

**Output**

```text
m1: credited 100, balance 100
m2: credited 50, balance 150
m1: duplicate, skipped
m3: credited 25, balance 175
Final balance: 175 (would be 275 without the check)
```

> Remember: assume every message can arrive twice. Make handlers idempotent with "set, don't add", or a processed-ids table in the same transaction.

> **In real projects:** Payment webhooks (Stripe/Razorpay resend them), Service Bus and Kafka consumers, and background jobs all use idempotency keys. Service Bus also offers duplicate detection by `MessageId` within a time window.

## Retries, dead-letter queues and ordering
**Retries.** If processing fails (a timeout, the database is busy), the message is retried, ideally with **exponential backoff** (wait 1 s, 2 s, 4 s, 8 s…) so you don't hammer a struggling service.

**Dead-letter queue (DLQ).** After N failed attempts (say, 5), the message is moved to a separate **dead-letter queue** instead of being retried forever. A message that can **never** succeed (bad data, a bug) is called a **poison message**; without a DLQ it would block or waste workers endlessly.

> **Real life:** A letter with an unreadable address is tried a few times, then goes to the post office's "undeliverable mail" shelf, where a person looks at it, instead of circling the city forever.

- Monitor DLQ size and alert on it.
- Fix the cause, then **replay** the dead-lettered messages.

**Ordering.** Many brokers don't guarantee global order, especially with several consumers. If order matters **per entity** (all events for order #42 must be processed in sequence: Placed → Paid → Delivered):
- **Kafka:** use the order id as the **message key**; all messages with the same key go to the same partition, which is processed in order.
- **Azure Service Bus:** use **sessions** with `SessionId = orderId`.
- Or make consumers tolerate disorder: include a version/sequence number and ignore older updates.

> Remember: retries with backoff for temporary failures; a DLQ for poison messages; partition keys or sessions when per-entity order matters.

## The outbox pattern
**The problem: the "dual write".** The Order service must **save the order to the database** *and* **publish `OrderPlaced`** to the broker. These are two different systems, so one can succeed while the other fails:
- Saved, but the app crashes before publishing → the order exists but nobody is notified (no email, no delivery).
- Published, but the database save fails → the restaurant starts cooking an order that doesn't exist.

**In plain words:** The **outbox pattern** writes the message into an **`Outbox` table in the same database transaction** as the business data. A separate background process reads the outbox and publishes the messages to the broker, marking them as sent. Either both the order and its message are saved, or neither is.

> **Real life:** Instead of posting a letter yourself on the way out (and maybe forgetting), you put it in your office's **outbox tray** as part of finishing the job. The office mail clerk collects the tray regularly and posts everything in it.

```text
 1. One DB transaction:   INSERT Orders ...   +   INSERT Outbox (OrderPlaced, json)
 2. Outbox relay (background, every second):  read unsent rows → publish to broker → mark as sent
 3. Consumers: idempotent (the relay may publish a message twice if it crashes after publishing)
```

```csharp
// 1. Save the order and the outbox message together
public async Task PlaceOrderAsync(Order order)
{
    _db.Orders.Add(order);
    _db.OutboxMessages.Add(new OutboxMessage
    {
        Id = Guid.NewGuid(),
        Type = "OrderPlaced",
        Payload = JsonSerializer.Serialize(new { order.Id, order.CustomerId, order.Total }),
        CreatedAt = DateTime.UtcNow
    });
    await _db.SaveChangesAsync();                  // ONE transaction: both rows or neither
}

// 2. A background service relays unsent messages to the broker
public class OutboxRelay(IServiceScopeFactory scopes, ServiceBusSender sender) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            using var scope = scopes.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var pending = await db.OutboxMessages.Where(m => m.SentAt == null)
                                  .OrderBy(m => m.CreatedAt).Take(50).ToListAsync(ct);
            foreach (var m in pending)
            {
                await sender.SendMessageAsync(new ServiceBusMessage(m.Payload) { MessageId = m.Id.ToString(), Subject = m.Type }, ct);
                m.SentAt = DateTime.UtcNow;
            }
            await db.SaveChangesAsync(ct);
            await Task.Delay(TimeSpan.FromSeconds(1), ct);
        }
    }
}
```

```java
@Transactional                                       // one transaction for both inserts
public void placeOrder(Order order) {
    orderRepo.save(order);
    outboxRepo.save(new OutboxMessage(UUID.randomUUID(), "OrderPlaced", toJson(order)));
}

@Scheduled(fixedDelay = 1000)                        // relay
public void relay() {
    for (OutboxMessage m : outboxRepo.findTop50BySentAtIsNullOrderByCreatedAt()) {
        broker.publish(m.getType(), m.getPayload(), m.getId());
        m.setSentAt(Instant.now());
        outboxRepo.save(m);
    }
}
```

```python
def place_order(conn, order):
    with conn:                                        # one transaction
        cur = conn.cursor()
        cur.execute("INSERT INTO orders (id, customer_id, total) VALUES (%s, %s, %s)",
                    (order["id"], order["customer_id"], order["total"]))
        cur.execute("INSERT INTO outbox (id, type, payload) VALUES (%s, %s, %s)",
                    (str(uuid.uuid4()), "OrderPlaced", json.dumps(order)))

def relay_once(conn, broker):
    with conn:
        cur = conn.cursor()
        cur.execute("SELECT id, type, payload FROM outbox WHERE sent_at IS NULL ORDER BY created_at LIMIT 50")
        for mid, mtype, payload in cur.fetchall():
            broker.publish(mtype, payload, message_id=mid)
            cur.execute("UPDATE outbox SET sent_at = now() WHERE id = %s", (mid,))
```

The **inbox pattern** is the mirror image on the consumer side: store incoming message ids in an `Inbox` table (exactly the idempotency table above).

### Run it: the complete program

`Main` plays the API saving orders and the background relay that publishes them. One save fails half-way (nothing is stored, so no stray event), and the broker is down once (the message waits in the outbox and goes out on the next run).

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OutboxMessage(string Id, string Type, string Payload) { public bool Sent { get; set; } }

public class FakeDb                                         // a tiny "database" with all-or-nothing commits
{
    public List<string> Orders { get; } = new();
    public List<OutboxMessage> Outbox { get; } = new();

    public void SaveInTransaction(string orderId, OutboxMessage msg, bool crashBeforeCommit)
    {
        var pendingOrders = new List<string> { orderId };   // changes are staged first...
        var pendingOutbox = new List<OutboxMessage> { msg };
        if (crashBeforeCommit) throw new Exception("connection lost");
        Orders.AddRange(pendingOrders);                     // ...and applied together on commit
        Outbox.AddRange(pendingOutbox);
    }
}

public class FakeBroker
{
    public int FailuresLeft { get; set; }
    public void Publish(OutboxMessage m)
    {
        if (FailuresLeft > 0) { FailuresLeft--; throw new Exception("broker unavailable"); }
        Console.WriteLine($"  published {m.Type} {m.Payload}");
    }
}

public class OrderService(FakeDb db)
{
    public void PlaceOrder(string orderId, bool crash = false)
    {
        try
        {
            db.SaveInTransaction(orderId, new OutboxMessage($"msg-{orderId}", "OrderPlaced", orderId), crash);
            Console.WriteLine($"PlaceOrder {orderId}: saved order + outbox row");
        }
        catch (Exception ex) { Console.WriteLine($"PlaceOrder {orderId}: failed ({ex.Message}), nothing saved"); }
    }
}

public class OutboxRelay(FakeDb db, FakeBroker broker)     // in ASP.NET Core this is a BackgroundService loop
{
    public void RunOnce(int run)
    {
        Console.WriteLine($"Relay run {run}:");
        foreach (var m in db.Outbox.Where(m => !m.Sent))
        {
            try { broker.Publish(m); m.Sent = true; }
            catch (Exception ex) { Console.WriteLine($"  {m.Id} not sent ({ex.Message}), will retry"); break; }
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var db = new FakeDb();
        var broker = new FakeBroker();
        var orders = new OrderService(db);
        var relay = new OutboxRelay(db, broker);

        orders.PlaceOrder("1001");
        orders.PlaceOrder("1002", crash: true);
        relay.RunOnce(1);
        orders.PlaceOrder("1003");
        broker.FailuresLeft = 1;
        relay.RunOnce(2);
        relay.RunOnce(3);
        Console.WriteLine($"Orders in DB: {string.Join(", ", db.Orders)} | unsent outbox rows: {db.Outbox.Count(m => !m.Sent)}");
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;

class OutboxMessage {
    final String id, type, payload; boolean sent;
    OutboxMessage(String id, String type, String payload) { this.id = id; this.type = type; this.payload = payload; }
}

class FakeDb {                                              // a tiny "database" with all-or-nothing commits
    final List<String> orders = new ArrayList<>();
    final List<OutboxMessage> outbox = new ArrayList<>();

    void saveInTransaction(String orderId, OutboxMessage msg, boolean crashBeforeCommit) {
        List<String> pendingOrders = List.of(orderId);      // changes are staged first...
        List<OutboxMessage> pendingOutbox = List.of(msg);
        if (crashBeforeCommit) throw new RuntimeException("connection lost");
        orders.addAll(pendingOrders);                       // ...and applied together on commit
        outbox.addAll(pendingOutbox);
    }
}

class FakeBroker {
    int failuresLeft = 0;
    void publish(OutboxMessage m) {
        if (failuresLeft > 0) { failuresLeft--; throw new RuntimeException("broker unavailable"); }
        System.out.println("  published " + m.type + " " + m.payload);
    }
}

class OrderService {
    private final FakeDb db;
    OrderService(FakeDb db) { this.db = db; }

    void placeOrder(String orderId, boolean crash) {
        try {
            db.saveInTransaction(orderId, new OutboxMessage("msg-" + orderId, "OrderPlaced", orderId), crash);
            System.out.println("PlaceOrder " + orderId + ": saved order + outbox row");
        } catch (RuntimeException ex) {
            System.out.println("PlaceOrder " + orderId + ": failed (" + ex.getMessage() + "), nothing saved");
        }
    }
}

class OutboxRelay {                                         // in Spring this would be a @Scheduled method
    private final FakeDb db; private final FakeBroker broker;
    OutboxRelay(FakeDb db, FakeBroker broker) { this.db = db; this.broker = broker; }

    void runOnce(int run) {
        System.out.println("Relay run " + run + ":");
        for (OutboxMessage m : db.outbox) {
            if (m.sent) continue;
            try { broker.publish(m); m.sent = true; }
            catch (RuntimeException ex) { System.out.println("  " + m.id + " not sent (" + ex.getMessage() + "), will retry"); break; }
        }
    }
}

public class Main {
    public static void main(String[] args) {
        FakeDb db = new FakeDb();
        FakeBroker broker = new FakeBroker();
        OrderService orders = new OrderService(db);
        OutboxRelay relay = new OutboxRelay(db, broker);

        orders.placeOrder("1001", false);
        orders.placeOrder("1002", true);
        relay.runOnce(1);
        orders.placeOrder("1003", false);
        broker.failuresLeft = 1;
        relay.runOnce(2);
        relay.runOnce(3);
        long unsent = db.outbox.stream().filter(m -> !m.sent).count();
        System.out.println("Orders in DB: " + String.join(", ", db.orders) + " | unsent outbox rows: " + unsent);
    }
}
```

```python
class FakeDb:                                      # a tiny "database" with all-or-nothing commits
    def __init__(self):
        self.orders, self.outbox = [], []

    def save_in_transaction(self, order_id, msg, crash_before_commit):
        pending_orders, pending_outbox = [order_id], [msg]    # changes are staged first...
        if crash_before_commit:
            raise RuntimeError("connection lost")
        self.orders += pending_orders                         # ...and applied together on commit
        self.outbox += pending_outbox

class FakeBroker:
    def __init__(self):
        self.failures_left = 0
    def publish(self, m):
        if self.failures_left > 0:
            self.failures_left -= 1
            raise RuntimeError("broker unavailable")
        print(f"  published {m['type']} {m['payload']}")

class OrderService:
    def __init__(self, db):
        self.db = db
    def place_order(self, order_id, crash=False):
        try:
            msg = {"id": f"msg-{order_id}", "type": "OrderPlaced", "payload": order_id, "sent": False}
            self.db.save_in_transaction(order_id, msg, crash)
            print(f"PlaceOrder {order_id}: saved order + outbox row")
        except RuntimeError as ex:
            print(f"PlaceOrder {order_id}: failed ({ex}), nothing saved")

class OutboxRelay:                                 # in a real app: a loop in a background worker
    def __init__(self, db, broker):
        self.db, self.broker = db, broker
    def run_once(self, run):
        print(f"Relay run {run}:")
        for m in self.db.outbox:
            if m["sent"]:
                continue
            try:
                self.broker.publish(m)
                m["sent"] = True
            except RuntimeError as ex:
                print(f"  {m['id']} not sent ({ex}), will retry")
                break


if __name__ == "__main__":
    db, broker = FakeDb(), FakeBroker()
    orders, relay = OrderService(db), OutboxRelay(db, broker)

    orders.place_order("1001")
    orders.place_order("1002", crash=True)
    relay.run_once(1)
    orders.place_order("1003")
    broker.failures_left = 1
    relay.run_once(2)
    relay.run_once(3)
    unsent = sum(1 for m in db.outbox if not m["sent"])
    print(f"Orders in DB: {', '.join(db.orders)} | unsent outbox rows: {unsent}")
```

```cpp
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;

struct OutboxMessage { string id, type, payload; bool sent = false; };

class FakeDb {                                              // a tiny "database" with all-or-nothing commits
public:
    vector<string> orders;
    vector<OutboxMessage> outbox;
    void saveInTransaction(const string& orderId, const OutboxMessage& msg, bool crashBeforeCommit) {
        vector<string> pendingOrders = {orderId};           // changes are staged first...
        vector<OutboxMessage> pendingOutbox = {msg};
        if (crashBeforeCommit) throw runtime_error("connection lost");
        orders.insert(orders.end(), pendingOrders.begin(), pendingOrders.end());   // ...and applied together on commit
        outbox.insert(outbox.end(), pendingOutbox.begin(), pendingOutbox.end());
    }
};

class FakeBroker {
public:
    int failuresLeft = 0;
    void publish(const OutboxMessage& m) {
        if (failuresLeft > 0) { failuresLeft--; throw runtime_error("broker unavailable"); }
        cout << "  published " << m.type << " " << m.payload << "\n";
    }
};

class OrderService {
public:
    explicit OrderService(FakeDb& db) : db_(db) {}
    void placeOrder(const string& orderId, bool crash = false) {
        try {
            db_.saveInTransaction(orderId, {"msg-" + orderId, "OrderPlaced", orderId}, crash);
            cout << "PlaceOrder " << orderId << ": saved order + outbox row\n";
        } catch (const runtime_error& ex) {
            cout << "PlaceOrder " << orderId << ": failed (" << ex.what() << "), nothing saved\n";
        }
    }
private:
    FakeDb& db_;
};

class OutboxRelay {                                         // in a real app: a loop in a background worker
public:
    OutboxRelay(FakeDb& db, FakeBroker& broker) : db_(db), broker_(broker) {}
    void runOnce(int run) {
        cout << "Relay run " << run << ":\n";
        for (auto& m : db_.outbox) {
            if (m.sent) continue;
            try { broker_.publish(m); m.sent = true; }
            catch (const runtime_error& ex) { cout << "  " << m.id << " not sent (" << ex.what() << "), will retry\n"; break; }
        }
    }
private:
    FakeDb& db_;
    FakeBroker& broker_;
};

int main() {
    FakeDb db;
    FakeBroker broker;
    OrderService orders(db);
    OutboxRelay relay(db, broker);

    orders.placeOrder("1001");
    orders.placeOrder("1002", true);
    relay.runOnce(1);
    orders.placeOrder("1003");
    broker.failuresLeft = 1;
    relay.runOnce(2);
    relay.runOnce(3);
    int unsent = 0;
    for (auto& m : db.outbox) if (!m.sent) unsent++;
    cout << "Orders in DB: ";
    for (size_t i = 0; i < db.orders.size(); i++) cout << (i ? ", " : "") << db.orders[i];
    cout << " | unsent outbox rows: " << unsent << "\n";
}
```

**Output**

```text
PlaceOrder 1001: saved order + outbox row
PlaceOrder 1002: failed (connection lost), nothing saved
Relay run 1:
  published OrderPlaced 1001
PlaceOrder 1003: saved order + outbox row
Relay run 2:
  msg-1003 not sent (broker unavailable), will retry
Relay run 3:
  published OrderPlaced 1003
Orders in DB: 1001, 1003 | unsent outbox rows: 0
```

> Remember: never "save to DB, then publish" as two separate steps. Write the message to an outbox table in the same transaction; relay it later; keep consumers idempotent.

> **In real projects:** MassTransit and NServiceBus have built-in outbox support for EF Core; Debezium does it with change data capture (reading the database log); it's the standard fix for "the order saved but the email never went".

## Kafka vs RabbitMQ vs Azure Service Bus
**In plain words:** All three move messages, but they're built differently.
- **RabbitMQ** and **Azure Service Bus** are **message brokers**: a message is delivered to a consumer and then **removed** when it's acknowledged. Rich routing, retries and DLQs.
- **Kafka** (and **Azure Event Hubs**) is a **distributed log**: messages are **appended and kept** for a retention period (days or forever). Consumers track their own position (offset) and can **replay** history. Built for very high throughput.

> **Real life:** A broker is a **post office**: once a letter is delivered, it's gone from the post office. A log is a **newspaper archive**: every edition is kept; each reader remembers which page they reached, and anyone can go back and reread last month.

| | RabbitMQ | Azure Service Bus | Kafka / Event Hubs |
|---|---|---|---|
| Model | Broker (queues, exchanges) | Broker (queues, topics) | Append-only log (topics, partitions) |
| After consumption | Removed | Removed | **Kept** (retention), replayable |
| Throughput | High | High | **Very high** (millions/sec) |
| Ordering | Per queue | Per session | Per partition (by key) |
| Strengths | Flexible routing, self-hosted | Fully managed, DLQ, sessions, duplicate detection, transactions | Event streaming, replay, analytics pipelines |
| Typical use | Task queues, microservice commands | Enterprise .NET/Azure business messaging | Clickstreams, IoT, logs, event sourcing, data pipelines |

**QuickBite:** Azure Service Bus for business events and commands (`OrderPlaced`, `SendReceipt`), with DLQs and sessions per order; Event Hubs/Kafka for the firehose of rider GPS pings and app analytics, read by a real-time dashboard and a data lake.

Also worth knowing: **Azure Storage Queues** (very simple, cheap queues) and **Azure Event Grid** (lightweight push notifications of events like "a blob was uploaded").

> Remember: broker (RabbitMQ, Service Bus) = deliver then delete, great for business workflows; log (Kafka, Event Hubs) = keep and replay, great for high-volume streams.

## Interview answers
**How do you make a consumer idempotent?**
Assume at-least-once delivery, so every message may arrive more than once. Prefer operations that are naturally idempotent ("set status to Paid" rather than "add ₹100"). Otherwise, give each message a unique id and record processed ids in a table with a unique constraint, in the same database transaction as the business change; a duplicate is detected and skipped, and a concurrent duplicate fails on the constraint. Business keys (e.g. one refund per order) work the same way.

**Queue vs pub/sub?**
A queue delivers each message to exactly one of the competing consumers, which suits commands and spreading work across workers. Pub/sub delivers a copy of each message to every subscription, which suits events that several services react to independently. In Azure Service Bus these are queues and topics with subscriptions.

**What is the outbox pattern and why is it needed?**
Saving to the database and publishing to a broker are two separate systems, so a crash between them can leave data saved but no message sent, or a message sent for data that was never saved. The outbox pattern writes the message to an outbox table in the same transaction as the business data; a background relay publishes pending rows and marks them sent. Because the relay may publish twice, consumers must be idempotent.

**What is a dead-letter queue?**
A separate queue where messages go after failing processing a configured number of times, or when they expire or are invalid. It stops poison messages from being retried forever and blocking other work, and lets the team inspect, fix and replay them. DLQ depth should be monitored and alerted on.

**Kafka vs RabbitMQ (or Service Bus)?**
RabbitMQ and Service Bus are message brokers: they push messages to consumers and delete them once acknowledged, with rich routing, retries, DLQs and per-message features, which suit business workflows and commands. Kafka is a distributed, partitioned log that retains messages, so consumers track offsets and can replay; it offers very high throughput and per-partition ordering, which suits event streaming, analytics pipelines and event sourcing.

**When would you choose asynchronous messaging over a synchronous API call?**
When the caller doesn't need the result to respond to the user, such as sending emails, updating analytics or notifying other services; when the downstream service may be slow or unavailable and work shouldn't be lost; and when traffic is spiky and a queue can smooth it. Synchronous calls remain better when the user needs the answer immediately, like checking payment authorisation or showing a menu.
