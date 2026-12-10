## Delegates: methods as values
**In plain words:** A **delegate** is a variable that holds a **method** instead of data. You can pass it to other methods, store it, and call it later. It's a **type-safe function pointer**: the delegate type fixes which parameters and return type the method must have.

> **Real life:** A TV remote's programmable button. You decide what the button does (switch to the news, mute, open Netflix) and the remote just "presses" whatever was assigned. The remote doesn't need to know what it does, only that it's a button-press.

```csharp
// 1. Declare a delegate type: "a method that takes a decimal and returns a decimal"
public delegate decimal PriceRule(decimal price);

// 2. Methods that match the shape
static decimal FestivalDiscount(decimal p) => p * 0.8m;
static decimal AddTax(decimal p) => p * 1.05m;

// 3. Store methods in delegate variables and call them
PriceRule rule = FestivalDiscount;
Console.WriteLine(rule(500m));          // 400

rule = AddTax;                           // swap the behaviour at run time
Console.WriteLine(rule(500m));          // 525

// 4. Pass behaviour into a method
static decimal Checkout(decimal price, PriceRule rule) => rule(price);
Checkout(500m, FestivalDiscount);
Checkout(500m, p => p - 50m);            // a lambda works too
```

**Why this matters:** delegates let a method accept **behaviour** as a parameter. LINQ (`Where(o => o.Total > 500)`), sorting with a custom comparison, callbacks, event handlers and ASP.NET Core minimal APIs (`app.MapGet("/", () => "Hi")`) are all built on delegates.

> Remember: a delegate is a variable holding a method with a specific signature; it lets you pass behaviour around.

## Multicast delegates
**In plain words:** A delegate can hold **several** methods. Calling it calls them **all, in order**. Add with `+=`, remove with `-=`.

```csharp
Action<string> notify = msg => Console.WriteLine($"Push: {msg}");
notify += msg => Console.WriteLine($"SMS: {msg}");
notify += msg => Console.WriteLine($"Email: {msg}");

notify("Your order is on the way");
// Push: Your order is on the way
// SMS: Your order is on the way
// Email: Your order is on the way
```

> **Watch out:** if a multicast delegate **returns** a value, you only get the **last** method's return value. And if one method throws, the rest **don't run**. Multicast is meant for `void` notifications (which is exactly what events are).

## Func, Action and Predicate
**In plain words:** You rarely declare your own delegate types anymore. .NET has ready-made generic ones that cover almost every shape:

| Delegate | Shape | Example |
|---|---|---|
| `Action` | No parameters, no return | `Action save = () => db.Save();` |
| `Action<T1, …>` | Parameters, **no return** (`void`) | `Action<string> log = m => Console.WriteLine(m);` |
| `Func<TResult>` | No parameters, **returns** a value | `Func<DateTime> now = () => DateTime.UtcNow;` |
| `Func<T1, …, TResult>` | Parameters, returns (**last** type parameter = return type) | `Func<decimal, decimal> tax = p => p * 1.05m;` |
| `Predicate<T>` | One parameter, returns `bool` | `Predicate<Order> isBig = o => o.Total > 1000;` |

```csharp
Func<int, int, int> add = (a, b) => a + b;              // two ints in, int out
Func<Order, bool> isPuneOrder = o => o.City == "Pune";  // what LINQ's Where takes
Action<Order> print = o => Console.WriteLine(o.Id);

orders.Where(isPuneOrder).ToList().ForEach(print);

List<Order> big = orderList.FindAll(o => o.Total > 1000);   // List<T>.FindAll takes a Predicate<T>
```

**A practical use: a retry helper that accepts any operation.**

```csharp
public static async Task<T> RetryAsync<T>(Func<Task<T>> operation, int attempts = 3)
{
    for (int i = 1; ; i++)
    {
        try { return await operation(); }
        catch when (i < attempts) { await Task.Delay(200 * i); }   // backoff, then try again
    }
}

var menu = await RetryAsync(() => menuClient.GetMenuAsync(restaurantId));
```

> Remember: `Action` = does something (void); `Func` = returns something (last type is the result); `Predicate` = returns bool.

