## What behavioral patterns are about
**Behavioral patterns** are about **who does what** and **how objects talk to each other**: how to swap one way of doing something for another, how to tell many objects that something happened, how to pass a request along a line of handlers, or how an object should behave differently depending on its situation.

Their common goal: stop one class from knowing and controlling everything. Instead of giant `if/else` or `switch` blocks, responsibilities are split into small objects that can be added or swapped without editing existing code.

| Pattern | The question it answers | One-line picture |
|---|---|---|
| **Strategy** | How do I swap *how* something is done? | Choosing car, bike or walking route in a maps app |
| **Observer** | How do many objects hear that *something happened*? | Subscribing to a YouTube channel |
| **Command** | How do I turn an *action* into an object I can store, queue or undo? | A waiter's order ticket |
| **Mediator** | How do many objects talk without all knowing each other? | Air traffic control |
| **Chain of Responsibility** | How do I pass a request along until someone handles it? | Customer support escalation |
| **State** | How does an object behave differently depending on its *state*? | A traffic light |
| **Template Method** | How do I fix the *steps* but let subclasses fill in some of them? | A recipe with "add your choice of filling" |

Examples continue with **QuickBite**, the food-delivery app from the earlier pattern lessons.

> Remember: most behavioral patterns replace a growing `if/else` or `switch` with small, separate classes.

## 1. Strategy — "swap how it's done"
**In plain words:** When there are several ways to do the same job, put each way in its own class behind one interface, and choose which one to use at runtime.

> **Real life:** In Google Maps you pick "car", "bike" or "walk". The task is the same (get me from A to B); only the *way* of calculating the route changes. You can switch any time without changing the app.

**The problem in QuickBite.** The delivery fee is calculated differently for: normal customers (₹30 + ₹8/km), rainy-day surge (1.5× normal), and premium members (free). It starts as an `if/else` in `CheckoutService`, then grows with "festival pricing", "new-user offer"… and every change risks breaking checkout.

```csharp
// ❌ grows forever, and checkout must be edited for each new rule
decimal fee;
if (user.IsPremium) fee = 0;
else if (weather.IsRaining) fee = (30 + 8 * km) * 1.5m;
else fee = 30 + 8 * km;
```

**The fix:** one interface, one class per pricing rule; checkout just uses whichever it's given.

```csharp
public interface IDeliveryFeeStrategy { decimal Calculate(double distanceKm); }

public class StandardFee : IDeliveryFeeStrategy { public decimal Calculate(double km) => 30 + 8 * (decimal)km; }
public class SurgeFee    : IDeliveryFeeStrategy { public decimal Calculate(double km) => (30 + 8 * (decimal)km) * 1.5m; }
public class PremiumFee  : IDeliveryFeeStrategy { public decimal Calculate(double km) => 0; }

public class CheckoutService
{
    public decimal Total(decimal itemsTotal, double km, IDeliveryFeeStrategy feeStrategy)
        => itemsTotal + feeStrategy.Calculate(km);           // doesn't know WHICH rule it is
}

// choosing the strategy happens in ONE place:
IDeliveryFeeStrategy strategy = user.IsPremium ? new PremiumFee()
                              : weather.IsRaining ? new SurgeFee()
                              : new StandardFee();
var total = new CheckoutService().Total(450, 4.0, strategy);   // 450 + 62 = 512 with StandardFee
```

```java
public interface DeliveryFeeStrategy { double calculate(double km); }

class StandardFee implements DeliveryFeeStrategy { public double calculate(double km) { return 30 + 8 * km; } }
class PremiumFee  implements DeliveryFeeStrategy { public double calculate(double km) { return 0; } }

// In Java (and C#), a lambda can be a strategy too:
DeliveryFeeStrategy festival = km -> 20 + 5 * km;
```

```python
# In Python, a strategy is often just a function:
def standard_fee(km): return 30 + 8 * km
def surge_fee(km):    return (30 + 8 * km) * 1.5
def premium_fee(km):  return 0

def total(items_total, km, fee_strategy):
    return items_total + fee_strategy(km)

strategy = premium_fee if user.is_premium else surge_fee if raining else standard_fee
print(total(450, 4.0, strategy))
```

New "festival pricing"? Add one class. Checkout is never touched.

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;

public interface IDeliveryFeeStrategy { decimal Calculate(double distanceKm); }

public class StandardFee : IDeliveryFeeStrategy { public decimal Calculate(double km) => 30 + 8 * (decimal)km; }
public class SurgeFee    : IDeliveryFeeStrategy { public decimal Calculate(double km) => (30 + 8 * (decimal)km) * 1.5m; }
public class PremiumFee  : IDeliveryFeeStrategy { public decimal Calculate(double km) => 0; }

public class CheckoutService
{
    public decimal Total(decimal itemsTotal, double km, IDeliveryFeeStrategy feeStrategy)
        => itemsTotal + feeStrategy.Calculate(km);            // doesn't know WHICH rule it is
}

public static class Program
{
    // the ONE place that picks a strategy
    static IDeliveryFeeStrategy PickStrategy(bool isPremium, bool isRaining) =>
        isPremium ? new PremiumFee() : isRaining ? new SurgeFee() : new StandardFee();

    public static void Main()
    {
        var checkout = new CheckoutService();
        var cases = new (string Label, bool Premium, bool Raining)[]
        {
            ("Normal customer, clear sky", false, false),
            ("Normal customer, raining", false, true),
            ("Premium customer", true, true),
        };
        foreach (var c in cases)
        {
            decimal total = checkout.Total(450, 4.0, PickStrategy(c.Premium, c.Raining));
            Console.WriteLine($"{c.Label}: {total:0.00}");
        }
    }
}
```

```java
interface DeliveryFeeStrategy { double calculate(double distanceKm); }

class StandardFee implements DeliveryFeeStrategy { public double calculate(double km) { return 30 + 8 * km; } }
class SurgeFee    implements DeliveryFeeStrategy { public double calculate(double km) { return (30 + 8 * km) * 1.5; } }
class PremiumFee  implements DeliveryFeeStrategy { public double calculate(double km) { return 0; } }

class CheckoutService {
    double total(double itemsTotal, double km, DeliveryFeeStrategy feeStrategy) {
        return itemsTotal + feeStrategy.calculate(km);         // doesn't know WHICH rule it is
    }
}

public class Main {
    // the ONE place that picks a strategy
    static DeliveryFeeStrategy pickStrategy(boolean isPremium, boolean isRaining) {
        if (isPremium) return new PremiumFee();
        return isRaining ? new SurgeFee() : new StandardFee();
    }

    public static void main(String[] args) {
        CheckoutService checkout = new CheckoutService();
        String[] labels = { "Normal customer, clear sky", "Normal customer, raining", "Premium customer" };
        boolean[][] flags = { { false, false }, { false, true }, { true, true } };
        for (int i = 0; i < labels.length; i++) {
            double total = checkout.total(450, 4.0, pickStrategy(flags[i][0], flags[i][1]));
            System.out.println(labels[i] + ": " + String.format("%.2f", total));
        }
    }
}
```

```python
class StandardFee:
    def calculate(self, km): return 30 + 8 * km

class SurgeFee:
    def calculate(self, km): return (30 + 8 * km) * 1.5

class PremiumFee:
    def calculate(self, km): return 0


class CheckoutService:
    def total(self, items_total, km, fee_strategy):
        return items_total + fee_strategy.calculate(km)    # doesn't know WHICH rule it is


def pick_strategy(is_premium, is_raining):              # the ONE place that picks a strategy
    if is_premium:
        return PremiumFee()
    return SurgeFee() if is_raining else StandardFee()


if __name__ == "__main__":
    checkout = CheckoutService()
    cases = [("Normal customer, clear sky", False, False),
             ("Normal customer, raining", False, True),
             ("Premium customer", True, True)]
    for label, premium, raining in cases:
        total = checkout.total(450, 4.0, pick_strategy(premium, raining))
        print(f"{label}: {total:.2f}")
```

```cpp
#include <cstdio>
#include <memory>
#include <string>
#include <vector>
using namespace std;

class DeliveryFeeStrategy {
public:
    virtual ~DeliveryFeeStrategy() = default;
    virtual double calculate(double km) const = 0;
};
class StandardFee : public DeliveryFeeStrategy { public: double calculate(double km) const override { return 30 + 8 * km; } };
class SurgeFee    : public DeliveryFeeStrategy { public: double calculate(double km) const override { return (30 + 8 * km) * 1.5; } };
class PremiumFee  : public DeliveryFeeStrategy { public: double calculate(double) const override { return 0; } };

class CheckoutService {
public:
    double total(double itemsTotal, double km, const DeliveryFeeStrategy& fee) const {
        return itemsTotal + fee.calculate(km);                 // doesn't know WHICH rule it is
    }
};

// the ONE place that picks a strategy
unique_ptr<DeliveryFeeStrategy> pickStrategy(bool isPremium, bool isRaining) {
    if (isPremium) return make_unique<PremiumFee>();
    if (isRaining) return make_unique<SurgeFee>();
    return make_unique<StandardFee>();
}

struct Case { string label; bool premium, raining; };

