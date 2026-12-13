## What OOP is for
**In plain words:** **Object-oriented programming** organises code around **objects**: bundles of **data** (fields/properties) and the **behaviour** that works on that data (methods). A **class** is the blueprint; an **object** is one thing built from it.

> **Real life:** A **class** is the architect's plan for a flat; **objects** are the actual flats built from it. Every flat has the same layout (rooms = properties, switches = methods), but each has its own furniture and its own residents (its own data).

**The four pillars, in one line each:**

| Pillar | Plain meaning | QuickBite example |
|---|---|---|
| **Encapsulation** | Hide the inner details; expose a safe, simple interface | `Order.AddItem()` checks rules; nobody edits the items list directly |
| **Abstraction** | Show *what* something does, hide *how* | `IPaymentGateway.ChargeAsync()`; callers don't care if it's Razorpay or Stripe |
| **Inheritance** | A new class reuses and extends an existing one | `GoldCustomer : Customer` |
| **Polymorphism** | One call, different behaviour depending on the actual object | `discount.Apply(order)` works for any discount type |

> Remember: OOP = data + behaviour together, with the four pillars to keep it safe, simple and extensible.

## Classes, objects and constructors
```csharp
public class Restaurant
{
    // fields: the object's data (usually private)
    private readonly List<MenuItem> _menu = new();

    // properties: controlled access to data
    public int Id { get; }
    public string Name { get; private set; }
    public bool IsOpen { get; private set; }

    // constructor: runs when the object is created; makes sure it starts in a valid state
    public Restaurant(int id, string name)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Name is required.", nameof(name));
        Id = id;
        Name = name;
    }

    // constructor chaining: reuse another constructor with 'this(...)'
    public Restaurant(string name) : this(0, name) { }

    // methods: behaviour
    public void Open() => IsOpen = true;
    public void AddToMenu(MenuItem item) => _menu.Add(item);
}

var spiceGarden = new Restaurant(1, "Spice Garden");     // an object (instance)
var dosaPlaza   = new Restaurant(2, "Dosa Plaza");       // another object, its own data
spiceGarden.Open();
```

**Ways to create objects:**

```csharp
var item = new MenuItem("Paneer Tikka", 249m);                 // constructor
var item2 = new MenuItem { Name = "Naan", Price = 40m };       // object initializer (needs settable/init properties)
MenuItem item3 = new("Lassi", 60m);                            // target-typed new (C# 9)

public class MenuService(IMenuRepository repo)                 // primary constructor (C# 12): parameters usable in the class body
{
    public Task<Menu> GetAsync(int id) => repo.LoadAsync(id);
}
```

**The constructor's job is to guarantee a valid object.** If an `Order` must always have a customer, require it in the constructor; then no code can ever create an order without one.

### Run it: the complete program

`Main` creates three restaurant objects with three different constructors (normal, chained and target-typed `new`), uses them, and shows the constructor rejecting an invalid name.

