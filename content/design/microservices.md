## Monolith vs microservices
**In plain words:**
- A **monolith** is one application that contains **all** the features (ordering, payments, menus, delivery) and is built and deployed as **one unit**, usually with one database.
- **Microservices** split the system into **many small, independent applications**, each owning one business area and its own data, deployed separately and talking over the network.

> **Real life:** A **monolith** is one big restaurant where the same kitchen cooks everything: starters, mains, desserts and drinks. A **microservice** setup is a food court: separate stalls for pizza, biryani, juice and desserts, each with its own staff, kitchen and opening hours. If the juice stall closes, the others keep serving; but now customers walk between stalls, and someone must coordinate a combined order.

| | Monolith | Modular monolith | Microservices |
|---|---|---|---|
| Deployed as | One unit | One unit, but strict internal modules | Many independent services |
| Database | One shared | One, with separate schemas per module | One per service |
| Calls between parts | In-process method calls (fast, reliable) | In-process, through module interfaces | Network calls (slower, can fail) |
| Scaling | Whole app together | Whole app together | Each service separately |
| Team independence | Low: everyone changes one codebase | Medium | High: teams own and deploy services |
| Operational complexity | Low | Low | **High**: many deployments, monitoring, tracing |
| Good for | Small teams, new products | Most growing products | Large organisations, very different scaling needs |