int main() {
    CheckoutService checkout;
    vector<Case> cases = {
        {"Normal customer, clear sky", false, false},
        {"Normal customer, raining", false, true},
        {"Premium customer", true, true},
    };
    for (const auto& c : cases) {
        double total = checkout.total(450, 4.0, *pickStrategy(c.premium, c.raining));
        printf("%s: %.2f\n", c.label.c_str(), total);
    }
}
```

**Output**

```text
Normal customer, clear sky: 512.00
Normal customer, raining: 543.00
Premium customer: 450.00
```

- **Use it when:** you have several interchangeable algorithms or rules for the same task (pricing, sorting, discounts, payment methods, compression).
- **Avoid it when:** there are only two simple cases that will never grow; an `if` is fine.

> Remember: Strategy = **same job, different methods, picked at runtime**, behind one interface.

> **In real projects:** Pricing and discount rules, choosing a payment gateway per country, `IComparer<T>` passed to `List.Sort` (a sorting strategy), ASP.NET Core authentication schemes, and retry policies in Polly.

## 2. Observer — "tell everyone who's interested"
**In plain words:** One object (the **subject**) keeps a list of **observers** (subscribers). When something happens, it notifies all of them. The subject doesn't need to know what each observer does.

> **Real life:** Subscribing to a YouTube channel. When a new video is uploaded, every subscriber gets notified. The creator doesn't phone each person, and doesn't care who subscribes or unsubscribes.

**The problem in QuickBite.** When an order's status changes to "Out for delivery", several things must happen: push a notification to the customer, update the restaurant's dashboard, record analytics. If `OrderService` calls each of them directly, it must change every time a new team wants to react (loyalty points, fraud checks…).

**The fix:** `OrderService` raises an event; anyone interested subscribes.

```csharp
public class OrderStatusChangedEventArgs : EventArgs
{
    public string OrderId { get; init; } = "";
    public string NewStatus { get; init; } = "";
}

public class OrderService                                        // the subject
{
    public event EventHandler<OrderStatusChangedEventArgs>? StatusChanged;

    public void UpdateStatus(string orderId, string newStatus)
    {
        // ... save to database ...
        StatusChanged?.Invoke(this, new OrderStatusChangedEventArgs { OrderId = orderId, NewStatus = newStatus });
    }
}

// observers — each one has a single job, and OrderService knows none of them
var orders = new OrderService();
orders.StatusChanged += (s, e) => Console.WriteLine($"Push to customer: order {e.OrderId} is {e.NewStatus}");
orders.StatusChanged += (s, e) => Console.WriteLine($"Restaurant dashboard updated: {e.OrderId}");
orders.StatusChanged += (s, e) => Console.WriteLine($"Analytics: {e.NewStatus}");

orders.UpdateStatus("A-1001", "Out for delivery");              // all three run
```

```java
public interface OrderListener { void onStatusChanged(String orderId, String newStatus); }

public class OrderService {
    private final List<OrderListener> listeners = new ArrayList<>();
    public void subscribe(OrderListener l)   { listeners.add(l); }
    public void unsubscribe(OrderListener l) { listeners.remove(l); }

    public void updateStatus(String orderId, String newStatus) {
        // ... save ...
        for (OrderListener l : listeners) l.onStatusChanged(orderId, newStatus);
    }
}

// orders.subscribe((id, status) -> System.out.println("Push: " + id + " is " + status));
```

```python
class OrderService:
    def __init__(self):
        self._listeners = []

    def subscribe(self, fn):
        self._listeners.append(fn)

    def update_status(self, order_id, new_status):
        # ... save ...
        for fn in self._listeners:
            fn(order_id, new_status)

orders = OrderService()
orders.subscribe(lambda oid, st: print(f"Push: {oid} is {st}"))
orders.subscribe(lambda oid, st: print(f"Analytics: {st}"))
orders.update_status("A-1001", "Out for delivery")
```

**From one app to many services.** Inside one app, C# events (or MediatR notifications) are Observer. Across microservices, the same idea becomes **publish/subscribe messaging**: the Order service publishes an `OrderStatusChanged` message to a broker (RabbitMQ, Azure Service Bus, Kafka), and the Notification, Analytics and Restaurant services each subscribe.

> **Watch out:** in C#, a subscriber that never unsubscribes (`-=`) is kept alive by the subject's event, a classic **memory leak** in long-lived objects (desktop apps, singletons).

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;

public class OrderStatusChangedEventArgs : EventArgs
{
    public string OrderId { get; init; } = "";
    public string NewStatus { get; init; } = "";
}

public class OrderService                                        // the subject
{
    public event EventHandler<OrderStatusChangedEventArgs>? StatusChanged;

    public void UpdateStatus(string orderId, string newStatus)
    {
        // ... save to database ...
        StatusChanged?.Invoke(this, new OrderStatusChangedEventArgs { OrderId = orderId, NewStatus = newStatus });
    }
}

public static class Program
{
    public static void Main()
    {
        var orders = new OrderService();

        // observers: each has one job, and OrderService knows none of them
        EventHandler<OrderStatusChangedEventArgs> analytics = (s, e) => Console.WriteLine($"Analytics: {e.NewStatus}");
        orders.StatusChanged += (s, e) => Console.WriteLine($"Push to customer: order {e.OrderId} is {e.NewStatus}");
        orders.StatusChanged += (s, e) => Console.WriteLine($"Restaurant dashboard updated: {e.OrderId}");
        orders.StatusChanged += analytics;

        orders.UpdateStatus("A-1001", "Out for delivery");     // all three run

        orders.StatusChanged -= analytics;                      // an observer can leave at any time
        Console.WriteLine("-- analytics unsubscribed --");
        orders.UpdateStatus("A-1001", "Delivered");
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;
import java.util.function.BiConsumer;

class OrderService {                                             // the subject
    private final List<BiConsumer<String, String>> listeners = new ArrayList<>();
    void subscribe(BiConsumer<String, String> l)   { listeners.add(l); }
    void unsubscribe(BiConsumer<String, String> l) { listeners.remove(l); }

    void updateStatus(String orderId, String newStatus) {
        // ... save to database ...
        for (BiConsumer<String, String> l : listeners) l.accept(orderId, newStatus);
    }
}

public class Main {
    public static void main(String[] args) {
        OrderService orders = new OrderService();

        // observers: each has one job, and OrderService knows none of them
        BiConsumer<String, String> analytics = (id, status) -> System.out.println("Analytics: " + status);
        orders.subscribe((id, status) -> System.out.println("Push to customer: order " + id + " is " + status));
        orders.subscribe((id, status) -> System.out.println("Restaurant dashboard updated: " + id));
        orders.subscribe(analytics);

        orders.updateStatus("A-1001", "Out for delivery");     // all three run

        orders.unsubscribe(analytics);                          // an observer can leave at any time
        System.out.println("-- analytics unsubscribed --");
        orders.updateStatus("A-1001", "Delivered");
    }
}
```

```python
class OrderService:                                # the subject
    def __init__(self):
        self._listeners = []
    def subscribe(self, fn):
        self._listeners.append(fn)
    def unsubscribe(self, fn):
        self._listeners.remove(fn)
    def update_status(self, order_id, new_status):
        # ... save to database ...
        for fn in self._listeners:
            fn(order_id, new_status)


if __name__ == "__main__":
    orders = OrderService()

    # observers: each has one job, and OrderService knows none of them
    def analytics(order_id, status): print(f"Analytics: {status}")
    orders.subscribe(lambda oid, status: print(f"Push to customer: order {oid} is {status}"))
    orders.subscribe(lambda oid, status: print(f"Restaurant dashboard updated: {oid}"))
    orders.subscribe(analytics)

    orders.update_status("A-1001", "Out for delivery")   # all three run

    orders.unsubscribe(analytics)                         # an observer can leave at any time
    print("-- analytics unsubscribed --")
    orders.update_status("A-1001", "Delivered")
```

```cpp
#include <functional>
#include <iostream>
#include <map>
#include <string>
using namespace std;

class OrderService {                                             // the subject
public:
    using Listener = function<void(const string& orderId, const string& status)>;
    int subscribe(Listener l) { listeners_[nextId_] = move(l); return nextId_++; }   // returns a token
    void unsubscribe(int token) { listeners_.erase(token); }

    void updateStatus(const string& orderId, const string& newStatus) {
        // ... save to database ...
        for (auto& [id, l] : listeners_) l(orderId, newStatus);
    }
private:
    map<int, Listener> listeners_;
    int nextId_ = 1;
};

int main() {
    OrderService orders;

    // observers: each has one job, and OrderService knows none of them
    orders.subscribe([](const string& id, const string& s) { cout << "Push to customer: order " << id << " is " << s << "\n"; });
    orders.subscribe([](const string& id, const string&) { cout << "Restaurant dashboard updated: " << id << "\n"; });
    int analytics = orders.subscribe([](const string&, const string& s) { cout << "Analytics: " << s << "\n"; });

    orders.updateStatus("A-1001", "Out for delivery");         // all three run

    orders.unsubscribe(analytics);                              // an observer can leave at any time
    cout << "-- analytics unsubscribed --\n";
    orders.updateStatus("A-1001", "Delivered");
}
```

**Output**

```text
Push to customer: order A-1001 is Out for delivery
Restaurant dashboard updated: A-1001
Analytics: Out for delivery
-- analytics unsubscribed --
Push to customer: order A-1001 is Delivered
Restaurant dashboard updated: A-1001
```