```csharp
using System;
using System.Collections.Generic;

public class MenuItem
{
    public string Name { get; init; } = "";
    public decimal Price { get; init; }

    public MenuItem() { }
    public MenuItem(string name, decimal price) { Name = name; Price = price; }
}

public class Restaurant
{
    private readonly List<MenuItem> _menu = new();        // field: private data

    public int Id { get; }
    public string Name { get; private set; }
    public bool IsOpen { get; private set; }
    public int MenuCount => _menu.Count;

    public Restaurant(int id, string name)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Name is required.", nameof(name));
        Id = id;
        Name = name;
        Console.WriteLine($"  constructor ran for #{id} {name}");
    }

    public Restaurant(string name) : this(0, name) { }      // chains to the constructor above

    public void Open() => IsOpen = true;
    public void AddToMenu(MenuItem item) => _menu.Add(item);
}

public static class Program
{
    public static void Main()
    {
        var spiceGarden = new Restaurant(1, "Spice Garden");               // object 1
        var dosaPlaza = new Restaurant(2, "Dosa Plaza");                   // object 2: its own data
        var popUp = new Restaurant("Pop-up Stall");                        // chained constructor -> Id 0

        spiceGarden.Open();
        spiceGarden.AddToMenu(new MenuItem("Paneer Tikka", 249m));         // constructor
        spiceGarden.AddToMenu(new MenuItem { Name = "Naan", Price = 40m }); // object initializer
        MenuItem lassi = new("Lassi", 60m);                                // target-typed new
        dosaPlaza.AddToMenu(lassi);

        Console.WriteLine($"{spiceGarden.Name}: open={spiceGarden.IsOpen}, items={spiceGarden.MenuCount}");
        Console.WriteLine($"{dosaPlaza.Name}: open={dosaPlaza.IsOpen}, items={dosaPlaza.MenuCount}");
        Console.WriteLine($"{popUp.Name}: id={popUp.Id}");
        try
        {
            new Restaurant(3, " ");
        }
        catch (ArgumentException e)
        {
            Console.WriteLine($"Rejected: {e.Message}");
        }
    }
}
```

**Output**

```text
  constructor ran for #1 Spice Garden
  constructor ran for #2 Dosa Plaza
  constructor ran for #0 Pop-up Stall
Spice Garden: open=True, items=2
Dosa Plaza: open=False, items=1
Pop-up Stall: id=0
Rejected: Name is required. (Parameter 'name')
```

> Remember: class = blueprint, object = instance. Constructors make objects valid from birth.

## Access modifiers (encapsulation in practice)
**In plain words:** Access modifiers decide **who can see** a class or member.