**When microservices help:** many teams that keep blocking each other in one codebase; parts with very different scaling needs (QuickBite's rider-tracking gets 100× more traffic than restaurant onboarding); parts that need different technology or release speeds.

**When NOT to use them:** a small team, a new product whose boundaries aren't clear yet, or no strong DevOps (CI/CD, containers, monitoring). You'd pay all the costs (network failures, distributed data, complex debugging) without the benefits. The common advice is **"monolith first"**: start with a well-structured modular monolith and split out services when there's a clear reason.

> **Watch out:** a "distributed monolith" is the worst of both worlds: services that share a database or must be deployed together. If you can't deploy one service without the others, you haven't really got microservices.

> Remember: microservices trade code complexity for **operational** complexity. Choose them for team and scaling reasons, not because they're fashionable.

> **In real projects:** Many .NET teams run a modular monolith (one ASP.NET Core app, modules as separate projects with their own `DbContext`) and split out only hot or independent parts (notifications, search, tracking) as services.

## How to split services
**In plain words:** Split by **business capability**, not by technical layer. Each service should own one area of the business, **its own data**, and be changeable without touching the others.

> **Real life:** A company is organised into departments (Sales, Accounts, HR), each with its own files. Accounts doesn't walk into HR and edit employee files; it asks HR. Services work the same way.

**QuickBite's services:**

| Service | Owns | Example API |
|---|---|---|
| Customer | Profiles, addresses | `GET /customers/{id}` |
| Restaurant & Menu | Restaurants, menus, prices, opening hours | `GET /restaurants/{id}/menu` |
| Order | Orders and their status | `POST /orders` |
| Payment | Payments, refunds | `POST /payments` |
| Delivery | Riders, assignments, tracking | `POST /deliveries` |
| Notification | Emails, SMS, push | (consumes events) |

**Rules of thumb:**
- **Database per service.** No other service reads Order's tables directly; they call its API or listen to its events. This is what makes services independently changeable.
- **Bounded contexts** (from Domain-Driven Design): the word "order" may mean different things to the kitchen (items to cook) and to accounts (an invoice). Each context has its own model.
- **High cohesion, low coupling:** things that change together live together. If two services always change together, they should probably be one.
- **Don't split too small.** A "nano-service" per table creates a chatty web of network calls.

**Sharing data without sharing a database:** services keep **copies** of the data they need, updated by events. The Order service stores the restaurant's name and the dish prices **at the time of ordering**, which is actually correct: a later price change shouldn't change an old order.

> Remember: one service = one business capability + its own database. Share data through APIs and events, never through tables.

## Synchronous vs asynchronous communication
| | Synchronous (HTTP/REST, gRPC) | Asynchronous (messages/events) |
|---|---|---|
| Caller | Waits for the answer | Sends and continues |
| Coupling | Both must be up at the same time | Consumer can be down; messages wait |
| Latency for the user | Adds up along the chain | User doesn't wait for background work |
| Use for | Queries the user needs **now** (show menu, check payment) | Reactions and long work (emails, analytics, updating other services) |

A healthy design uses **both**: synchronous calls for what the user is waiting for, events for everything else (see the *Queues and event-driven design* lesson).

> **Watch out:** long chains of synchronous calls (A → B → C → D) multiply latency and failure: if each is 99.9% available, the chain is only 99.6%. Keep chains short, call in parallel where possible, and move non-essential work to events.

## API gateway and backend-for-frontend
**In plain words:** An **API gateway** is the **single entry point** for all clients. The app calls one address (`api.quickbite.com`), and the gateway routes each request to the right service and handles common jobs in one place.

> **Real life:** A hotel concierge. Guests don't phone the kitchen, laundry and taxi company separately; they ask the concierge, who knows whom to contact, checks the guest is staying there, and keeps things orderly.

```text
 Mobile app ─┐                         ┌──► Restaurant service
 Web app ────┼──► API gateway ─────────┼──► Order service
 Partner API ┘   (auth, rate limits,   ├──► Payment service
                  routing, logging)    └──► Delivery service
```

**What the gateway does:**
- **Routing:** `/orders/*` → Order service, `/menu/*` → Restaurant service.
- **Authentication:** validates the JWT once, so services can trust the forwarded identity.
- **Rate limiting** and **API keys** for partners.
- **TLS termination**, caching, request/response transformation, logging.
- **Aggregation:** one call to the gateway can fan out to several services and combine the results.

**Backend-for-frontend (BFF):** a separate gateway per client type. The mobile app needs small responses and few round trips; the web dashboard wants rich data. A **mobile BFF** and a **web BFF** each shape responses for their client instead of one gateway trying to suit everyone.

> **Watch out:** keep business logic **out** of the gateway. It should route and protect, not calculate prices.

> Remember: API gateway = one front door for clients: routing, auth, rate limits. BFF = one gateway per client type.

> **In real projects:** Azure API Management, Azure Application Gateway / Front Door, YARP and Ocelot in .NET, Kong, AWS API Gateway.

## Service discovery
**In plain words:** Services run on many machines whose addresses **change** all the time (scaling up and down, restarts, deployments). **Service discovery** lets a service find a healthy instance of another service **by name** instead of a hard-coded IP address.

> **Real life:** Calling "Pizza Hut customer care" instead of a specific employee's mobile number. Employees change shifts and phones; the main number always reaches someone who's available.

**Two styles:**
- **Client-side discovery:** the calling service asks a **registry** (Consul, Eureka) "where are the Order service instances?" and picks one itself.
- **Server-side discovery:** the caller calls a stable name or load balancer (`http://order-service`), and the platform routes to a healthy instance. **Kubernetes** does this with Services and internal DNS, so most teams today get discovery for free from the platform.

Instances **register** when they start (or the platform registers them) and are removed when their **health checks** fail.

```csharp
// In Kubernetes or Azure Container Apps you just call the service's DNS name:
builder.Services.AddHttpClient<OrderClient>(c => c.BaseAddress = new Uri("http://order-service"));

// .NET Aspire: service discovery by logical name (resolved from configuration/the orchestrator)
builder.Services.AddServiceDiscovery();
builder.Services.AddHttpClient<OrderClient>(c => c.BaseAddress = new Uri("https+http://orders"))
       .AddServiceDiscovery();
```

> Remember: services find each other by **name**; the registry or platform keeps the name → healthy addresses list up to date.

## Timeouts, retries and circuit breakers
**The problem:** in a distributed system, other services **will** be slow or down sometimes. If the Order service waits forever for a stuck Payment service, its own threads pile up, it slows down, and the failure **cascades** through the whole system.

**Three defences, used together:**

**1. Timeouts.** Never wait forever. "If Payment doesn't answer in 2 seconds, give up."

**2. Retries with backoff and jitter.** Temporary glitches often succeed on a second try. Retry a few times, waiting longer each time (exponential backoff: 200 ms, 400 ms, 800 ms) with a little randomness (jitter) so all clients don't retry at the same instant. Only retry **safe** operations (GETs, or writes with idempotency keys).

**3. Circuit breaker.** If a service keeps failing, **stop calling it for a while** and fail fast instead, giving it time to recover.

> **Real life:** The circuit breaker in your house. When something shorts, the breaker trips and cuts power, instead of letting wires overheat and start a fire. After you fix things, you switch it back on.

```text
 CLOSED ──(too many failures)──► OPEN ──(after a wait, e.g. 30 s)──► HALF-OPEN
   ▲         calls go through          calls fail instantly          a few test calls go through
   └───────────────(test calls succeed)───────────────────────────────┘
                                         (test calls fail) ──► back to OPEN
```

```csharp
// .NET 8+: Microsoft.Extensions.Http.Resilience (built on Polly)
builder.Services.AddHttpClient<PaymentClient>(c => c.BaseAddress = new Uri("http://payment-service"))
    .AddStandardResilienceHandler(o =>
    {
        o.AttemptTimeout.Timeout = TimeSpan.FromSeconds(2);            // per try
        o.Retry.MaxRetryAttempts = 3;                                  // exponential backoff + jitter by default
        o.CircuitBreaker.FailureRatio = 0.5;                           // open if 50% of calls fail…
        o.CircuitBreaker.MinimumThroughput = 20;                       // …out of at least 20 calls
        o.CircuitBreaker.BreakDuration = TimeSpan.FromSeconds(30);     // stay open for 30 s
        o.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(10);      // overall cap including retries
    });
```

```java
// Resilience4j (Spring Boot)
@CircuitBreaker(name = "payment", fallbackMethod = "paymentUnavailable")
@Retry(name = "payment")
@TimeLimiter(name = "payment")
public CompletableFuture<PaymentResult> charge(PaymentRequest req) { return client.charge(req); }

public CompletableFuture<PaymentResult> paymentUnavailable(PaymentRequest req, Throwable t) {
    return CompletableFuture.completedFuture(PaymentResult.pending());   // fallback
}
```

```python
import time

class CircuitBreaker:
    def __init__(self, max_failures=5, reset_after=30):
        self.max_failures, self.reset_after = max_failures, reset_after
        self.failures, self.opened_at = 0, None

    def call(self, fn, *args):
        if self.opened_at and time.time() - self.opened_at < self.reset_after:
            raise RuntimeError("circuit open: failing fast")          # OPEN
        try:
            result = fn(*args)                                         # CLOSED or HALF-OPEN trial
        except Exception:
            self.failures += 1
            if self.failures >= self.max_failures:
                self.opened_at = time.time()                           # trip
            raise
        self.failures, self.opened_at = 0, None                        # success closes it
        return result
```

**Fallbacks:** when the breaker is open, return something useful: cached data, a default ("recommendations unavailable"), or accept the order as "payment pending" and finish later.

**Bulkheads:** limit how many resources (threads, connections) each dependency can use, so one slow dependency can't use up everything. (Named after a ship's sealed compartments: one flooded section doesn't sink the ship.)

### Run it: the complete program

A hand-written circuit breaker, so you can see what Polly does for you. `Main` calls a payment service that is down until second 40; time is passed in as seconds. After 3 failures in a row the breaker opens and rejects calls instantly for 30 seconds, then lets one trial call through.

```csharp
using System;

public class PaymentService
{
    public void Charge(int now)
    {
        if (now < 40) throw new TimeoutException("payment service down");   // pretend it's down until t=40
    }
}

public enum BreakerState { Closed, Open, HalfOpen }

public class CircuitBreaker(int failureThreshold, int breakSeconds)
{
    public BreakerState State { get; private set; } = BreakerState.Closed;
    private int _failures;
    private int _openUntil;

    public string Call(Action<int> action, int now)
    {
        if (State == BreakerState.Open)
        {
            if (now < _openUntil) return "rejected instantly";          // don't even try: fail fast
            State = BreakerState.HalfOpen;                              // time's up: allow ONE trial call
        }
        try
        {
            action(now);
            string msg = State == BreakerState.HalfOpen ? "trial call succeeded" : "ok";
            State = BreakerState.Closed; _failures = 0;
            return msg;
        }
        catch (TimeoutException ex)
        {
            if (State == BreakerState.HalfOpen) { Open(now); return "trial call failed"; }
            if (++_failures >= failureThreshold) Open(now);
            return $"failed ({ex.Message})";
        }
    }

    private void Open(int now) { State = BreakerState.Open; _openUntil = now + breakSeconds; }
    public string Describe() => State == BreakerState.Closed && _failures > 0 ? $"Closed, failures={_failures}" : State.ToString();
}

public static class Program
{
    public static void Main()
    {
        var payments = new PaymentService();
        var breaker = new CircuitBreaker(failureThreshold: 3, breakSeconds: 30);

        foreach (int t in new[] { 0, 1, 2, 3, 4, 35, 50, 70, 71 })
        {
            string result = breaker.Call(payments.Charge, t);
            Console.WriteLine($"t={t}: {result} [{breaker.Describe()}]");
        }
    }
}
```

```java
import java.util.function.IntConsumer;

class ServiceDownException extends RuntimeException { ServiceDownException(String m) { super(m); } }

class PaymentService {
    void charge(int now) {
        if (now < 40) throw new ServiceDownException("payment service down");   // pretend it's down until t=40
    }
}

enum BreakerState { Closed, Open, HalfOpen }

class CircuitBreaker {
    private final int failureThreshold, breakSeconds;
    BreakerState state = BreakerState.Closed;
    private int failures, openUntil;

    CircuitBreaker(int failureThreshold, int breakSeconds) { this.failureThreshold = failureThreshold; this.breakSeconds = breakSeconds; }

    String call(IntConsumer action, int now) {
        if (state == BreakerState.Open) {
            if (now < openUntil) return "rejected instantly";          // don't even try: fail fast
            state = BreakerState.HalfOpen;                             // time's up: allow ONE trial call
        }
        try {
            action.accept(now);
            String msg = state == BreakerState.HalfOpen ? "trial call succeeded" : "ok";
            state = BreakerState.Closed; failures = 0;
            return msg;
        } catch (ServiceDownException ex) {
            if (state == BreakerState.HalfOpen) { open(now); return "trial call failed"; }
            if (++failures >= failureThreshold) open(now);
            return "failed (" + ex.getMessage() + ")";
        }
    }

    private void open(int now) { state = BreakerState.Open; openUntil = now + breakSeconds; }
    String describe() { return state == BreakerState.Closed && failures > 0 ? "Closed, failures=" + failures : state.toString(); }
}

public class Main {
    public static void main(String[] args) {
        PaymentService payments = new PaymentService();
        CircuitBreaker breaker = new CircuitBreaker(3, 30);

        for (int t : new int[] { 0, 1, 2, 3, 4, 35, 50, 70, 71 }) {
            String result = breaker.call(payments::charge, t);
            System.out.println("t=" + t + ": " + result + " [" + breaker.describe() + "]");
        }
    }
}
```

```python
class ServiceDown(Exception):
    pass

class PaymentService:
    def charge(self, now):
        if now < 40:                                   # pretend it's down until t=40
            raise ServiceDown("payment service down")

class CircuitBreaker:
    def __init__(self, failure_threshold, break_seconds):
        self.failure_threshold, self.break_seconds = failure_threshold, break_seconds
        self.state, self.failures, self.open_until = "Closed", 0, 0

    def call(self, action, now):
        if self.state == "Open":
            if now < self.open_until:
                return "rejected instantly"            # don't even try: fail fast
            self.state = "HalfOpen"                    # time's up: allow ONE trial call
        try:
            action(now)
            msg = "trial call succeeded" if self.state == "HalfOpen" else "ok"
            self.state, self.failures = "Closed", 0
            return msg
        except ServiceDown as ex:
            if self.state == "HalfOpen":
                self._open(now)
                return "trial call failed"
            self.failures += 1
            if self.failures >= self.failure_threshold:
                self._open(now)
            return f"failed ({ex})"

    def _open(self, now):
        self.state, self.open_until = "Open", now + self.break_seconds

    def describe(self):
        return f"Closed, failures={self.failures}" if self.state == "Closed" and self.failures else self.state


if __name__ == "__main__":
    payments = PaymentService()
    breaker = CircuitBreaker(failure_threshold=3, break_seconds=30)
    for t in [0, 1, 2, 3, 4, 35, 50, 70, 71]:
        result = breaker.call(payments.charge, t)
        print(f"t={t}: {result} [{breaker.describe()}]")
```

```cpp
#include <functional>
#include <iostream>
#include <stdexcept>
#include <string>
using namespace std;

struct ServiceDown : runtime_error { using runtime_error::runtime_error; };

struct PaymentService {
    void charge(int now) {
        if (now < 40) throw ServiceDown("payment service down");   // pretend it's down until t=40
    }
};

enum class BreakerState { Closed, Open, HalfOpen };

class CircuitBreaker {
public:
    CircuitBreaker(int failureThreshold, int breakSeconds) : threshold_(failureThreshold), breakSeconds_(breakSeconds) {}

    string call(const function<void(int)>& action, int now) {
        if (state_ == BreakerState::Open) {
            if (now < openUntil_) return "rejected instantly";          // don't even try: fail fast
            state_ = BreakerState::HalfOpen;                            // time's up: allow ONE trial call
        }
        try {
            action(now);
            string msg = state_ == BreakerState::HalfOpen ? "trial call succeeded" : "ok";
            state_ = BreakerState::Closed; failures_ = 0;
            return msg;
        } catch (const ServiceDown& ex) {
            if (state_ == BreakerState::HalfOpen) { open(now); return "trial call failed"; }
            if (++failures_ >= threshold_) open(now);
            return string("failed (") + ex.what() + ")";
        }
    }

    string describe() const {
        if (state_ == BreakerState::Closed) return failures_ ? "Closed, failures=" + to_string(failures_) : "Closed";
        return state_ == BreakerState::Open ? "Open" : "HalfOpen";
    }
private:
    void open(int now) { state_ = BreakerState::Open; openUntil_ = now + breakSeconds_; }
    BreakerState state_ = BreakerState::Closed;
    int threshold_, breakSeconds_, failures_ = 0, openUntil_ = 0;
};

int main() {
    PaymentService payments;
    CircuitBreaker breaker(3, 30);
    for (int t : {0, 1, 2, 3, 4, 35, 50, 70, 71}) {
        string result = breaker.call([&](int now) { payments.charge(now); }, t);
        cout << "t=" << t << ": " << result << " [" << breaker.describe() << "]\n";
    }
}
```

**Output**

```text
t=0: failed (payment service down) [Closed, failures=1]
t=1: failed (payment service down) [Closed, failures=2]
t=2: failed (payment service down) [Open]
t=3: rejected instantly [Open]
t=4: rejected instantly [Open]
t=35: trial call failed [Open]
t=50: rejected instantly [Open]
t=70: trial call succeeded [Closed]
t=71: ok [Closed]
```

> Remember: always set timeouts; retry only safe calls, with backoff + jitter; use a circuit breaker to fail fast when a dependency is down.

## The saga pattern
**The problem:** placing an order touches three services, each with **its own database**: reserve items (Restaurant), charge the card (Payment), assign a rider (Delivery). You can't wrap three databases in one ACID transaction. What if payment succeeds but no rider is available?

**In plain words:** A **saga** is a sequence of **local transactions**, one per service. Each step publishes an event or triggers the next step. If a step fails, the saga runs **compensating actions** that undo the earlier steps (refund the payment, release the reservation).

> **Real life:** Booking a trip: flight, then hotel, then car. If the car rental fails, you don't "roll back time"; you **cancel** the hotel and **cancel** the flight (maybe with a fee). Each cancellation is a compensating action.

```text
Happy path:     Reserve items ──► Charge payment ──► Assign rider ──► Order confirmed
Rider fails:    Reserve items ──► Charge payment ──► Assign rider ✗
                                   Refund payment ◄── (compensate)
                Release items ◄── (compensate)  ──► Order cancelled, customer notified
```

**Two ways to coordinate a saga:**

| | Choreography | Orchestration |
|---|---|---|
| How | Each service listens to events and reacts (`OrderPlaced` → Restaurant reserves → publishes `ItemsReserved` → Payment charges…) | A central **orchestrator** tells each service what to do next and handles failures |
| Real-life picture | Dancers who each know their cue | An orchestra following a conductor |
| Pros | No central component; very loose coupling | The whole flow is in one place; easier to understand, monitor and change |
| Cons | Hard to see the overall flow; risk of event spaghetti | The orchestrator is extra code; risk of it becoming too smart |
| Good for | Short, simple flows (2–3 steps) | Longer flows with many failure cases |

```csharp
// A tiny orchestrator: each step has a compensating action
public class PlaceOrderSaga(IRestaurantApi restaurant, IPaymentApi payment, IDeliveryApi delivery)
{
    public async Task<bool> RunAsync(Order order)
    {
        var undo = new Stack<Func<Task>>();
        try
        {
            await restaurant.ReserveAsync(order);
            undo.Push(() => restaurant.ReleaseAsync(order));

            var paymentId = await payment.ChargeAsync(order.CustomerId, order.Total);
            undo.Push(() => payment.RefundAsync(paymentId));

            await delivery.AssignRiderAsync(order);           // may throw "no rider available"
            return true;                                      // all steps done
        }
        catch
        {
            while (undo.Count > 0) await undo.Pop()();        // compensate in reverse order
            return false;
        }
    }
}
```

In production, the saga's progress is **saved** (so it can continue after a crash), steps communicate via messages, and every step and compensation is **idempotent**. MassTransit state machines, NServiceBus sagas, Azure Durable Functions and Temporal provide this.

> **Watch out:** sagas give **eventual** consistency. For a short time, the customer may be charged before the order is confirmed or cancelled. Design the UI for it ("Confirming your order…") and make compensations reliable.

### Run it: the complete program

`Main` runs two orders through the saga. The first goes through; for the second no rider is free, so the saga undoes the earlier steps in reverse order (refund, then release the food).

```csharp
using System;
using System.Collections.Generic;

public record Order(string Id, string CustomerId, string RestaurantId, decimal Total);

public class RestaurantApi
{
    public void Reserve(Order o) => Console.WriteLine($"  reserved food at {o.RestaurantId}");
    public void Release(Order o) => Console.WriteLine($"  released food at {o.RestaurantId}");
}

public class PaymentApi
{
    private int _next = 1;
    public string Charge(string customer, decimal amount) { var id = $"PAY-{_next++}"; Console.WriteLine($"  charged {customer} {amount:0.00} ({id})"); return id; }
    public void Refund(string paymentId) => Console.WriteLine($"  refunded {paymentId}");
}

public class DeliveryApi
{
    public bool RidersAvailable { get; set; } = true;
    public void AssignRider(Order o)
    {
        if (!RidersAvailable) throw new InvalidOperationException("no rider available");
        Console.WriteLine("  rider assigned");
    }
}

// The orchestrator: each step that succeeds pushes its "undo" onto a stack
public class PlaceOrderSaga(RestaurantApi restaurant, PaymentApi payment, DeliveryApi delivery)
{
    public bool Run(Order order)
    {
        var undo = new Stack<Action>();
        try
        {
            restaurant.Reserve(order);
            undo.Push(() => restaurant.Release(order));
            string paymentId = payment.Charge(order.CustomerId, order.Total);
            undo.Push(() => payment.Refund(paymentId));
            delivery.AssignRider(order);                       // may throw
            return true;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"  {ex.Message}!");
            while (undo.Count > 0) undo.Pop()();              // compensate in reverse order
            return false;
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var delivery = new DeliveryApi();
        var saga = new PlaceOrderSaga(new RestaurantApi(), new PaymentApi(), delivery);

        Console.WriteLine("Order A-1:");
        Console.WriteLine($"  result: {(saga.Run(new Order("A-1", "C42", "R12", 450)) ? "confirmed" : "cancelled")}");

        delivery.RidersAvailable = false;                      // rush hour
        Console.WriteLine("Order A-2:");
        Console.WriteLine($"  result: {(saga.Run(new Order("A-2", "C42", "R12", 450)) ? "confirmed" : "cancelled")}");
    }
}
```

```java
import java.util.ArrayDeque;
import java.util.Deque;

class Order {
    final String id, customerId, restaurantId; final double total;
    Order(String id, String customerId, String restaurantId, double total) { this.id = id; this.customerId = customerId; this.restaurantId = restaurantId; this.total = total; }
}

class RestaurantApi {
    void reserve(Order o) { System.out.println("  reserved food at " + o.restaurantId); }
    void release(Order o) { System.out.println("  released food at " + o.restaurantId); }
}

class PaymentApi {
    private int next = 1;
    String charge(String customer, double amount) {
        String id = "PAY-" + next++;
        System.out.println("  charged " + customer + " " + String.format("%.2f", amount) + " (" + id + ")");
        return id;
    }
    void refund(String paymentId) { System.out.println("  refunded " + paymentId); }
}

class DeliveryApi {
    boolean ridersAvailable = true;
    void assignRider(Order o) {
        if (!ridersAvailable) throw new IllegalStateException("no rider available");
        System.out.println("  rider assigned");
    }
}

// The orchestrator: each step that succeeds pushes its "undo" onto a stack
class PlaceOrderSaga {
    private final RestaurantApi restaurant; private final PaymentApi payment; private final DeliveryApi delivery;
    PlaceOrderSaga(RestaurantApi r, PaymentApi p, DeliveryApi d) { restaurant = r; payment = p; delivery = d; }

    boolean run(Order order) {
        Deque<Runnable> undo = new ArrayDeque<>();
        try {
            restaurant.reserve(order);
            undo.push(() -> restaurant.release(order));
            String paymentId = payment.charge(order.customerId, order.total);
            undo.push(() -> payment.refund(paymentId));
            delivery.assignRider(order);                       // may throw
            return true;
        } catch (RuntimeException ex) {
            System.out.println("  " + ex.getMessage() + "!");
            while (!undo.isEmpty()) undo.pop().run();         // compensate in reverse order
            return false;
        }
    }
}

public class Main {
    public static void main(String[] args) {
        DeliveryApi delivery = new DeliveryApi();
        PlaceOrderSaga saga = new PlaceOrderSaga(new RestaurantApi(), new PaymentApi(), delivery);

        System.out.println("Order A-1:");
        System.out.println("  result: " + (saga.run(new Order("A-1", "C42", "R12", 450)) ? "confirmed" : "cancelled"));

        delivery.ridersAvailable = false;                      // rush hour
        System.out.println("Order A-2:");
        System.out.println("  result: " + (saga.run(new Order("A-2", "C42", "R12", 450)) ? "confirmed" : "cancelled"));
    }
}
```

```python
class RestaurantApi:
    def reserve(self, o): print(f"  reserved food at {o['restaurant']}")
    def release(self, o): print(f"  released food at {o['restaurant']}")

class PaymentApi:
    def __init__(self):
        self._next = 1
    def charge(self, customer, amount):
        pid = f"PAY-{self._next}"
        self._next += 1
        print(f"  charged {customer} {amount:.2f} ({pid})")
        return pid
    def refund(self, payment_id): print(f"  refunded {payment_id}")

class DeliveryApi:
    def __init__(self):
        self.riders_available = True
    def assign_rider(self, o):
        if not self.riders_available:
            raise RuntimeError("no rider available")
        print("  rider assigned")


class PlaceOrderSaga:                              # each step that succeeds pushes its "undo"
    def __init__(self, restaurant, payment, delivery):
        self.restaurant, self.payment, self.delivery = restaurant, payment, delivery

    def run(self, order):
        undo = []
        try:
            self.restaurant.reserve(order)
            undo.append(lambda: self.restaurant.release(order))
            payment_id = self.payment.charge(order["customer"], order["total"])
            undo.append(lambda: self.payment.refund(payment_id))
            self.delivery.assign_rider(order)      # may raise
            return True
        except RuntimeError as ex:
            print(f"  {ex}!")
            while undo:
                undo.pop()()                       # compensate in reverse order
            return False


if __name__ == "__main__":
    delivery = DeliveryApi()
    saga = PlaceOrderSaga(RestaurantApi(), PaymentApi(), delivery)

    print("Order A-1:")
    ok = saga.run({"id": "A-1", "customer": "C42", "restaurant": "R12", "total": 450})
    print(f"  result: {'confirmed' if ok else 'cancelled'}")

    delivery.riders_available = False              # rush hour
    print("Order A-2:")
    ok = saga.run({"id": "A-2", "customer": "C42", "restaurant": "R12", "total": 450})
    print(f"  result: {'confirmed' if ok else 'cancelled'}")
```

```cpp
#include <cstdio>
#include <functional>
#include <iostream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

struct Order { string id, customerId, restaurantId; double total; };

struct RestaurantApi {
    void reserve(const Order& o) { cout << "  reserved food at " << o.restaurantId << "\n"; }
    void release(const Order& o) { cout << "  released food at " << o.restaurantId << "\n"; }
};

struct PaymentApi {
    int next = 1;
    string charge(const string& customer, double amount) {
        string id = "PAY-" + to_string(next++);
        char amt[32];
        snprintf(amt, sizeof amt, "%.2f", amount);
        cout << "  charged " << customer << " " << amt << " (" << id << ")\n";
        return id;
    }
    void refund(const string& paymentId) { cout << "  refunded " << paymentId << "\n"; }
};

struct DeliveryApi {
    bool ridersAvailable = true;
    void assignRider(const Order&) {
        if (!ridersAvailable) throw runtime_error("no rider available");
        cout << "  rider assigned\n";
    }
};

// The orchestrator: each step that succeeds pushes its "undo" onto a stack
class PlaceOrderSaga {
public:
    PlaceOrderSaga(RestaurantApi& r, PaymentApi& p, DeliveryApi& d) : restaurant_(r), payment_(p), delivery_(d) {}
    bool run(const Order& order) {
        stack<function<void()>> undo;
        try {
            restaurant_.reserve(order);
            undo.push([&] { restaurant_.release(order); });
            string paymentId = payment_.charge(order.customerId, order.total);
            undo.push([this, paymentId] { payment_.refund(paymentId); });
            delivery_.assignRider(order);                     // may throw
            return true;
        } catch (const runtime_error& ex) {
            cout << "  " << ex.what() << "!\n";
            while (!undo.empty()) { undo.top()(); undo.pop(); }   // compensate in reverse order
            return false;
        }
    }
private:
    RestaurantApi& restaurant_; PaymentApi& payment_; DeliveryApi& delivery_;
};

int main() {
    RestaurantApi restaurant; PaymentApi payment; DeliveryApi delivery;
    PlaceOrderSaga saga(restaurant, payment, delivery);

    cout << "Order A-1:\n";
    bool ok = saga.run({"A-1", "C42", "R12", 450});
    cout << "  result: " << (ok ? "confirmed" : "cancelled") << "\n";

    delivery.ridersAvailable = false;                          // rush hour
    cout << "Order A-2:\n";
    ok = saga.run({"A-2", "C42", "R12", 450});
    cout << "  result: " << (ok ? "confirmed" : "cancelled") << "\n";
}
```

**Output**

```text
Order A-1:
  reserved food at R12
  charged C42 450.00 (PAY-1)
  rider assigned
  result: confirmed
Order A-2:
  reserved food at R12
  charged C42 450.00 (PAY-2)
  no rider available!
  refunded PAY-2
  released food at R12
  result: cancelled
```

> Remember: saga = local transactions + compensating actions. Choreography = services react to events; orchestration = a coordinator directs the steps.

## Distributed tracing and observability
**The problem:** a customer says "checkout took 9 seconds". The request touched the gateway, Order, Payment, Restaurant and Delivery services. Which one was slow? Each service has its own logs, on different machines.

**In plain words:** **Distributed tracing** gives each incoming request a **trace id** that is passed along to every service it touches. Each service records **spans** (timed steps) tagged with that id, so you can see the whole journey of one request on a single timeline.

> **Real life:** A courier parcel's tracking number. Every depot scans it, so you can see exactly where it spent time: "Mumbai hub 2 hours, Pune hub 30 minutes, out for delivery".

```text
Trace 4bf92f… (checkout, 9.1 s total)
 ├─ API gateway                 30 ms
 ├─ Order service               120 ms
 │   ├─ SQL insert              15 ms
 │   └─ call Payment service    8,700 ms   ◄── the problem
 │        └─ bank API           8,650 ms
 └─ publish OrderPlaced         5 ms
```

**The three pillars of observability:**
- **Logs:** what happened ("payment declined for order 42"), as structured logs with the trace id.
- **Metrics:** numbers over time (requests/sec, error rate, p99 latency, queue length), for dashboards and alerts.
- **Traces:** the path and timing of individual requests across services.

```csharp
// OpenTelemetry in ASP.NET Core: traces + metrics exported to Azure Monitor / Jaeger / Grafana
builder.Services.AddOpenTelemetry()
    .WithTracing(t => t.AddAspNetCoreInstrumentation()       // incoming requests
                       .AddHttpClientInstrumentation()       // outgoing calls (passes the trace id on)
                       .AddSqlClientInstrumentation()
                       .AddOtlpExporter())
    .WithMetrics(m => m.AddAspNetCoreInstrumentation().AddRuntimeInstrumentation().AddOtlpExporter());
```

The trace id travels in the standard **W3C `traceparent` HTTP header** (and in message headers for queues), so services written in different languages can join the same trace.

> Remember: give every request a trace id, pass it everywhere, and collect logs, metrics and traces centrally.

> **In real projects:** OpenTelemetry with Azure Monitor/Application Insights, Jaeger, Grafana Tempo or Datadog; .NET Aspire's dashboard shows traces locally during development.

## Interview answers
**When should you NOT use microservices?**
When the team is small, the domain boundaries are still unclear, or the organisation lacks mature CI/CD, containers and monitoring. Microservices add network latency and failures, distributed data and eventual consistency, many deployments and harder debugging. A well-structured modular monolith is usually the better start; split out services when a part has clearly different scaling, release or team-ownership needs.

**Saga: choreography vs orchestration?**
Both implement a multi-service transaction as local transactions with compensating actions. In choreography, services react to each other's events with no central coordinator: loosely coupled, but the overall flow is implicit and hard to follow as it grows. In orchestration, a central orchestrator sends commands to each service and handles failures and compensations: the flow is explicit and easier to monitor and change, at the cost of an extra component. I'd use choreography for short flows and orchestration for complex ones.

**How does a circuit breaker work?**
It wraps calls to a dependency and tracks failures. While closed, calls pass through; when failures exceed a threshold, it opens and fails calls immediately for a set time, protecting both the caller and the struggling service. Then it goes half-open, letting a few trial calls through: success closes it, failure opens it again. It's combined with timeouts, retries with backoff and fallbacks; in .NET via Polly or `AddStandardResilienceHandler`.

**What does an API gateway do?**
It's the single entry point for clients: it routes requests to the right services and centralises cross-cutting concerns such as authentication, rate limiting, API keys, TLS termination, caching, logging and sometimes response aggregation. It hides the internal service structure from clients. A backend-for-frontend is a gateway tailored to one client type. Examples: Azure API Management, YARP, Ocelot.

**Why should each microservice have its own database?**
So each service can change its schema, choose its storage technology and be deployed and scaled independently, and so a bug or heavy query in one service can't break another. Sharing a database couples services tightly (a distributed monolith). Data is shared through APIs and events instead, accepting eventual consistency and sometimes keeping local copies of others' data.

**How do you debug a slow request across several services?**
With distributed tracing: each request gets a trace id that is propagated through HTTP headers and message metadata, and every service records timed spans for its work. A tracing backend shows the request's full timeline, so the slow span stands out. Structured logs carrying the same trace id, plus metrics such as p99 latency per service, complete the picture. In .NET this is OpenTelemetry with Application Insights or Jaeger.