- **Use it when:** one change should trigger several independent reactions, and you want to add reactions without editing the source.
- **Avoid it when:** the order of reactions matters a lot, or you need a result back; observers are "fire and forget".

> Remember: Observer = **subject keeps a subscriber list and notifies all of them**; C# `event` is built-in Observer.

> **In real projects:** C# events and `INotifyPropertyChanged` (UI data binding), domain events with MediatR `INotification`, `IOptionsMonitor.OnChange`, SignalR pushing updates to browsers, and pub/sub messaging between microservices.

## 3. Command — "turn an action into an object"
**In plain words:** Wrap a request ("add item to cart", "refund order") in an object that holds **everything needed to perform it later**. Now actions can be stored, queued, logged, retried or undone.

> **Real life:** A waiter writes your order on a ticket and puts it in the kitchen queue. The ticket *is* the command: it can wait in line, be handed to any cook, and be crossed out (cancelled) if you change your mind.

**The problem in QuickBite.** The cart needs **Undo** ("Oops, I removed the wrong item"). If buttons call `cart.Remove(item)` directly, there's no record of what happened, so nothing can be undone.

**The fix:** each action is a command object with `Execute()` and `Undo()`; a history stack remembers them.

```csharp
public interface ICommand { void Execute(); void Undo(); }

public class Cart { public List<string> Items { get; } = new(); }

public class AddItemCommand : ICommand
{
    private readonly Cart _cart; private readonly string _item;
    public AddItemCommand(Cart cart, string item) => (_cart, _item) = (cart, item);
    public void Execute() => _cart.Items.Add(_item);
    public void Undo()    => _cart.Items.Remove(_item);
}

public class RemoveItemCommand : ICommand
{
    private readonly Cart _cart; private readonly string _item;
    public RemoveItemCommand(Cart cart, string item) => (_cart, _item) = (cart, item);
    public void Execute() => _cart.Items.Remove(_item);
    public void Undo()    => _cart.Items.Add(_item);
}

public class CartHistory                                   // the "invoker": runs commands and remembers them
{
    private readonly Stack<ICommand> _done = new();
    public void Run(ICommand cmd) { cmd.Execute(); _done.Push(cmd); }
    public void UndoLast() { if (_done.Count > 0) _done.Pop().Undo(); }
}

var cart = new Cart(); var history = new CartHistory();
history.Run(new AddItemCommand(cart, "Biryani"));
history.Run(new AddItemCommand(cart, "Raita"));
history.Run(new RemoveItemCommand(cart, "Biryani"));      // oops
history.UndoLast();                                         // Biryani is back: [Raita, Biryani]
```

```java
interface Command { void execute(); void undo(); }

class AddItemCommand implements Command {
    private final List<String> cart; private final String item;
    AddItemCommand(List<String> cart, String item) { this.cart = cart; this.item = item; }
    public void execute() { cart.add(item); }
    public void undo()    { cart.remove(item); }
}

// Deque<Command> history = new ArrayDeque<>();  run: cmd.execute(); history.push(cmd);  undo: history.pop().undo();
```

```python
class AddItem:
    def __init__(self, cart, item): self.cart, self.item = cart, item
    def execute(self): self.cart.append(self.item)
    def undo(self):    self.cart.remove(self.item)

cart, history = [], []
for cmd in (AddItem(cart, "Biryani"), AddItem(cart, "Raita")):
    cmd.execute(); history.append(cmd)
history.pop().undo()        # removes Raita
```

**Beyond undo:** because a command is just data plus an `Execute`, you can **queue** it (background jobs), **log** it (audit trail), **retry** it after a failure, or send it to another service. In CQRS-style .NET apps, every write operation is a command object (`PlaceOrderCommand`) handled by one handler.

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;

public interface ICommand { void Execute(); void Undo(); }

public class Cart
{
    public List<string> Items { get; } = new();
    public override string ToString() => string.Join(", ", Items);
}

public class AddItemCommand : ICommand
{
    private readonly Cart _cart; private readonly string _item;
    public AddItemCommand(Cart cart, string item) => (_cart, _item) = (cart, item);
    public void Execute() => _cart.Items.Add(_item);
    public void Undo()    => _cart.Items.Remove(_item);
}

public class RemoveItemCommand : ICommand
{
    private readonly Cart _cart; private readonly string _item;
    public RemoveItemCommand(Cart cart, string item) => (_cart, _item) = (cart, item);
    public void Execute() => _cart.Items.Remove(_item);
    public void Undo()    => _cart.Items.Add(_item);
}

public class CartHistory                                   // the "invoker": runs commands and remembers them
{
    private readonly Stack<ICommand> _done = new();
    public void Run(ICommand cmd) { cmd.Execute(); _done.Push(cmd); }
    public void UndoLast() { if (_done.Count > 0) _done.Pop().Undo(); }
}

public static class Program
{
    // Main plays the app's buttons: each tap becomes a command object
    public static void Main()
    {
        var cart = new Cart();
        var history = new CartHistory();

        history.Run(new AddItemCommand(cart, "Biryani"));
        history.Run(new AddItemCommand(cart, "Raita"));
        Console.WriteLine($"Cart: {cart}");

        history.Run(new RemoveItemCommand(cart, "Biryani"));      // oops
        Console.WriteLine($"Cart: {cart}");

        history.UndoLast();                                        // Biryani is back
        Console.WriteLine($"Undo -> {cart}");
        history.UndoLast();                                        // undoes "add Raita"
        Console.WriteLine($"Undo -> {cart}");
    }
}
```

```java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

interface Command { void execute(); void undo(); }

class Cart {
    final List<String> items = new ArrayList<>();
    public String toString() { return String.join(", ", items); }
}

class AddItemCommand implements Command {
    private final Cart cart; private final String item;
    AddItemCommand(Cart cart, String item) { this.cart = cart; this.item = item; }
    public void execute() { cart.items.add(item); }
    public void undo()    { cart.items.remove(item); }
}

class RemoveItemCommand implements Command {
    private final Cart cart; private final String item;
    RemoveItemCommand(Cart cart, String item) { this.cart = cart; this.item = item; }
    public void execute() { cart.items.remove(item); }
    public void undo()    { cart.items.add(item); }
}

class CartHistory {                                        // the "invoker": runs commands and remembers them
    private final Deque<Command> done = new ArrayDeque<>();
    void run(Command cmd) { cmd.execute(); done.push(cmd); }
    void undoLast() { if (!done.isEmpty()) done.pop().undo(); }
}

public class Main {
    // main plays the app's buttons: each tap becomes a command object
    public static void main(String[] args) {
        Cart cart = new Cart();
        CartHistory history = new CartHistory();

        history.run(new AddItemCommand(cart, "Biryani"));
        history.run(new AddItemCommand(cart, "Raita"));
        System.out.println("Cart: " + cart);

        history.run(new RemoveItemCommand(cart, "Biryani"));      // oops
        System.out.println("Cart: " + cart);

        history.undoLast();                                        // Biryani is back
        System.out.println("Undo -> " + cart);
        history.undoLast();                                        // undoes "add Raita"
        System.out.println("Undo -> " + cart);
    }
}
```

```python
class AddItemCommand:
    def __init__(self, cart, item):
        self.cart, self.item = cart, item
    def execute(self): self.cart.append(self.item)
    def undo(self):    self.cart.remove(self.item)

class RemoveItemCommand:
    def __init__(self, cart, item):
        self.cart, self.item = cart, item
    def execute(self): self.cart.remove(self.item)
    def undo(self):    self.cart.append(self.item)

class CartHistory:                                 # the "invoker": runs commands and remembers them
    def __init__(self):
        self._done = []
    def run(self, cmd):
        cmd.execute()
        self._done.append(cmd)
    def undo_last(self):
        if self._done:
            self._done.pop().undo()


if __name__ == "__main__":
    # this block plays the app's buttons: each tap becomes a command object
    cart, history = [], CartHistory()

    history.run(AddItemCommand(cart, "Biryani"))
    history.run(AddItemCommand(cart, "Raita"))
    print(f"Cart: {', '.join(cart)}")

    history.run(RemoveItemCommand(cart, "Biryani"))   # oops
    print(f"Cart: {', '.join(cart)}")

    history.undo_last()                               # Biryani is back
    print(f"Undo -> {', '.join(cart)}")
    history.undo_last()                               # undoes "add Raita"
    print(f"Undo -> {', '.join(cart)}")
```

```cpp
#include <algorithm>
#include <iostream>
#include <memory>
#include <stack>
#include <string>
#include <vector>
using namespace std;

struct Cart {
    vector<string> items;
    void remove(const string& item) { auto it = find(items.begin(), items.end(), item); if (it != items.end()) items.erase(it); }
    string str() const { string s; for (size_t i = 0; i < items.size(); i++) s += (i ? ", " : "") + items[i]; return s; }
};

class Command {
public:
    virtual ~Command() = default;
    virtual void execute() = 0;
    virtual void undo() = 0;
};

class AddItemCommand : public Command {
public:
    AddItemCommand(Cart& cart, string item) : cart_(cart), item_(move(item)) {}
    void execute() override { cart_.items.push_back(item_); }
    void undo() override    { cart_.remove(item_); }
private:
    Cart& cart_; string item_;
};

