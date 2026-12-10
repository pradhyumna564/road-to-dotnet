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