## Lambdas and closures
**In plain words:** A **lambda** is a short, unnamed method written inline: `parameters => expression`. A **closure** is a lambda that **uses variables from the surrounding code**; it "captures" them and keeps them alive.

```csharp
// Lambda forms
Func<int, int> square = x => x * x;                       // one parameter
Func<int, int, int> multiply = (x, y) => x * y;           // several
Func<string> hello = () => "hi";                          // none
Func<Order, decimal> fee = o =>                           // statement body
{
    if (o.Total >= 500m) return 0m;
    return 40m;
};
var parse = (string s) => int.Parse(s);                   // natural type inferred (C# 10)
Func<int, int> twice = static x => x * 2;                 // static: can't capture anything (no hidden allocation)

// Closure: the lambda captures 'minimum' from the outer method
decimal minimum = 300m;
Func<Order, bool> qualifies = o => o.Total >= minimum;
minimum = 500m;                                            // change AFTER creating the lambda
Console.WriteLine(qualifies(new Order { Total = 400m }));  // False — it sees the CURRENT value (500)
```

**Key fact:** a closure captures the **variable**, not a copy of its value. If the variable changes later, the lambda sees the new value.

> **Real life:** a closure is like giving someone your home address, not a photo of your house. If you repaint the house later, they'll see the new colour when they visit.

**The classic loop gotcha:**

```csharp
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i));      // all three capture THE SAME variable i
foreach (var a in actions) a();               // prints 333, not 012 — i is 3 after the loop

// Fix: copy into a fresh variable inside the loop
for (int i = 0; i < 3; i++)
{
    int copy = i;                             // a new variable each iteration
    actions.Add(() => Console.Write(copy));   // prints 012
}
// Note: foreach has created a new variable per iteration since C# 5, so foreach doesn't have this bug.
```

**Other closure costs to know:**
- Captured variables are moved to a hidden **heap object**, so closures in hot paths allocate.
- A long-lived lambda (stored in a static field or an event) keeps everything it captured **alive**, which can cause memory leaks.

> Remember: lambdas = inline methods; closures capture **variables** (not values). In `for` loops, copy the loop variable first.

## Events
**In plain words:** An **event** is a special, restricted delegate for the **publisher/subscriber** pattern: one object announces that something happened, and any number of other objects can **subscribe** to be told. Outsiders can only **subscribe (`+=`) or unsubscribe (`-=`)**; only the owning class can **raise** the event.

> **Real life:** A YouTube channel's "Subscribe + bell" button. Viewers can subscribe or unsubscribe, but only the channel can publish a video. Viewers can't fake an upload notification for everyone else, and can't kick other subscribers off.

```csharp
// The data sent with the event
public class OrderStatusChangedEventArgs(Guid orderId, string newStatus) : EventArgs
{
    public Guid OrderId { get; } = orderId;
    public string NewStatus { get; } = newStatus;
}

// Publisher
public class OrderTracker
{
    // Standard pattern: EventHandler<TEventArgs> → handlers get (object? sender, TEventArgs e)
    public event EventHandler<OrderStatusChangedEventArgs>? StatusChanged;

    public void UpdateStatus(Guid orderId, string status)
    {
        // ... save the status ...
        OnStatusChanged(new OrderStatusChangedEventArgs(orderId, status));
    }

    protected virtual void OnStatusChanged(OrderStatusChangedEventArgs e) =>
        StatusChanged?.Invoke(this, e);           // ?. → no error if nobody subscribed
}

// Subscribers
var tracker = new OrderTracker();
tracker.StatusChanged += (sender, e) => Console.WriteLine($"Push: order {e.OrderId} is {e.NewStatus}");
tracker.StatusChanged += LogStatus;

tracker.UpdateStatus(Guid.NewGuid(), "Out for delivery");   // both handlers run

void LogStatus(object? sender, OrderStatusChangedEventArgs e) => Console.WriteLine($"Log: {e.NewStatus}");

// tracker.StatusChanged = null;                    // ❌ compile error outside the class
// tracker.StatusChanged.Invoke(...);               // ❌ compile error outside the class
tracker.StatusChanged -= LogStatus;                 // unsubscribe
```