class RemoveItemCommand : public Command {
public:
    RemoveItemCommand(Cart& cart, string item) : cart_(cart), item_(move(item)) {}
    void execute() override { cart_.remove(item_); }
    void undo() override    { cart_.items.push_back(item_); }
private:
    Cart& cart_; string item_;
};

class CartHistory {                                        // the "invoker": runs commands and remembers them
public:
    void run(unique_ptr<Command> cmd) { cmd->execute(); done_.push(move(cmd)); }
    void undoLast() { if (!done_.empty()) { done_.top()->undo(); done_.pop(); } }
private:
    stack<unique_ptr<Command>> done_;
};

int main() {
    // main plays the app's buttons: each tap becomes a command object
    Cart cart;
    CartHistory history;

    history.run(make_unique<AddItemCommand>(cart, "Biryani"));
    history.run(make_unique<AddItemCommand>(cart, "Raita"));
    cout << "Cart: " << cart.str() << "\n";

    history.run(make_unique<RemoveItemCommand>(cart, "Biryani"));   // oops
    cout << "Cart: " << cart.str() << "\n";

    history.undoLast();                                             // Biryani is back
    cout << "Undo -> " << cart.str() << "\n";
    history.undoLast();                                             // undoes "add Raita"
    cout << "Undo -> " << cart.str() << "\n";
}
```

**Output**

```text
Cart: Biryani, Raita
Cart: Raita
Undo -> Raita, Biryani
Undo -> Biryani
```

- **Use it when:** you need undo/redo, queuing, scheduling, logging or retrying of actions, or want each operation as its own small class.
- **Avoid it when:** an action is simple and never stored; a method call is enough.

> Remember: Command = **an action packed into an object**, so it can be stored, queued, logged or undone.

> **In real projects:** MediatR `IRequest` commands (`PlaceOrderCommand` + `PlaceOrderHandler`) in CQRS, background job payloads (Hangfire, queue messages), WPF/MAUI `ICommand` bound to buttons, and undo/redo in editors.

## 4. Mediator — "everyone talks through a coordinator"
**In plain words:** Instead of many objects calling each other directly (a tangled web), they all talk to **one mediator**, which passes messages on to whoever should get them.

> **Real life:** Air traffic control. Pilots don't radio each other to decide who lands first; that would be chaos with 30 planes. Every pilot talks only to the tower, and the tower coordinates.

**The problem in QuickBite.** In the live-order chat, the customer, restaurant and delivery partner all message each other. With direct references, every participant must know every other one, and adding "support agent" means changing all three classes.

**The fix:** each participant knows only the chat room (the mediator).

```csharp
public interface IOrderChat { void Send(string from, string message); void Join(Participant p); }

public class Participant
{
    public string Name { get; }
    private readonly IOrderChat _chat;
    public Participant(string name, IOrderChat chat) { Name = name; _chat = chat; chat.Join(this); }
    public void Say(string msg) => _chat.Send(Name, msg);                // talks only to the mediator
    public void Receive(string from, string msg) => Console.WriteLine($"[{Name}] {from}: {msg}");
}

public class OrderChatRoom : IOrderChat                                  // the mediator
{
    private readonly List<Participant> _people = new();
    public void Join(Participant p) => _people.Add(p);
    public void Send(string from, string message)
    {
        foreach (var p in _people)
            if (p.Name != from) p.Receive(from, message);                // the room decides who gets it
    }
}

var room = new OrderChatRoom();
var customer = new Participant("Customer", room);
var rider    = new Participant("Rider", room);
var kitchen  = new Participant("Restaurant", room);
rider.Say("I'm at the gate.");                                           // customer and restaurant receive it
```

```java
class OrderChatRoom {
    private final List<Participant> people = new ArrayList<>();
    void join(Participant p) { people.add(p); }
    void send(String from, String msg) {
        for (Participant p : people) if (!p.name().equals(from)) p.receive(from, msg);
    }
}
```

```python
class OrderChatRoom:
    def __init__(self): self.people = []
    def join(self, p): self.people.append(p)
    def send(self, sender, msg):
        for p in self.people:
            if p.name != sender:
                p.receive(sender, msg)
```

**Mediator vs Observer:** Observer is one-to-many broadcast ("I changed, whoever cares, react"). Mediator is many-to-many coordination through a central object that contains the **rules** of who talks to whom.

**The MediatR library.** In .NET, "MediatR" is a popular library named after this pattern. Controllers send a request object (`_mediator.Send(new PlaceOrderCommand(...))`) without knowing which class handles it, and the mediator finds the handler. It keeps controllers thin and handlers independent.

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;

public interface IOrderChat { void Send(string from, string message); void Join(Participant p); }

public class Participant
{
    public string Name { get; }
    private readonly IOrderChat _chat;
    public Participant(string name, IOrderChat chat) { Name = name; _chat = chat; chat.Join(this); }
    public void Say(string msg) => _chat.Send(Name, msg);                // talks only to the mediator
    public void Receive(string from, string msg) => Console.WriteLine($"[{Name}] {from}: {msg}");
}

public class OrderChatRoom : IOrderChat                                  // the mediator
{
    private readonly List<Participant> _people = new();
    public void Join(Participant p) => _people.Add(p);
    public void Send(string from, string message)
    {
        foreach (var p in _people)
            if (p.Name != from) p.Receive(from, message);                // the room decides who gets it
    }
}

public static class Program
{
    public static void Main()
    {
        var room = new OrderChatRoom();
        var customer = new Participant("Customer", room);
        var rider    = new Participant("Rider", room);
        var kitchen  = new Participant("Restaurant", room);

        rider.Say("I'm at the gate.");
        customer.Say("Coming down in 2 minutes.");
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;

interface OrderChat { void send(String from, String message); void join(Participant p); }

class Participant {
    final String name;
    private final OrderChat chat;
    Participant(String name, OrderChat chat) { this.name = name; this.chat = chat; chat.join(this); }
    void say(String msg) { chat.send(name, msg); }                       // talks only to the mediator
    void receive(String from, String msg) { System.out.println("[" + name + "] " + from + ": " + msg); }
}

class OrderChatRoom implements OrderChat {                               // the mediator
    private final List<Participant> people = new ArrayList<>();
    public void join(Participant p) { people.add(p); }
    public void send(String from, String message) {
        for (Participant p : people)
            if (!p.name.equals(from)) p.receive(from, message);          // the room decides who gets it
    }
}

public class Main {
    public static void main(String[] args) {
        OrderChatRoom room = new OrderChatRoom();
        Participant customer = new Participant("Customer", room);
        Participant rider    = new Participant("Rider", room);
        Participant kitchen  = new Participant("Restaurant", room);

        rider.say("I'm at the gate.");
        customer.say("Coming down in 2 minutes.");
    }
}
```

```python
class OrderChatRoom:                               # the mediator
    def __init__(self):
        self._people = []
    def join(self, participant):
        self._people.append(participant)
    def send(self, sender, message):
        for p in self._people:
            if p.name != sender:                   # the room decides who gets it
                p.receive(sender, message)


class Participant:
    def __init__(self, name, chat):
        self.name, self._chat = name, chat
        chat.join(self)
    def say(self, message):
        self._chat.send(self.name, message)        # talks only to the mediator
    def receive(self, sender, message):
        print(f"[{self.name}] {sender}: {message}")


if __name__ == "__main__":
    room = OrderChatRoom()
    customer = Participant("Customer", room)
    rider = Participant("Rider", room)
    kitchen = Participant("Restaurant", room)

    rider.say("I'm at the gate.")
    customer.say("Coming down in 2 minutes.")
```

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Participant;

class OrderChatRoom {                                                    // the mediator
public:
    void join(Participant* p) { people_.push_back(p); }
    void send(const string& from, const string& message);
private:
    vector<Participant*> people_;
};

class Participant {
public:
    Participant(string name, OrderChatRoom& chat) : name_(move(name)), chat_(chat) { chat.join(this); }
    const string& name() const { return name_; }
    void say(const string& msg) { chat_.send(name_, msg); }              // talks only to the mediator
    void receive(const string& from, const string& msg) { cout << "[" << name_ << "] " << from << ": " << msg << "\n"; }
private:
    string name_;
    OrderChatRoom& chat_;
};

void OrderChatRoom::send(const string& from, const string& message) {
    for (Participant* p : people_)
        if (p->name() != from) p->receive(from, message);                // the room decides who gets it
}

int main() {
    OrderChatRoom room;
    Participant customer("Customer", room);
    Participant rider("Rider", room);
    Participant kitchen("Restaurant", room);

    rider.say("I'm at the gate.");
    customer.say("Coming down in 2 minutes.");
}
```

**Output**

```text
[Customer] Rider: I'm at the gate.
[Restaurant] Rider: I'm at the gate.
[Rider] Customer: Coming down in 2 minutes.
[Restaurant] Customer: Coming down in 2 minutes.
```

- **Use it when:** many objects interact in complex ways and every new participant forces changes everywhere.
- **Avoid it when:** two or three objects talk simply; the mediator just adds a layer. Also watch that the mediator doesn't become a huge "god object".

> Remember: Mediator = **objects talk to a hub, not to each other**.

> **In real projects:** MediatR request/handler dispatch, SignalR hubs (clients talk through the hub), chat rooms, UI dialogs where controls react to each other through the form, and workflow orchestrators.

## 5. Chain of Responsibility — "pass it along until someone handles it"
**In plain words:** A request travels through a **line of handlers**. Each handler either handles it (and can stop the chain) or passes it to the next one. The sender doesn't know which handler will deal with it.

> **Real life:** Customer support. Your complaint goes to a level-1 agent. If they can't solve it, it goes to level 2, then to a manager. You don't choose who solves it; it moves along until someone does.

**The problem in QuickBite.** Before an order is accepted it must pass several checks: the cart isn't empty, the address is inside the delivery zone, the coupon is valid, the payment method isn't blocked. Writing all of them in one method gives a 100-line function, and reordering or adding a check means editing it.

**The fix:** each check is a handler that knows only "the next one".

```csharp
public record OrderRequest(List<string> Items, double DistanceKm, string? Coupon);