| Modifier | Visible to | Typical use |
|---|---|---|
| `public` | Everyone | The class's intended API |
| `private` | Only this class (**default for members**) | Fields, helpers |
| `protected` | This class and classes that inherit from it | Hooks for subclasses |
| `internal` | Code in the same project/assembly (**default for classes**) | Implementation classes not meant for other projects |
| `protected internal` | Same assembly **or** subclasses | Rare |
| `private protected` | Subclasses **in the same assembly** | Rare |
| `file` (C# 11) | Only this source file | Helper types for generators |

> **Real life:** A restaurant: the **menu** is public; the **kitchen** is private (only staff); the **recipe book** is protected (the family who inherit the restaurant get it); the **staff room** is internal (anyone who works in this building).

**Encapsulation example: protect the rules.**

```csharp
// ❌ No encapsulation: anyone can break the rules
public class Order
{
    public List<OrderLine> Lines = new();
    public decimal Total;          // someone can set Total = 0 and get free food
}

// ✅ Encapsulated: the object protects its own rules
public class Order
{
    private readonly List<OrderLine> _lines = new();
    public IReadOnlyList<OrderLine> Lines => _lines;           // read-only view
    public decimal Total => _lines.Sum(l => l.Price * l.Qty);  // always calculated, never set
    public OrderStatus Status { get; private set; } = OrderStatus.Draft;

    public void AddItem(MenuItem item, int qty)
    {
        if (Status != OrderStatus.Draft) throw new InvalidOperationException("Order already placed.");
        if (qty is < 1 or > 20) throw new ArgumentOutOfRangeException(nameof(qty));
        _lines.Add(new OrderLine(item.Name, item.Price, qty));
    }

    public void Place()
    {
        if (_lines.Count == 0) throw new InvalidOperationException("Cart is empty.");
        Status = OrderStatus.Placed;
    }
}
```

### Run it: the complete program

`Main` plays a customer using the cart in every wrong way. The encapsulated `Order` refuses each invalid action, and the lines that would break its rules directly (`order.Total = 0`) don't even compile.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public enum OrderStatus { Draft, Placed }
public record MenuItem(string Name, decimal Price);
public record OrderLine(string Name, decimal Price, int Qty);

public class Order
{
    private readonly List<OrderLine> _lines = new();
    public IReadOnlyList<OrderLine> Lines => _lines;                 // read-only view
    public decimal Total => _lines.Sum(l => l.Price * l.Qty);        // always calculated, never set
    public OrderStatus Status { get; private set; } = OrderStatus.Draft;

    public void AddItem(MenuItem item, int qty)
    {
        if (Status != OrderStatus.Draft) throw new InvalidOperationException("Order already placed.");
        if (qty is < 1 or > 20) throw new ArgumentOutOfRangeException(nameof(qty), "Quantity must be 1-20.");
        _lines.Add(new OrderLine(item.Name, item.Price, qty));
    }

    public void Place()
    {
        if (_lines.Count == 0) throw new InvalidOperationException("Cart is empty.");
        Status = OrderStatus.Placed;
    }
}

public static class Program
{
    static void Try(string action, Action a)
    {
        try
        {
            a();
            Console.WriteLine($"{action}: ok");
        }
        catch (Exception e)
        {
            Console.WriteLine($"{action}: {e.GetType().Name} - {e.Message.Split(" (")[0]}");
        }
    }

    public static void Main()
    {
        var order = new Order();
        var biryani = new MenuItem("Biryani", 280m);

        Try("Place empty order", () => order.Place());
        Try("Add 2 biryani", () => order.AddItem(biryani, 2));
        Try("Add 50 biryani", () => order.AddItem(biryani, 50));
        Try("Place order", () => order.Place());
        Try("Add after placing", () => order.AddItem(biryani, 1));
        // order.Total = 0;                    // compile error: Total has no setter
        // order.Status = OrderStatus.Draft;   // compile error: the setter is private
        Console.WriteLine($"Status {order.Status}, lines {order.Lines.Count}, total {order.Total:0.00}");
    }
}
```

**Output**

```text
Place empty order: InvalidOperationException - Cart is empty.
Add 2 biryani: ok
Add 50 biryani: ArgumentOutOfRangeException - Quantity must be 1-20.
Place order: ok
Add after placing: InvalidOperationException - Order already placed.
Status Placed, lines 1, total 560.00
```

> Remember: keep fields private, expose only what callers need, and let methods enforce the rules.

## Properties
**In plain words:** A **property** looks like a field from outside (`order.Total`) but is really a pair of methods (`get`/`set`), so you can add validation, calculation or restrictions without changing how callers use it.

```csharp
public class MenuItem
{
    // auto-property: the compiler creates the hidden field
    public string Name { get; set; } = "";

    // read-only from outside, settable inside the class
    public decimal Price { get; private set; }

    // init-only: settable only during object creation
    public int RestaurantId { get; init; }

    // required (C# 11): must be set in the object initializer
    public required string Category { get; init; }

    // computed property: no storage
    public bool IsExpensive => Price > 500m;

    // full property with validation
    private int _spiceLevel;
    public int SpiceLevel
    {
        get => _spiceLevel;
        set => _spiceLevel = value is >= 0 and <= 5 ? value : throw new ArgumentOutOfRangeException(nameof(value));
    }

    public void ChangePrice(decimal newPrice) => Price = newPrice > 0 ? newPrice : throw new ArgumentException("Price must be positive.");
}
```

### Run it: the complete program

`Main` creates a menu item using each kind of property: settable, private set, `init`, `required`, computed and validated. The commented lines are the ones the compiler refuses.

```csharp
using System;

public class MenuItem
{
    public string Name { get; set; } = "";                   // auto-property
    public decimal Price { get; private set; }               // read-only from outside
    public int RestaurantId { get; init; }                   // settable only while creating
    public required string Category { get; init; }           // must be set when creating (C# 11)
    public bool IsExpensive => Price > 500m;                 // computed every time it's read

    private int _spiceLevel;
    public int SpiceLevel                                    // full property with validation
    {
        get => _spiceLevel;
        set => _spiceLevel = value is >= 0 and <= 5
            ? value
            : throw new ArgumentOutOfRangeException(nameof(value), "Spice level is 0-5.");
    }

    public void ChangePrice(decimal newPrice) =>
        Price = newPrice > 0 ? newPrice : throw new ArgumentException("Price must be positive.");
}

public static class Program
{
    public static void Main()
    {
        var item = new MenuItem { Name = "Chicken 65", RestaurantId = 7, Category = "Starters" };
        item.ChangePrice(320m);
        item.SpiceLevel = 4;
        Console.WriteLine($"{item.Name} | {item.Category} | restaurant {item.RestaurantId} | {item.Price:0.00} | expensive? {item.IsExpensive} | spice {item.SpiceLevel}");

        item.ChangePrice(650m);
        Console.WriteLine($"after price change: {item.Price:0.00}, expensive? {item.IsExpensive}");

        try
        {
            item.SpiceLevel = 9;
        }
        catch (ArgumentOutOfRangeException e)
        {
            Console.WriteLine($"SpiceLevel = 9 rejected: {e.Message.Split(" (")[0]}");
        }

        // item.Price = 1;                  // compile error: the setter is private
        // item.RestaurantId = 8;           // compile error: init-only
        // new MenuItem { Name = "X" };     // compile error: required member 'Category' must be set
    }
}
```

**Output**

```text
Chicken 65 | Starters | restaurant 7 | 320.00 | expensive? False | spice 4
after price change: 650.00, expensive? True
SpiceLevel = 9 rejected: Spice level is 0-5.
```

> Remember: public data as properties, never public fields; `private set` or `init` when callers shouldn't change it.

## Inheritance: virtual, override and sealed
**In plain words:** **Inheritance** lets a class (**derived/child**) reuse and extend another (**base/parent**). The child gets the parent's members and can add or change behaviour. C# allows **one** base class (but many interfaces).

> **Real life:** A "Gold member" is still a customer: same name, address and orders, plus extras such as free delivery. You don't re-describe a customer from scratch; you say "a Gold member is a customer, plus…".

```csharp
public class Customer
{
    public string Name { get; }
    public Customer(string name) => Name = name;

    // virtual: children MAY replace this behaviour
    public virtual decimal DeliveryFee(decimal orderTotal) => orderTotal >= 500m ? 0m : 40m;

    public override string ToString() => Name;      // every class inherits from object, and can override ToString
}

public class GoldCustomer : Customer
{
    public GoldCustomer(string name) : base(name) { }          // call the parent's constructor

    // override: replace the parent's behaviour
    public override decimal DeliveryFee(decimal orderTotal) => 0m;
}

public sealed class StaffCustomer : Customer                  // sealed: nobody can inherit from this
{
    public StaffCustomer(string name) : base(name) { }
    public override decimal DeliveryFee(decimal orderTotal) => base.DeliveryFee(orderTotal) / 2;   // reuse parent's logic
}
```

**Polymorphism in action:** the variable's type is `Customer`, but the **actual object** decides which method runs (at run time).

```csharp
List<Customer> customers = [new Customer("Priya"), new GoldCustomer("Rahul"), new StaffCustomer("Anita")];
foreach (var c in customers)
    Console.WriteLine($"{c}: ₹{c.DeliveryFee(300m)}");
// Priya: ₹40   Rahul: ₹0   Anita: ₹20
```

**Keywords summary:**

| Keyword | Meaning |
|---|---|
| `virtual` | "Children may override this" |
| `override` | "I'm replacing the parent's virtual/abstract member" |
| `base` | Call the parent's constructor or member |
| `sealed` | On a class: can't be inherited. On an override: can't be overridden further |
| `abstract` | No implementation here; children **must** provide it |

> **Watch out:** inheritance is the **tightest** coupling there is. Use it only for real "is-a" relationships. For "has-a" or "uses-a", prefer **composition** (an object holding other objects) and interfaces. "Favour composition over inheritance" is classic advice.

> **Watch out:** don't call virtual methods from a constructor. The child's override runs **before the child's constructor has finished**, so its fields may still be unset.

### Run it: the complete program

`CheckoutPage` only knows about `Customer`. `Main` hands it three different kinds of customer, and each object's own `DeliveryFee` runs, including `StaffCustomer` reusing the parent's rule through `base`.

```csharp
using System;
using System.Collections.Generic;

public class Customer
{
    public string Name { get; }
    public Customer(string name) => Name = name;

    public virtual decimal DeliveryFee(decimal orderTotal) => orderTotal >= 500m ? 0m : 40m;   // children MAY replace
    public override string ToString() => Name;
}

public class GoldCustomer : Customer
{
    public GoldCustomer(string name) : base(name) { }
    public override decimal DeliveryFee(decimal orderTotal) => 0m;
}

public sealed class StaffCustomer : Customer                   // nobody can inherit from this
{
    public StaffCustomer(string name) : base(name) { }
    public override decimal DeliveryFee(decimal orderTotal) => base.DeliveryFee(orderTotal) / 2;   // reuse the parent's rule
}

public class CheckoutPage                                     // knows only about Customer
{
    public void ShowFee(Customer c, decimal total) =>
        Console.WriteLine($"{c,-6} ({c.GetType().Name,-13}) order {total:0.00} -> delivery {c.DeliveryFee(total):0.00}");
}

public static class Program
{
    public static void Main()
    {
        List<Customer> customers = [new Customer("Priya"), new GoldCustomer("Rahul"), new StaffCustomer("Anita")];
        var page = new CheckoutPage();
        foreach (var total in new[] { 300m, 650m })
            foreach (var c in customers)
                page.ShowFee(c, total);                        // the OBJECT's own DeliveryFee runs
    }
}
```

**Output**

```text
Priya  (Customer     ) order 300.00 -> delivery 40.00
Rahul  (GoldCustomer ) order 300.00 -> delivery 0.00
Anita  (StaffCustomer) order 300.00 -> delivery 20.00
Priya  (Customer     ) order 650.00 -> delivery 0.00
Rahul  (GoldCustomer ) order 650.00 -> delivery 0.00
Anita  (StaffCustomer) order 650.00 -> delivery 0.00
```

> Remember: `virtual` + `override` = run-time polymorphism; one base class only; prefer composition when it isn't truly "is-a".

## Overloading vs overriding
| | Overloading | Overriding |
|---|---|---|
| What | Same name, **different parameters**, in the same class (or hierarchy) | Same signature, **replaces** a parent's virtual method |
| Decided | At **compile** time | At **run** time (by the actual object) |
| Needs inheritance | No | Yes |
| Keywords | None | `virtual` / `abstract` + `override` |
| Kind of polymorphism | Static (compile-time) | Dynamic (run-time) |

```csharp
// Overloading
public decimal Price(MenuItem item) => item.Price;
public decimal Price(MenuItem item, int qty) => item.Price * qty;

// Overriding
public override decimal DeliveryFee(decimal total) => 0m;
```

## Abstract classes vs interfaces
**In plain words:**
- An **interface** is a **contract**: "anything that implements me promises to have these members". It says **what**, not how. A class can implement **many** interfaces.
- An **abstract class** is a **partly-built base class**: it can contain real code, fields and constructors, plus abstract members children must fill in. A class can inherit from **only one**.

> **Real life:** An **interface** is a job description: "must be able to drive and read maps". Anyone who can do that qualifies, whoever they are. An **abstract class** is a franchise kit: the kitchen layout, the recipes and the uniform are provided, and you just add a few local items.

```csharp
// Interface: a capability many unrelated classes can have
public interface IPaymentGateway
{
    Task<PaymentResult> ChargeAsync(decimal amount, string customerId);
}

public class RazorpayGateway : IPaymentGateway { public Task<PaymentResult> ChargeAsync(decimal a, string c) => /* ... */ default!; }
public class StripeGateway   : IPaymentGateway { public Task<PaymentResult> ChargeAsync(decimal a, string c) => /* ... */ default!; }

// Abstract class: shared code + a fill-in-the-blank step
public abstract class Notification
{
    public string UserId { get; }
    protected Notification(string userId) => UserId = userId;

    public async Task SendAsync()                       // shared flow for every notification type
    {
        if (await IsOptedOutAsync()) return;
        await DeliverAsync(BuildMessage());
    }

    protected abstract string BuildMessage();           // each child MUST implement
    protected virtual Task<bool> IsOptedOutAsync() => Task.FromResult(false);   // children MAY override
    private Task DeliverAsync(string message) => Task.CompletedTask;
}

public class OrderShippedNotification(string userId, string orderId) : Notification(userId)
{
    protected override string BuildMessage() => $"Order {orderId} is on its way!";
}
```

| | Interface | Abstract class |
|---|---|---|
| How many per class | Many | One |
| Fields / state | No instance fields | Yes |
| Constructors | No | Yes |
| Implementation | Mostly none (default methods are possible since C# 8, used sparingly) | Yes, freely |
| Access modifiers on members | Public by default | Any |
| Relationship | "Can do" (capability) | "Is a" (family of related classes) |
| Best for | Dependency injection, testing, plug-in points | Sharing code across closely related classes |

**Rule of thumb:** start with an **interface** (great for DI and mocking in tests). Add an abstract base class only when several implementations genuinely share code.

### Run it: the complete program

`Main` uses both tools side by side: two unrelated payment gateways through one interface, and three notifications that share the abstract class's `SendAsync` flow while filling in their own message and opt-out rule.

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public record PaymentResult(bool Success, string Reference);

public interface IPaymentGateway                                  // a capability
{
    Task<PaymentResult> ChargeAsync(decimal amount, string customerId);
}

public class RazorpayGateway : IPaymentGateway
{
    public Task<PaymentResult> ChargeAsync(decimal a, string c) => Task.FromResult(new PaymentResult(true, $"rzp_{c}_{a:0}"));
}

public class StripeGateway : IPaymentGateway
{
    public Task<PaymentResult> ChargeAsync(decimal a, string c) => Task.FromResult(new PaymentResult(true, $"pi_{c}_{a:0}"));
}

public abstract class Notification                                // shared flow + fill-in-the-blank steps
{
    public string UserId { get; }
    protected Notification(string userId) => UserId = userId;

    public async Task SendAsync()
    {
        if (await IsOptedOutAsync())
        {
            Console.WriteLine($"  {GetType().Name}: {UserId} opted out, skipped");
            return;
        }
        await DeliverAsync(BuildMessage());
    }

    protected abstract string BuildMessage();                     // children MUST implement
    protected virtual Task<bool> IsOptedOutAsync() => Task.FromResult(false);   // children MAY override

    private Task DeliverAsync(string message)
    {
        Console.WriteLine($"  to {UserId}: {message}");
        return Task.CompletedTask;
    }
}

public class OrderShippedNotification(string userId, string orderId) : Notification(userId)
{
    protected override string BuildMessage() => $"Order {orderId} is on its way!";
}

public class PromoNotification(string userId, bool optedOut) : Notification(userId)
{
    protected override string BuildMessage() => "50% off biryani tonight!";
    protected override Task<bool> IsOptedOutAsync() => Task.FromResult(optedOut);
}

public static class Program
{
    public static async Task Main()
    {
        Console.WriteLine("Interface: same call, different gateways");
        foreach (IPaymentGateway g in new IPaymentGateway[] { new RazorpayGateway(), new StripeGateway() })
        {
            var r = await g.ChargeAsync(450m, "C42");
            Console.WriteLine($"  {g.GetType().Name}: success={r.Success}, ref={r.Reference}");
        }

        Console.WriteLine("Abstract class: shared SendAsync flow");
        var notifications = new List<Notification>
        {
            new OrderShippedNotification("U1", "A-1001"),
            new PromoNotification("U2", optedOut: false),
            new PromoNotification("U3", optedOut: true),
        };
        foreach (var n in notifications) await n.SendAsync();
        // new Notification("U4");     // compile error: cannot create an instance of an abstract type
    }
}
```

**Output**

```text
Interface: same call, different gateways
  RazorpayGateway: success=True, ref=rzp_C42_450
  StripeGateway: success=True, ref=pi_C42_450
Abstract class: shared SendAsync flow
  to U1: Order A-1001 is on its way!
  to U2: 50% off biryani tonight!
  PromoNotification: U3 opted out, skipped
```

> Remember: interface = contract (many allowed); abstract class = shared base with some code (only one).

> **In real projects:** ASP.NET Core is full of interfaces (`ILogger<T>`, `IConfiguration`, `IHostedService`) registered in DI; abstract classes appear as framework bases (`ControllerBase`, `BackgroundService`, `DbContext`).

## Static members and static classes
**In plain words:** **Static** members belong to the **class itself**, not to any one object. There's one copy shared by everyone. A **static class** can't be instantiated and contains only static members.

```csharp
public class Order
{
    private static int _createdCount;                 // shared by all orders
    public static int CreatedCount => _createdCount;

    public Order() => Interlocked.Increment(ref _createdCount);

    public static Order CreateDraft() => new();       // static factory method
}

public static class PriceFormatter                    // utility class: no state, just functions
{
    public static string Rupees(decimal amount) => $"₹{amount:N2}";
}

Console.WriteLine(PriceFormatter.Rupees(1249.5m));    // called on the class, not an object
```

**Use static for:** pure helper functions (`Math.Max`), extension methods (must be in a static class), constants and factory methods.

> **Watch out:** static **mutable** state (a static list, a static "current user") is shared by every request and thread in a web app. It causes race conditions and makes code hard to test. Prefer services registered in DI (as singletons if needed).

### Run it: the complete program

`Main` creates orders normally, through a static factory, and then 1,000 at once on many threads. The static counter is shared by all of them, and `Interlocked.Increment` keeps it exact.

```csharp
using System;
using System.Threading;
using System.Threading.Tasks;

public class Order
{
    private static int _createdCount;                         // one copy, shared by every Order
    public static int CreatedCount => _createdCount;
    public int Number { get; }

    public Order() => Number = Interlocked.Increment(ref _createdCount);   // thread-safe ++
    public static Order CreateDraft() => new();               // static factory method
}

public static class PriceFormatter                             // static class: no objects, just functions
{
    public static string Rupees(decimal amount) => $"Rs. {amount:N2}";
}

public static class Program
{
    public static void Main()
    {
        var a = new Order();
        var b = Order.CreateDraft();
        Console.WriteLine($"a is order #{a.Number}, b is order #{b.Number}, Order.CreatedCount = {Order.CreatedCount}");

        Parallel.For(0, 1000, _ => new Order());               // 1000 orders created on many threads at once
        Console.WriteLine($"after 1000 parallel creations: {Order.CreatedCount}");

        Console.WriteLine(PriceFormatter.Rupees(1249.5m));     // called on the class
        // new PriceFormatter();                               // compile error: static classes can't be instantiated
    }
}
```

**Output**

```text
a is order #1, b is order #2, Order.CreatedCount = 2
after 1000 parallel creations: 1002
Rs. 1,249.50
```

> Remember: static = one per class, shared by all; great for stateless helpers, risky for changing data.

## Method hiding with new
**In plain words:** If a child declares a member with the same name as a **non-virtual** parent member, it **hides** it. Use the `new` keyword to say "yes, I mean to hide it". Unlike overriding, the version that runs depends on the **variable's type**, not the object.

```csharp
public class Parent { public string Describe() => "Parent"; }
public class Child : Parent { public new string Describe() => "Child"; }

Child c = new Child();
Parent p = c;                    // same object, different variable type
Console.WriteLine(c.Describe()); // "Child"
Console.WriteLine(p.Describe()); // "Parent"  ← hiding: chosen by the variable's type

// With virtual/override, both would print "Child".
```

Hiding is rarely what you want; it mostly appears when a base class you don't control adds a member with the same name as yours. Prefer `virtual`/`override`.

### Run it: the complete program

The same object is called through a `Child` variable and a `Parent` variable. The hidden method (`new`) follows the variable's type; the overridden one (`override`) follows the object.

```csharp
using System;

public class Parent
{
    public string Describe() => "Parent.Describe";
    public virtual string Kind() => "Parent.Kind";
}

public class Child : Parent
{
    public new string Describe() => "Child.Describe";          // hides: chosen by the VARIABLE's type
    public override string Kind() => "Child.Kind";             // overrides: chosen by the OBJECT's type
}

public static class Program
{
    public static void Main()
    {
        Child c = new Child();
        Parent p = c;                                          // same object, parent-typed variable
        Console.WriteLine($"c.Describe() = {c.Describe()},  p.Describe() = {p.Describe()}");
        Console.WriteLine($"c.Kind()     = {c.Kind()},      p.Kind()     = {p.Kind()}");
    }
}
```

**Output**

```text
c.Describe() = Child.Describe,  p.Describe() = Parent.Describe
c.Kind()     = Child.Kind,      p.Kind()     = Child.Kind
```

> Remember: `override` follows the **object**; `new` (hiding) follows the **variable type**.

## Interview answers
**Abstract class vs interface?**
An interface is a contract of members a class promises to provide, with no instance state, and a class can implement many interfaces; it models a capability and is ideal for dependency injection and mocking. An abstract class is a base class that can hold fields, constructors and implemented methods alongside abstract ones, but a class can inherit only one; it suits closely related types that share code. I default to interfaces and add an abstract base when implementations share real logic.

**Overloading vs overriding?**
Overloading means several methods with the same name but different parameter lists, resolved by the compiler at compile time. Overriding means a derived class replaces a `virtual` or `abstract` method of its base with the same signature using `override`, and which version runs is decided at run time by the actual object type. Overloading is compile-time polymorphism; overriding is run-time polymorphism.

**Can you call a virtual method from a constructor?**
You can, but it's risky. Base constructors run before derived constructors, yet a virtual call dispatches to the most-derived override, so the override runs on an object whose own constructor hasn't executed and whose fields may still be default or null. Analysers warn about it; it's better to avoid virtual calls in constructors.

**Explain the four pillars of OOP.**
Encapsulation bundles data with the methods that use it and hides internals behind a controlled interface, so objects protect their own rules. Abstraction exposes what an object does while hiding how, usually through interfaces. Inheritance lets a class reuse and extend a base class. Polymorphism lets code call the same member on different types and get type-specific behaviour, through overriding or interfaces.

**Composition vs inheritance?**
Inheritance models "is-a" and couples the child tightly to the parent's implementation, so changes to the base can break children, and C# allows only one base class. Composition models "has-a": an object holds other objects, often behind interfaces, and delegates work to them, which is more flexible, testable and swappable at run time. Prefer composition unless there's a genuine is-a relationship with shared behaviour.

**What does sealed do?**
On a class it prevents further inheritance, which documents intent and lets the JIT devirtualise calls; on an overriding member it stops further overriding in deeper subclasses. Sealing classes not designed for inheritance is a good default; `string` is sealed, for example.
