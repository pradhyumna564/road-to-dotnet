## Delegates and multicast delegates
A delegate is a type-safe reference to a method. Multicast delegates call several methods in order.

```csharp
delegate int Op(int a, int b);
Op add = (a, b) => a + b;
Console.WriteLine(add(2, 3));     // 5
Action log = () => Console.Write("A");
log += () => Console.Write("B");  // multicast
log();                            // AB
```

> **In real projects:** Plugin systems and callbacks: pass "what to do when finished" into a method.

## Func, Action, Predicate
```csharp
Func<int, int, int> mul = (a, b) => a * b;   // returns a value
Action<string> print = Console.WriteLine;    // returns void
Predicate<int> isEven = n => n % 2 == 0;     // returns bool
```

> **In real projects:** LINQ, retry helpers and minimal-API handlers all take Func/Action delegates.

## Lambdas and closures
A lambda can capture outer variables — that's a closure. It captures the **variable**, not its value at the time.

```csharp
var actions = new List<Action>();
for (int i = 0; i < 3; i++) { int copy = i; actions.Add(() => Console.Write(copy)); }
actions.ForEach(a => a());   // 012 (foreach loops are safe; old for-loop gotcha needs the copy)
```

> **In real projects:** `orders.Where(o => o.Total > minTotal)` captures a variable from the surrounding method.

## Events and EventHandler
```csharp
public class Cart
{
    public event EventHandler<decimal>? TotalChanged;
    public void Add(decimal amt) => TotalChanged?.Invoke(this, amt);
}
var cart = new Cart();
cart.TotalChanged += (s, amt) => Console.WriteLine($"Added {amt}");
```

> **In real projects:** UI buttons, FileSystemWatcher and domain events ("OrderPlaced") notify listeners without knowing them.

## Observer pattern with events
Events are C#'s built-in observer pattern: the publisher (Cart) doesn't know who listens; subscribers attach with `+=` and detach with `-=` (forgetting to detach can leak memory).

> **In real projects:** When an order is placed, email, stock and analytics react independently — adding one doesn't change the others.

## Interview answers
- **Delegate vs event?** An event wraps a delegate so outsiders can only subscribe/unsubscribe (`+=`/`-=`), not invoke it or overwrite it with `=`.
- **Closure gotcha?** Lambdas capture the variable, so all lambdas see its final value if it changes later. Copy it into a local inside the loop.