public abstract class OrderCheck
{
    private OrderCheck? _next;
    public OrderCheck SetNext(OrderCheck next) { _next = next; return next; }   // returns next, for chaining

    public string? Check(OrderRequest req)
    {
        var error = Validate(req);
        if (error != null) return error;                 // handled → stop the chain
        return _next?.Check(req);                        // passed → hand to the next handler
    }
    protected abstract string? Validate(OrderRequest req);
}

public class NotEmptyCheck : OrderCheck
{ protected override string? Validate(OrderRequest r) => r.Items.Count == 0 ? "Cart is empty." : null; }

public class DeliveryZoneCheck : OrderCheck
{ protected override string? Validate(OrderRequest r) => r.DistanceKm > 8 ? "Outside delivery zone." : null; }

public class CouponCheck : OrderCheck
{ protected override string? Validate(OrderRequest r) => r.Coupon is "EXPIRED10" ? "Coupon has expired." : null; }

var chain = new NotEmptyCheck();
chain.SetNext(new DeliveryZoneCheck()).SetNext(new CouponCheck());

Console.WriteLine(chain.Check(new OrderRequest(new() { "Dosa" }, 12, null)) ?? "OK");   // Outside delivery zone.
Console.WriteLine(chain.Check(new OrderRequest(new() { "Dosa" }, 3, "WELCOME")) ?? "OK"); // OK
```

```java
abstract class OrderCheck {
    private OrderCheck next;
    OrderCheck setNext(OrderCheck next) { this.next = next; return next; }
    String check(OrderRequest req) {
        String error = validate(req);
        if (error != null) return error;
        return next == null ? null : next.check(req);
    }
    protected abstract String validate(OrderRequest req);
}
```

```python
def not_empty(req):     return "Cart is empty." if not req["items"] else None
def in_zone(req):       return "Outside delivery zone." if req["km"] > 8 else None
def valid_coupon(req):  return "Coupon has expired." if req.get("coupon") == "EXPIRED10" else None

CHAIN = [not_empty, in_zone, valid_coupon]          # order = priority

def check(req):
    for handler in CHAIN:
        error = handler(req)
        if error:
            return error                            # stop at the first handler that rejects
    return None
```

**ASP.NET Core middleware is this pattern.** Every request passes through a chain: exception handler → HTTPS redirect → static files → routing → authentication → authorization → your endpoint. Each middleware can handle the request itself (e.g. return 401) and stop, or call `await next(context)` to pass it on.

```csharp
app.Use(async (context, next) =>
{
    if (!context.Request.Headers.ContainsKey("X-Api-Key"))
    {
        context.Response.StatusCode = 401;               // handled → chain stops here
        return;
    }
    await next(context);                                 // pass to the next middleware
});
```

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;

public record OrderRequest(List<string> Items, double DistanceKm, string? Coupon);

public abstract class OrderCheck
{
    private OrderCheck? _next;
    public OrderCheck SetNext(OrderCheck next) { _next = next; return next; }

    public string? Check(OrderRequest req)
    {
        var error = Validate(req);
        if (error != null) return error;                 // handled -> stop the chain
        return _next?.Check(req);                        // passed -> hand to the next handler
    }
    protected abstract string? Validate(OrderRequest req);
}

public class NotEmptyCheck : OrderCheck
{ protected override string? Validate(OrderRequest r) => r.Items.Count == 0 ? "Cart is empty." : null; }

public class DeliveryZoneCheck : OrderCheck
{ protected override string? Validate(OrderRequest r) => r.DistanceKm > 8 ? "Outside delivery zone." : null; }

public class CouponCheck : OrderCheck
{ protected override string? Validate(OrderRequest r) => r.Coupon is "EXPIRED10" ? "Coupon has expired." : null; }

public static class Program
{
    public static void Main()
    {
        var chain = new NotEmptyCheck();
        chain.SetNext(new DeliveryZoneCheck()).SetNext(new CouponCheck());

        var requests = new[]
        {
            new OrderRequest(new(), 3, null),
            new OrderRequest(new() { "Dosa" }, 12, null),
            new OrderRequest(new() { "Dosa" }, 3, "EXPIRED10"),
            new OrderRequest(new() { "Dosa" }, 3, "WELCOME"),
        };
        for (int i = 0; i < requests.Length; i++)
            Console.WriteLine($"Order {i + 1}: {chain.Check(requests[i]) ?? "OK"}");
    }
}
```

```java
import java.util.List;

class OrderRequest {
    final List<String> items; final double distanceKm; final String coupon;
    OrderRequest(List<String> items, double distanceKm, String coupon) { this.items = items; this.distanceKm = distanceKm; this.coupon = coupon; }
}

abstract class OrderCheck {
    private OrderCheck next;
    OrderCheck setNext(OrderCheck next) { this.next = next; return next; }

    String check(OrderRequest req) {
        String error = validate(req);
        if (error != null) return error;                 // handled -> stop the chain
        return next == null ? null : next.check(req);    // passed -> hand to the next handler
    }
    protected abstract String validate(OrderRequest req);
}

class NotEmptyCheck extends OrderCheck {
    protected String validate(OrderRequest r) { return r.items.isEmpty() ? "Cart is empty." : null; }
}
class DeliveryZoneCheck extends OrderCheck {
    protected String validate(OrderRequest r) { return r.distanceKm > 8 ? "Outside delivery zone." : null; }
}
class CouponCheck extends OrderCheck {
    protected String validate(OrderRequest r) { return "EXPIRED10".equals(r.coupon) ? "Coupon has expired." : null; }
}

public class Main {
    public static void main(String[] args) {
        OrderCheck chain = new NotEmptyCheck();
        chain.setNext(new DeliveryZoneCheck()).setNext(new CouponCheck());

        List<OrderRequest> requests = List.of(
            new OrderRequest(List.of(), 3, null),
            new OrderRequest(List.of("Dosa"), 12, null),
            new OrderRequest(List.of("Dosa"), 3, "EXPIRED10"),
            new OrderRequest(List.of("Dosa"), 3, "WELCOME"));
        for (int i = 0; i < requests.size(); i++) {
            String result = chain.check(requests.get(i));
            System.out.println("Order " + (i + 1) + ": " + (result == null ? "OK" : result));
        }
    }
}
```

```python
class OrderCheck:
    def __init__(self):
        self._next = None
    def set_next(self, nxt):
        self._next = nxt
        return nxt                                 # returns next, for chaining
    def check(self, req):
        error = self.validate(req)
        if error:
            return error                           # handled -> stop the chain
        return self._next.check(req) if self._next else None
    def validate(self, req):
        raise NotImplementedError

class NotEmptyCheck(OrderCheck):
    def validate(self, r): return "Cart is empty." if not r["items"] else None

class DeliveryZoneCheck(OrderCheck):
    def validate(self, r): return "Outside delivery zone." if r["distance_km"] > 8 else None

class CouponCheck(OrderCheck):
    def validate(self, r): return "Coupon has expired." if r["coupon"] == "EXPIRED10" else None


if __name__ == "__main__":
    chain = NotEmptyCheck()
    chain.set_next(DeliveryZoneCheck()).set_next(CouponCheck())

    requests = [
        {"items": [], "distance_km": 3, "coupon": None},
        {"items": ["Dosa"], "distance_km": 12, "coupon": None},
        {"items": ["Dosa"], "distance_km": 3, "coupon": "EXPIRED10"},
        {"items": ["Dosa"], "distance_km": 3, "coupon": "WELCOME"},
    ]
    for i, req in enumerate(requests, start=1):
        print(f"Order {i}: {chain.check(req) or 'OK'}")
```