**Delegate field vs event:**

| | Public delegate field | `event` |
|---|---|---|
| Outsiders can subscribe/unsubscribe | Yes | Yes (`+=` / `-=` only) |
| Outsiders can **raise** it | **Yes** (bad) | No, only the owning class |
| Outsiders can **replace/clear** all subscribers with `=` | **Yes** (bad) | No |
| Purpose | Callbacks, passing behaviour | Notifications to many listeners |

> **Watch out (memory leaks):** when an object subscribes to an event on a **longer-lived** publisher, the publisher's delegate holds a reference to the subscriber, so the subscriber can't be garbage-collected. Always `-=` unsubscribe (e.g. in `Dispose`) when the subscriber's life is shorter than the publisher's.

> Remember: an event is a delegate that only its owner can raise or reset; others can only `+=` / `-=`.

## The observer pattern with events, and modern alternatives
Events **are** the Observer pattern built into the language: the publisher doesn't know its subscribers, and new reactions are added without changing the publisher (Open/Closed principle).

```csharp
public class Kitchen
{
    public event EventHandler<Order>? OrderReady;
    public void Finish(Order order) => OrderReady?.Invoke(this, order);
}

// Three independent reactions; the Kitchen knows none of them
kitchen.OrderReady += (_, o) => riderDispatcher.Assign(o);
kitchen.OrderReady += (_, o) => notifications.Send(o.CustomerId, "Your food is ready!");
kitchen.OrderReady += (_, o) => analytics.Track("order_ready", o.Id);
```

**Where you'll meet events, and their modern relatives:**

| Situation | Typical tool |
|---|---|
| UI code (WinForms, WPF, MAUI): button clicks, property changes | C# `event`s (`Click`, `INotifyPropertyChanged`) |
| Reacting to something inside one web request / one process | C# events, or in-process notifications (MediatR `INotification`) |
| Reacting across services or after a restart | Message brokers: Service Bus, Kafka (see *System Design → Messaging*) |
| Streams of values over time | `IObservable<T>` / Reactive Extensions, `IAsyncEnumerable<T>`, `Channel<T>` |

> **Watch out:** event handlers run **synchronously** on the raiser's thread, in order. A slow handler slows the publisher, and an exception in one handler stops the later ones. Async handlers (`async void` lambdas) also escape error handling; see *async and await*.

> Remember: events = built-in observer pattern for in-process notifications; use messaging for cross-service events.

## Interview answers
**Delegate vs event?**
A delegate is a type-safe reference to one or more methods that can be stored, passed and invoked. An event is a delegate wrapped with restricted access: code outside the declaring class can only subscribe with `+=` and unsubscribe with `-=`, while only the owner can raise the event or reset its subscribers. That encapsulation makes events the right tool for publisher/subscriber notifications, while plain delegates (usually `Func`/`Action`) are used for callbacks and passing behaviour.

**What is a closure and its gotcha in loops?**
A closure is a lambda or anonymous method that captures variables from its enclosing scope; the compiler moves those variables into a hidden heap object so they live as long as the lambda. Because it captures the variable rather than its value, lambdas created in a `for` loop all share the single loop variable and see its final value. The fix is to copy it into a local inside the loop body; `foreach` already creates a fresh variable per iteration.

**Func vs Action vs Predicate?**
They're built-in generic delegate types. `Action<...>` represents a method that returns `void`, `Func<..., TResult>` one that returns a value (the last type argument is the return type), and `Predicate<T>` one that takes a `T` and returns `bool`. `Func` and `Action` cover almost every signature, so custom delegate types are rarely needed today.

**How can events cause memory leaks?**
A publisher's event holds references to each subscriber's handler, and through it to the subscriber object. If a short-lived subscriber subscribes to a long-lived or static publisher and never unsubscribes, the subscriber can't be garbage-collected. The fix is to unsubscribe when done, typically in `Dispose`, or to use weak event patterns.

**What happens if one event handler throws?**
Handlers of a multicast delegate run one after another on the raising thread. If one throws, the exception propagates to the code that raised the event and the remaining handlers don't run. If every handler must run, the publisher can call each one from `GetInvocationList()` with its own try/catch.