```cpp
#include <iostream>
#include <memory>
#include <optional>
#include <string>
#include <vector>
using namespace std;

struct OrderRequest { vector<string> items; double distanceKm; string coupon; };

class OrderCheck {
public:
    virtual ~OrderCheck() = default;
    OrderCheck& setNext(unique_ptr<OrderCheck> next) { next_ = move(next); return *next_; }

    optional<string> check(const OrderRequest& req) const {
        if (auto error = validate(req)) return error;              // handled -> stop the chain
        return next_ ? next_->check(req) : nullopt;                // passed -> hand to the next handler
    }
protected:
    virtual optional<string> validate(const OrderRequest& req) const = 0;
private:
    unique_ptr<OrderCheck> next_;
};

class NotEmptyCheck : public OrderCheck {
protected: optional<string> validate(const OrderRequest& r) const override { if (r.items.empty()) return "Cart is empty."; return nullopt; }
};
class DeliveryZoneCheck : public OrderCheck {
protected: optional<string> validate(const OrderRequest& r) const override { if (r.distanceKm > 8) return "Outside delivery zone."; return nullopt; }
};
class CouponCheck : public OrderCheck {
protected: optional<string> validate(const OrderRequest& r) const override { if (r.coupon == "EXPIRED10") return "Coupon has expired."; return nullopt; }
};

int main() {
    NotEmptyCheck chain;
    chain.setNext(make_unique<DeliveryZoneCheck>()).setNext(make_unique<CouponCheck>());

    vector<OrderRequest> requests = {
        {{}, 3, ""},
        {{"Dosa"}, 12, ""},
        {{"Dosa"}, 3, "EXPIRED10"},
        {{"Dosa"}, 3, "WELCOME"},
    };
    for (size_t i = 0; i < requests.size(); i++)
        cout << "Order " << i + 1 << ": " << chain.check(requests[i]).value_or("OK") << "\n";
}
```

**Output**

```text
Order 1: Cart is empty.
Order 2: Outside delivery zone.
Order 3: Coupon has expired.
Order 4: OK
```

- **Use it when:** a request should go through a series of checks or processors, and you want to add, remove or reorder steps easily.
- **Avoid it when:** every request always needs exactly one known handler.

> Remember: Chain of Responsibility = **a line of handlers; each one handles or passes on**. ASP.NET Core middleware is the textbook example.

> **In real projects:** ASP.NET Core middleware, `HttpClient` `DelegatingHandler` pipelines, MediatR pipeline behaviours (validation → logging → handler), approval workflows (manager → director → CFO by amount), and logging frameworks passing events through filters.

## 6. State — "behave differently depending on the current state"
**In plain words:** When an object's behaviour depends on what **state** it's in, put each state's behaviour in its own class. The object delegates to its current state object, and states switch the object to the next state.

> **Real life:** A traffic light. Pressing the pedestrian button does different things depending on whether the light is green, yellow or red. Each colour has its own rules about what happens next.

**The problem in QuickBite.** An order moves through Placed → Preparing → Out for delivery → Delivered (or Cancelled). What's allowed depends on the state: a customer can cancel while Placed, maybe while Preparing (with a fee), but never once it's Out for delivery. Without the pattern, every method has the same `switch`:

```csharp
// ❌ this switch appears in Cancel(), Advance(), Refund(), CanEditAddress()...
switch (order.Status)
{
    case "Placed": /* ... */ break;
    case "Preparing": /* ... */ break;
    case "OutForDelivery": throw new InvalidOperationException("Too late to cancel.");
}
```

**The fix:** one class per state; each knows its own rules and what comes next.

```csharp
public class Order
{
    public IOrderState State { get; set; } = new PlacedState();
    public string Status => State.Name;
    public void Advance() => State.Advance(this);
    public void Cancel()  => State.Cancel(this);
}

public interface IOrderState
{
    string Name { get; }
    void Advance(Order order);
    void Cancel(Order order);
}

public class PlacedState : IOrderState
{
    public string Name => "Placed";
    public void Advance(Order o) => o.State = new PreparingState();
    public void Cancel(Order o)  => o.State = new CancelledState();               // free cancellation
}

public class PreparingState : IOrderState
{
    public string Name => "Preparing";
    public void Advance(Order o) => o.State = new OutForDeliveryState();
    public void Cancel(Order o)
    {
        Console.WriteLine("Cancellation fee of ₹50 charged.");
        o.State = new CancelledState();
    }
}

public class OutForDeliveryState : IOrderState
{
    public string Name => "OutForDelivery";
    public void Advance(Order o) => o.State = new DeliveredState();
    public void Cancel(Order o)  => throw new InvalidOperationException("Too late to cancel — the rider is on the way.");
}

public class DeliveredState : IOrderState
{
    public string Name => "Delivered";
    public void Advance(Order o) => throw new InvalidOperationException("Order is already delivered.");
    public void Cancel(Order o)  => throw new InvalidOperationException("Order is already delivered.");
}

public class CancelledState : IOrderState
{
    public string Name => "Cancelled";
    public void Advance(Order o) => throw new InvalidOperationException("Order was cancelled.");
    public void Cancel(Order o)  { }                                               // already cancelled: nothing to do
}

var order = new Order();
order.Advance();          // Preparing
order.Cancel();           // fee charged → Cancelled
```

```java
interface OrderState { String name(); void advance(Order o); void cancel(Order o); }

class PlacedState implements OrderState {
    public String name() { return "Placed"; }
    public void advance(Order o) { o.setState(new PreparingState()); }
    public void cancel(Order o)  { o.setState(new CancelledState()); }
}

class OutForDeliveryState implements OrderState {
    public String name() { return "OutForDelivery"; }
    public void advance(Order o) { o.setState(new DeliveredState()); }
    public void cancel(Order o)  { throw new IllegalStateException("Too late to cancel."); }
}
```

```python
# A lightweight Python version: a table of allowed transitions
TRANSITIONS = {
    "Placed":         {"advance": "Preparing",      "cancel": "Cancelled"},
    "Preparing":      {"advance": "OutForDelivery", "cancel": "Cancelled"},
    "OutForDelivery": {"advance": "Delivered"},
    "Delivered":      {},
    "Cancelled":      {},
}

class Order:
    def __init__(self): self.status = "Placed"
    def do(self, action):
        nxt = TRANSITIONS[self.status].get(action)
        if nxt is None:
            raise ValueError(f"Can't {action} when {self.status}")
        self.status = nxt
```

The transition table in the Python version is a **state machine** in data form. For simple flows, a table like this (or an enum + a dictionary in C#) is often enough. Use full State classes when each state has real behaviour (fees, notifications, rules).

**State vs Strategy:** the code looks similar (an interface + several classes). With **Strategy**, the *caller* picks the algorithm and it usually doesn't change itself. With **State**, the *object* changes its own state as things happen, and the states know about each other.

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;

public interface IOrderState
{
    string Name { get; }
    void Advance(Order order);
    void Cancel(Order order);
}

public class Order
{
    public IOrderState State { get; set; } = new PlacedState();
    public string Status => State.Name;
    public void Advance() => State.Advance(this);              // the order just forwards to its current state
    public void Cancel()  => State.Cancel(this);
}

public class PlacedState : IOrderState
{
    public string Name => "Placed";
    public void Advance(Order o) => o.State = new PreparingState();
    public void Cancel(Order o)  => o.State = new CancelledState();       // free cancellation
}

public class PreparingState : IOrderState
{
    public string Name => "Preparing";
    public void Advance(Order o) => o.State = new OutForDeliveryState();
    public void Cancel(Order o)
    {
        Console.WriteLine("Cancellation fee of 50 charged.");
        o.State = new CancelledState();
    }
}

public class OutForDeliveryState : IOrderState
{
    public string Name => "OutForDelivery";
    public void Advance(Order o) => o.State = new DeliveredState();
    public void Cancel(Order o)  => throw new InvalidOperationException("Too late to cancel - the rider is on the way.");
}

public class DeliveredState : IOrderState
{
    public string Name => "Delivered";
    public void Advance(Order o) => throw new InvalidOperationException("Order is already delivered.");
    public void Cancel(Order o)  => throw new InvalidOperationException("Order is already delivered.");
}

public class CancelledState : IOrderState
{
    public string Name => "Cancelled";
    public void Advance(Order o) => throw new InvalidOperationException("Order was cancelled.");
    public void Cancel(Order o)  { }
}

public static class Program
{
    public static void Main()
    {
        var first = new Order();
        Console.WriteLine($"Order 1: {first.Status}");
        first.Advance();
        Console.WriteLine($"Order 1: {first.Status}");
        first.Cancel();                                       // fee charged
        Console.WriteLine($"Order 1: {first.Status}");

        var second = new Order();
        second.Advance(); second.Advance();
        Console.WriteLine($"Order 2: {second.Status}");
        try { second.Cancel(); }
        catch (InvalidOperationException ex) { Console.WriteLine($"Error: {ex.Message}"); }
        second.Advance();
        Console.WriteLine($"Order 2: {second.Status}");
    }
}
```

```java
interface OrderState {
    String name();
    void advance(Order order);
    void cancel(Order order);
}

class Order {
    OrderState state = new PlacedState();
    String status() { return state.name(); }
    void advance() { state.advance(this); }                    // the order just forwards to its current state
    void cancel()  { state.cancel(this); }
}

class PlacedState implements OrderState {
    public String name() { return "Placed"; }
    public void advance(Order o) { o.state = new PreparingState(); }
    public void cancel(Order o)  { o.state = new CancelledState(); }        // free cancellation
}

class PreparingState implements OrderState {
    public String name() { return "Preparing"; }
    public void advance(Order o) { o.state = new OutForDeliveryState(); }
    public void cancel(Order o) {
        System.out.println("Cancellation fee of 50 charged.");
        o.state = new CancelledState();
    }
}

class OutForDeliveryState implements OrderState {
    public String name() { return "OutForDelivery"; }
    public void advance(Order o) { o.state = new DeliveredState(); }
    public void cancel(Order o)  { throw new IllegalStateException("Too late to cancel - the rider is on the way."); }
}

class DeliveredState implements OrderState {
    public String name() { return "Delivered"; }
    public void advance(Order o) { throw new IllegalStateException("Order is already delivered."); }
    public void cancel(Order o)  { throw new IllegalStateException("Order is already delivered."); }
}

class CancelledState implements OrderState {
    public String name() { return "Cancelled"; }
    public void advance(Order o) { throw new IllegalStateException("Order was cancelled."); }
    public void cancel(Order o)  { }
}

public class Main {
    public static void main(String[] args) {
        Order first = new Order();
        System.out.println("Order 1: " + first.status());
        first.advance();
        System.out.println("Order 1: " + first.status());
        first.cancel();                                       // fee charged
        System.out.println("Order 1: " + first.status());

        Order second = new Order();
        second.advance(); second.advance();
        System.out.println("Order 2: " + second.status());
        try { second.cancel(); }
        catch (IllegalStateException ex) { System.out.println("Error: " + ex.getMessage()); }
        second.advance();
        System.out.println("Order 2: " + second.status());
    }
}
```

```python
class PlacedState:
    name = "Placed"
    def advance(self, order): order.state = PreparingState()
    def cancel(self, order):  order.state = CancelledState()          # free cancellation

class PreparingState:
    name = "Preparing"
    def advance(self, order): order.state = OutForDeliveryState()
    def cancel(self, order):
        print("Cancellation fee of 50 charged.")
        order.state = CancelledState()

class OutForDeliveryState:
    name = "OutForDelivery"
    def advance(self, order): order.state = DeliveredState()
    def cancel(self, order):  raise RuntimeError("Too late to cancel - the rider is on the way.")

class DeliveredState:
    name = "Delivered"
    def advance(self, order): raise RuntimeError("Order is already delivered.")
    def cancel(self, order):  raise RuntimeError("Order is already delivered.")

class CancelledState:
    name = "Cancelled"
    def advance(self, order): raise RuntimeError("Order was cancelled.")
    def cancel(self, order):  pass


class Order:
    def __init__(self):
        self.state = PlacedState()
    @property
    def status(self): return self.state.name
    def advance(self): self.state.advance(self)      # the order just forwards to its current state
    def cancel(self):  self.state.cancel(self)


if __name__ == "__main__":
    first = Order()
    print(f"Order 1: {first.status}")
    first.advance()
    print(f"Order 1: {first.status}")
    first.cancel()                                   # fee charged
    print(f"Order 1: {first.status}")

    second = Order()
    second.advance(); second.advance()
    print(f"Order 2: {second.status}")
    try:
        second.cancel()
    except RuntimeError as ex:
        print(f"Error: {ex}")
    second.advance()
    print(f"Order 2: {second.status}")
```

```cpp
#include <iostream>
#include <memory>
#include <stdexcept>
#include <string>
using namespace std;

class Order;

class OrderState {
public:
    virtual ~OrderState() = default;
    virtual string name() const = 0;
    virtual void advance(Order& o) = 0;
    virtual void cancel(Order& o) = 0;
};

class Order {
public:
    Order();
    shared_ptr<OrderState> state;
    string status() const { return state->name(); }
    // keep the current state alive while it runs, even if it replaces itself
    void advance() { auto s = state; s->advance(*this); }
    void cancel()  { auto s = state; s->cancel(*this); }
};

class CancelledState : public OrderState {
public:
    string name() const override { return "Cancelled"; }
    void advance(Order&) override { throw logic_error("Order was cancelled."); }
    void cancel(Order&) override {}
};

class DeliveredState : public OrderState {
public:
    string name() const override { return "Delivered"; }
    void advance(Order&) override { throw logic_error("Order is already delivered."); }
    void cancel(Order&) override  { throw logic_error("Order is already delivered."); }
};

class OutForDeliveryState : public OrderState {
public:
    string name() const override { return "OutForDelivery"; }
    void advance(Order& o) override { o.state = make_shared<DeliveredState>(); }
    void cancel(Order&) override    { throw logic_error("Too late to cancel - the rider is on the way."); }
};

class PreparingState : public OrderState {
public:
    string name() const override { return "Preparing"; }
    void advance(Order& o) override { o.state = make_shared<OutForDeliveryState>(); }
    void cancel(Order& o) override {
        cout << "Cancellation fee of 50 charged.\n";
        o.state = make_shared<CancelledState>();
    }
};

class PlacedState : public OrderState {
public:
    string name() const override { return "Placed"; }
    void advance(Order& o) override { o.state = make_shared<PreparingState>(); }
    void cancel(Order& o) override  { o.state = make_shared<CancelledState>(); }   // free cancellation
};

Order::Order() : state(make_shared<PlacedState>()) {}

int main() {
    Order first;
    cout << "Order 1: " << first.status() << "\n";
    first.advance();
    cout << "Order 1: " << first.status() << "\n";
    first.cancel();                                       // fee charged
    cout << "Order 1: " << first.status() << "\n";

    Order second;
    second.advance(); second.advance();
    cout << "Order 2: " << second.status() << "\n";
    try { second.cancel(); }
    catch (const logic_error& ex) { cout << "Error: " << ex.what() << "\n"; }
    second.advance();
    cout << "Order 2: " << second.status() << "\n";
}
```

**Output**

```text
Order 1: Placed
Order 1: Preparing
Cancellation fee of 50 charged.
Order 1: Cancelled
Order 2: OutForDelivery
Error: Too late to cancel - the rider is on the way.
Order 2: Delivered
```

- **Use it when:** an object has clear states with different rules, and `switch (status)` blocks are repeated across many methods.
- **Avoid it when:** there are only two states with trivial differences.

> Remember: State = **one class per state**; the object delegates to its current state, and states move it to the next one.

> **In real projects:** Order, payment and shipment lifecycles, document approval workflows (Draft → In review → Approved), booking systems, game characters, and workflow engines like Stateless (.NET library) or Azure Durable Functions.

## 7. Template Method — "fixed steps, customisable parts"
**In plain words:** A base class defines the **order of steps** of a process in one method (the template). Some steps are implemented in the base class; others are left for subclasses to fill in. The overall flow can't be changed, only the specific steps.

> **Real life:** A recipe for any curry: heat oil → add spices → **add your main ingredient** → simmer → garnish. The steps and their order are fixed. Only "main ingredient" changes: paneer, chicken or vegetables.

**The problem in QuickBite.** Onboarding a **restaurant** and onboarding a **delivery partner** follow the same flow: collect details → verify documents → create account → send welcome message. But verifying documents is different (FSSAI food licence vs driving licence + bike RC). Copy-pasting the whole flow twice means bugs fixed in one copy stay in the other.

**The fix:** the base class owns the flow; subclasses fill in only what differs.

```csharp
public abstract class PartnerOnboarding
{
    // the template method: the fixed order of steps (not virtual, so subclasses can't reorder it)
    public void Onboard(string name)
    {
        Console.WriteLine($"Collecting details for {name}");
        VerifyDocuments(name);                        // step that differs → subclasses decide
        Console.WriteLine($"Account created for {name}");
        SendWelcome(name);                            // optional step with a default
    }

    protected abstract void VerifyDocuments(string name);                    // MUST be filled in
    protected virtual void SendWelcome(string name)                          // MAY be overridden ("hook")
        => Console.WriteLine($"Welcome email sent to {name}");
}

public class RestaurantOnboarding : PartnerOnboarding
{
    protected override void VerifyDocuments(string name) => Console.WriteLine("Checking FSSAI food licence and GST");
}

public class RiderOnboarding : PartnerOnboarding
{
    protected override void VerifyDocuments(string name) => Console.WriteLine("Checking driving licence and vehicle RC");
    protected override void SendWelcome(string name)      => Console.WriteLine($"Welcome SMS + training video link sent to {name}");
}

new RestaurantOnboarding().Onboard("Spice Garden");
new RiderOnboarding().Onboard("Ravi");
```

```java
public abstract class PartnerOnboarding {
    public final void onboard(String name) {                 // final: the flow can't be changed
        System.out.println("Collecting details for " + name);
        verifyDocuments(name);
        System.out.println("Account created for " + name);
        sendWelcome(name);
    }
    protected abstract void verifyDocuments(String name);
    protected void sendWelcome(String name) { System.out.println("Welcome email sent to " + name); }
}

class RiderOnboarding extends PartnerOnboarding {
    protected void verifyDocuments(String name) { System.out.println("Checking driving licence and RC"); }
}
```

```python
from abc import ABC, abstractmethod

class PartnerOnboarding(ABC):
    def onboard(self, name):                   # the template
        print(f"Collecting details for {name}")
        self.verify_documents(name)
        print(f"Account created for {name}")
        self.send_welcome(name)

    @abstractmethod
    def verify_documents(self, name): ...

    def send_welcome(self, name):              # hook with a default
        print(f"Welcome email sent to {name}")

class RiderOnboarding(PartnerOnboarding):
    def verify_documents(self, name):
        print("Checking driving licence and RC")
```

**Template Method vs Strategy:** Template Method uses **inheritance** — subclasses fill in steps of a fixed flow. Strategy uses **composition** — you pass in a whole interchangeable algorithm. Modern code often prefers Strategy because it's more flexible, but Template Method is very common in frameworks.

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;

public abstract class PartnerOnboarding
{
    // the template method: the fixed order of steps (not virtual, so subclasses can't reorder it)
    public void Onboard(string name)
    {
        Console.WriteLine($"Collecting details for {name}");
        VerifyDocuments(name);
        Console.WriteLine($"Account created for {name}");
        SendWelcome(name);
    }

    protected abstract void VerifyDocuments(string name);                    // MUST be filled in
    protected virtual void SendWelcome(string name)                          // MAY be overridden ("hook")
        => Console.WriteLine($"Welcome email sent to {name}");
}

public class RestaurantOnboarding : PartnerOnboarding
{
    protected override void VerifyDocuments(string name) => Console.WriteLine("Checking FSSAI food licence and GST");
}

public class RiderOnboarding : PartnerOnboarding
{
    protected override void VerifyDocuments(string name) => Console.WriteLine("Checking driving licence and vehicle RC");
    protected override void SendWelcome(string name)      => Console.WriteLine($"Welcome SMS + training video link sent to {name}");
}

public static class Program
{
    public static void Main()
    {
        // the caller only ever calls Onboard(); the subclass fills in the varying steps
        PartnerOnboarding[] flows = { new RestaurantOnboarding(), new RiderOnboarding() };
        string[] names = { "Spice Garden", "Ravi" };
        for (int i = 0; i < flows.Length; i++) flows[i].Onboard(names[i]);
    }
}
```

```java
abstract class PartnerOnboarding {
    // the template method: final, so subclasses can't reorder the steps
    final void onboard(String name) {
        System.out.println("Collecting details for " + name);
        verifyDocuments(name);
        System.out.println("Account created for " + name);
        sendWelcome(name);
    }

    protected abstract void verifyDocuments(String name);                    // MUST be filled in
    protected void sendWelcome(String name) {                                 // MAY be overridden ("hook")
        System.out.println("Welcome email sent to " + name);
    }
}

class RestaurantOnboarding extends PartnerOnboarding {
    protected void verifyDocuments(String name) { System.out.println("Checking FSSAI food licence and GST"); }
}

class RiderOnboarding extends PartnerOnboarding {
    protected void verifyDocuments(String name) { System.out.println("Checking driving licence and vehicle RC"); }
    protected void sendWelcome(String name) { System.out.println("Welcome SMS + training video link sent to " + name); }
}

public class Main {
    public static void main(String[] args) {
        // the caller only ever calls onboard(); the subclass fills in the varying steps
        PartnerOnboarding[] flows = { new RestaurantOnboarding(), new RiderOnboarding() };
        String[] names = { "Spice Garden", "Ravi" };
        for (int i = 0; i < flows.length; i++) flows[i].onboard(names[i]);
    }
}
```

```python
from abc import ABC, abstractmethod

class PartnerOnboarding(ABC):
    def onboard(self, name):                   # the template method: the fixed order of steps
        print(f"Collecting details for {name}")
        self.verify_documents(name)
        print(f"Account created for {name}")
        self.send_welcome(name)

    @abstractmethod
    def verify_documents(self, name): ...      # MUST be filled in

    def send_welcome(self, name):              # MAY be overridden ("hook")
        print(f"Welcome email sent to {name}")


class RestaurantOnboarding(PartnerOnboarding):
    def verify_documents(self, name): print("Checking FSSAI food licence and GST")

class RiderOnboarding(PartnerOnboarding):
    def verify_documents(self, name): print("Checking driving licence and vehicle RC")
    def send_welcome(self, name): print(f"Welcome SMS + training video link sent to {name}")


if __name__ == "__main__":
    # the caller only ever calls onboard(); the subclass fills in the varying steps
    for flow, name in [(RestaurantOnboarding(), "Spice Garden"), (RiderOnboarding(), "Ravi")]:
        flow.onboard(name)
```

```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>
using namespace std;

class PartnerOnboarding {
public:
    virtual ~PartnerOnboarding() = default;
    // the template method: not virtual, so subclasses can't reorder the steps
    void onboard(const string& name) {
        cout << "Collecting details for " << name << "\n";
        verifyDocuments(name);
        cout << "Account created for " << name << "\n";
        sendWelcome(name);
    }
protected:
    virtual void verifyDocuments(const string& name) = 0;                    // MUST be filled in
    virtual void sendWelcome(const string& name) {                           // MAY be overridden ("hook")
        cout << "Welcome email sent to " << name << "\n";
    }
};

class RestaurantOnboarding : public PartnerOnboarding {
protected:
    void verifyDocuments(const string&) override { cout << "Checking FSSAI food licence and GST\n"; }
};

class RiderOnboarding : public PartnerOnboarding {
protected:
    void verifyDocuments(const string&) override { cout << "Checking driving licence and vehicle RC\n"; }
    void sendWelcome(const string& name) override { cout << "Welcome SMS + training video link sent to " << name << "\n"; }
};

int main() {
    // the caller only ever calls onboard(); the subclass fills in the varying steps
    vector<pair<unique_ptr<PartnerOnboarding>, string>> flows;
    flows.emplace_back(make_unique<RestaurantOnboarding>(), "Spice Garden");
    flows.emplace_back(make_unique<RiderOnboarding>(), "Ravi");
    for (auto& [flow, name] : flows) flow->onboard(name);
}
```

**Output**

```text
Collecting details for Spice Garden
Checking FSSAI food licence and GST
Account created for Spice Garden
Welcome email sent to Spice Garden
Collecting details for Ravi
Checking driving licence and vehicle RC
Account created for Ravi
Welcome SMS + training video link sent to Ravi
```

- **Use it when:** several processes share the same skeleton and differ only in a few steps.
- **Avoid it when:** the steps themselves vary in order or number; then the "template" is fighting you.

> Remember: Template Method = **the base class owns the order of steps; subclasses fill in the blanks**.

> **In real projects:** .NET's `BackgroundService` (you override `ExecuteAsync`; the base class handles start/stop), ASP.NET Core `AuthenticationHandler<T>` (override `HandleAuthenticateAsync`), xUnit/NUnit test fixtures (setup → test → teardown), and EF Core's `DbContext.OnModelCreating`.

## Choosing the right behavioral pattern
| Your situation | Pattern |
|---|---|
| "There are several ways to calculate/do this, chosen at runtime." | **Strategy** |
| "When X happens, several other parts should react." | **Observer** |
| "I need undo, a queue, a log or retries of actions." | **Command** |
| "Many objects talk to each other and it's a tangled web." | **Mediator** |
| "A request must pass through several checks/handlers in order." | **Chain of Responsibility** |
| "What's allowed depends on the object's status, and `switch (status)` is everywhere." | **State** |
| "Several processes share the same steps; only a few steps differ." | **Template Method** |

## Common mistakes
- **Creating a Strategy for one algorithm** "in case we need more later". Add the pattern when the second variation actually arrives.
- **Observers that depend on each other's order.** Observers should be independent; if order matters, use an explicit sequence (a chain or a workflow).
- **Forgetting to unsubscribe** from C# events, keeping objects alive (memory leaks).
- **A mediator that knows everything** and becomes the new god class. Keep it focused on coordination, not business logic.
- **State transitions spread outside the state classes** (`order.State = new X()` from controllers), which defeats the pattern. Only states (or one transition table) should change the state.
- **Deep Template Method hierarchies.** More than one or two levels of inheritance become hard to follow; switch to Strategy.

## Interview answers
**Where does ASP.NET Core use Chain of Responsibility?**
In the **middleware pipeline**. Each middleware receives the `HttpContext` and a `next` delegate; it can handle the request and stop (for example authentication returning 401, or static files returning a file), or do some work and call `await next(context)` to pass it on. The same pattern appears in `HttpClient` `DelegatingHandler`s and MediatR pipeline behaviours.

**Strategy vs State?**
Both use an interface with several implementations. In **Strategy**, the client chooses the algorithm (e.g. which delivery-fee rule) and the strategies don't know about each other. In **State**, the object's behaviour changes as its internal state changes, and the state classes themselves decide the next state (Placed → Preparing → Delivered).

**Observer vs Mediator?**
Observer is one-to-many notification: a subject broadcasts "something changed" to any number of subscribers, without knowing what they do. Mediator is many-to-many coordination: participants send everything through a central object that decides who receives what, so participants don't reference each other.

**Strategy vs Template Method?**
Template Method uses inheritance: a base class fixes the order of steps and subclasses override specific steps. Strategy uses composition: the whole algorithm is a separate object passed in and swappable at runtime. Strategy is more flexible and easier to test; Template Method suits frameworks with a fixed lifecycle, like `BackgroundService`.

**How is the Command pattern used in .NET applications?**
Operations are represented as objects, e.g. `PlaceOrderCommand` sent through MediatR to a `PlaceOrderHandler` in CQRS. Because commands are plain objects, they can be validated in a pipeline, logged, queued as background jobs or messages, and retried. UI frameworks (WPF/MAUI) use `ICommand` for button actions, and editors use command objects for undo/redo.

**How do C# events relate to the Observer pattern?**
A C# `event` is built-in Observer: the class exposing the event is the subject, and each `+=` handler is an observer. Raising the event (`StatusChanged?.Invoke(...)`) notifies all subscribers. Remember to unsubscribe with `-=` when a short-lived subscriber listens to a long-lived subject, or it won't be garbage-collected.
