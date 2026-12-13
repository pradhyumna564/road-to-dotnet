## Why modern C# features matter
C# has changed a lot since version 8 (2019). Modern code uses **records** for data, **pattern matching** instead of long `if` chains, and **nullable reference types** to catch null bugs at compile time. Interviewers ask about these because they show you write current, safe C#.

> Remember: records for data, patterns for decisions, nullable annotations for safety.

## Records
**In plain words:** A **record** is a type designed to **hold data**. In one line, the compiler gives you: properties, a constructor, **value-based equality** (two records with the same data are equal), a readable `ToString()`, deconstruction and `with` copies.

> **Real life:** A printed receipt. Two receipts with the same items, amounts and date are "the same receipt" in every way that matters, even if they're separate pieces of paper. And you don't edit a receipt: a correction is a new receipt.

```csharp
// One line: positional record
public record MenuItemDto(int Id, string Name, decimal Price);

var a = new MenuItemDto(1, "Paneer Tikka", 249m);
var b = new MenuItemDto(1, "Paneer Tikka", 249m);

Console.WriteLine(a == b);        // True — compares values, not references
Console.WriteLine(a);             // MenuItemDto { Id = 1, Name = Paneer Tikka, Price = 249 }
var (id, name, price) = a;        // deconstruction
// a.Price = 199m;                // compile error: positional record properties are init-only
```

**The same thing as a class would need ~40 lines:** constructor, three properties, `Equals`, `GetHashCode`, `==`, `!=`, `ToString` and `Deconstruct`.

**Record kinds:**

| | `record` (= `record class`) | `record struct` | `readonly record struct` |
|---|---|---|---|
| Type | Reference type | Value type | Value type |
| Positional properties | `init` (immutable) | `get; set;` (**mutable**) | `init` (immutable) |
| Good for | DTOs, API models, events, messages | Small values when you want structs | Small immutable values (money, coordinates) |

```csharp
public readonly record struct Money(decimal Amount, string Currency)
{
    public Money Add(Money other) =>
        other.Currency == Currency ? this with { Amount = Amount + other.Amount }
                                   : throw new InvalidOperationException("Currency mismatch");
}

// Records can have extra members and inherit from other records
public abstract record OrderEvent(Guid OrderId, DateTime At);
public record OrderPlaced(Guid OrderId, DateTime At, decimal Total) : OrderEvent(OrderId, At);
public record OrderCancelled(Guid OrderId, DateTime At, string Reason) : OrderEvent(OrderId, At);
```

**record vs class, when to use which:**

| Use a **record** for | Use a **class** for |
|---|---|
| Data that is identified by its **values** | Things with an **identity** that persists while data changes |
| DTOs, API request/response models | Entities: `Order`, `Customer` (same order even after status changes) |
| Messages and events (`OrderPlaced`) | Services with behaviour and dependencies |
| Value objects (`Money`, `Address`) | EF Core entities (change tracking relies on reference identity) |

> **Watch out:** records' value equality compares **every** property. A record holding a `List<T>` compares the list **by reference**, so two records with lists of the same items are **not** equal.

### Run it: the complete program

`Main` compares, prints and deconstructs a record, adds two `Money` record structs, and handles a list of order events that share an abstract base record.

```csharp
using System;
using System.Collections.Generic;

public record MenuItemDto(int Id, string Name, decimal Price);

public readonly record struct Money(decimal Amount, string Currency)
{
    public Money Add(Money other) =>
        other.Currency == Currency ? this with { Amount = Amount + other.Amount }
                                   : throw new InvalidOperationException("Currency mismatch");
}

public abstract record OrderEvent(int OrderId, DateTime At);
public record OrderPlaced(int OrderId, DateTime At, decimal Total) : OrderEvent(OrderId, At);
public record OrderCancelled(int OrderId, DateTime At, string Reason) : OrderEvent(OrderId, At);

public static class Program
{
    public static void Main()
    {
        var a = new MenuItemDto(1, "Paneer Tikka", 249m);
        var b = new MenuItemDto(1, "Paneer Tikka", 249m);
        Console.WriteLine($"a == b: {a == b}");
        Console.WriteLine(a);
        var (id, name, price) = a;
        Console.WriteLine($"deconstructed: {id}, {name}, {price}");

        Console.WriteLine(new Money(249m, "INR").Add(new Money(40m, "INR")));

        var events = new List<OrderEvent>
        {
            new OrderPlaced(7, new DateTime(2026, 12, 14, 12, 0, 0), 640m),
            new OrderCancelled(7, new DateTime(2026, 12, 14, 12, 5, 0), "Changed mind"),
        };
        foreach (var e in events)
            Console.WriteLine($"{e.At:HH:mm} {e.GetType().Name} for order {e.OrderId}: " + e switch
            {
                OrderPlaced p => $"total {p.Total}",
                OrderCancelled c => $"reason: {c.Reason}",
                _ => ""
            });
    }
}
```

**Output**

```text
a == b: True
MenuItemDto { Id = 1, Name = Paneer Tikka, Price = 249 }
deconstructed: 1, Paneer Tikka, 249
Money { Amount = 289, Currency = INR }
12:00 OrderPlaced for order 7: total 640
12:05 OrderCancelled for order 7: reason: Changed mind
```

> Remember: record = data with value equality and easy immutability; class = identity and behaviour.

> **In real projects:** API DTOs (`public record CreateOrderRequest(...)`), MediatR commands and queries, domain events, messages on Service Bus, and configuration snapshots.

## init-only and required members
**In plain words:**
- **`init`** accessors let a property be set **only while the object is being created** (constructor or object initializer), then never again. Immutable objects without huge constructors.
- **`required`** (C# 11) forces callers to set a property in the object initializer; forgetting it is a **compile error**.

```csharp
public class DeliveryAddress
{
    public required string Line1 { get; init; }
    public string? Line2 { get; init; }
    public required string City { get; init; }
    public required string Pincode { get; init; }
}

var address = new DeliveryAddress
{
    Line1 = "12, MG Road",
    City = "Pune",
    Pincode = "411001"
};                                       // ✅
// address.City = "Mumbai";              // ❌ compile error: init-only
// var bad = new DeliveryAddress { Line1 = "x" };   // ❌ compile error: City and Pincode are required
```

### Run it: the complete program

`Main` creates an address with all the required members set. The commented lines are the mistakes the compiler now catches before the program runs.

```csharp
using System;

public class DeliveryAddress
{
    public required string Line1 { get; init; }
    public string? Line2 { get; init; }
    public required string City { get; init; }
    public required string Pincode { get; init; }

    public override string ToString() => $"{Line1}{(Line2 is null ? "" : ", " + Line2)}, {City} {Pincode}";
}

public static class Program
{
    public static void Main()
    {
        var address = new DeliveryAddress { Line1 = "12, MG Road", City = "Pune", Pincode = "411001" };
        var withFlat = new DeliveryAddress { Line1 = "Flat 4B", Line2 = "Sunrise Towers", City = "Mumbai", Pincode = "400050" };
        Console.WriteLine(address);
        Console.WriteLine(withFlat);
        // address.City = "Mumbai";                          // compile error: init-only
        // var bad = new DeliveryAddress { Line1 = "x" };    // compile error: City and Pincode are required
    }
}
```

**Output**

```text
12, MG Road, Pune 411001
Flat 4B, Sunrise Towers, Mumbai 400050
```

> Remember: `init` = set once at creation; `required` = must be set at creation.

## with expressions (non-destructive mutation)
**In plain words:** Since records are usually immutable, you "change" one by making a **copy with some properties different**, using `with`.

```csharp
public record Order(Guid Id, string Status, decimal Total, DateTime? DeliveredAt = null);

var placed = new Order(Guid.NewGuid(), "Placed", 520m);
var delivered = placed with { Status = "Delivered", DeliveredAt = DateTime.UtcNow };

Console.WriteLine(placed.Status);     // "Placed" — the original is untouched
Console.WriteLine(delivered.Status);  // "Delivered"
```

`with` makes a **shallow** copy: reference-type properties (like a list) are shared between the copies, not cloned. `with` also works on structs and anonymous types.

> **Real life:** photocopying a form and changing just the address on the copy. The original form stays as it was.

### Run it: the complete program

`Main` moves an order through its states with `with`. Every step is a new record, and the earlier ones stay exactly as they were, which makes order history easy to keep.

```csharp
using System;
using System.Collections.Generic;

public record Order(int Id, string Status, decimal Total, DateTime? DeliveredAt = null);

public static class Program
{
    public static void Main()
    {
        var placed = new Order(7, "Placed", 520m);
        var cooking = placed with { Status = "Preparing" };
        var delivered = cooking with { Status = "Delivered", DeliveredAt = new DateTime(2026, 12, 14, 12, 40, 0) };

        var history = new List<Order> { placed, cooking, delivered };
        foreach (var o in history) Console.WriteLine($"{o.Status,-10} delivered at: {(o.DeliveredAt is null ? "-" : o.DeliveredAt.Value.ToString("HH:mm"))}");

        Console.WriteLine($"placed is still '{placed.Status}'; copy with no changes equals the original? {placed == (placed with { })}");
    }
}
```

**Output**

```text
Placed     delivered at: -
Preparing  delivered at: -
Delivered  delivered at: 12:40
placed is still 'Placed'; copy with no changes equals the original? True
```

> Remember: `with` = copy + change a few properties; the original stays unchanged (shallow copy).

## Pattern matching and switch expressions
**In plain words:** **Pattern matching** lets you test a value's **type, shape and contents** and pull data out of it in one concise expression. **Switch expressions** return a value based on the first matching pattern. Together they replace long `if/else` and casting chains.

```csharp
// Type patterns: test the type and get a typed variable
decimal Fee(PaymentMethod method) => method switch
{
    CardPayment { IsInternational: true } => 2.5m,      // type + property pattern
    CardPayment                           => 1.5m,
    UpiPayment                            => 0m,
    CashOnDelivery                        => 20m,
    null                                  => throw new ArgumentNullException(nameof(method)),
    _                                     => throw new NotSupportedException()
};

// Relational and logical patterns (C# 9)
string DeliveryBand(double km) => km switch
{
    < 0           => throw new ArgumentOutOfRangeException(nameof(km)),
    <= 3          => "Nearby",
    > 3 and <= 8  => "Standard",
    > 8           => "Far",
    _             => "Unknown"           // NaN ends up here
};

// Property patterns: match on several properties at once
decimal DeliveryFee(Order order) => order switch
{
    { Total: >= 500m }                          => 0m,
    { Customer.IsGold: true }                   => 0m,          // extended property pattern (C# 10)
    { Distance: > 8, Time.Hour: >= 22 or < 6 }  => 80m,         // late night, far away
    _                                           => 40m
};

// Tuple patterns: decisions based on two values
string Action(OrderStatus status, bool paid) => (status, paid) switch
{
    (OrderStatus.Placed, false)    => "Await payment",
    (OrderStatus.Placed, true)     => "Send to kitchen",
    (OrderStatus.Delivered, _)     => "Ask for rating",
    _                              => "No action"
};

// List patterns (C# 11)
string Describe(int[] ratings) => ratings switch
{
    []                => "No ratings yet",
    [var only]        => $"One rating: {only}",
    [5, 5, ..]        => "Started strong!",
    [.., var last]    => $"Latest rating: {last}"
};

// 'is' patterns in if statements
if (message is OrderPlaced { Total: > 10_000m } big)
    await fraudCheck.ReviewAsync(big.OrderId);

if (input is not null and not "") Process(input);
```

**Pattern cheat sheet:**

| Pattern | Example |
|---|---|
| Constant | `case 0:`, `null`, `"UPI"` |
| Type | `CardPayment c` |
| Relational | `> 100`, `<= 3` |
| Logical | `and`, `or`, `not` |
| Property | `{ Status: "Paid", Total: > 0 }` |
| Positional / tuple | `(true, _)`, `Point(0, 0)` |
| List | `[1, 2, ..]`, `[var first, .., var last]` |
| Discard | `_` |

> **Watch out:** the compiler checks switch expressions for **exhaustiveness**: if some input isn't handled, it warns, and at run time an unmatched value throws `SwitchExpressionException`. Keep a final `_` arm, or handle every enum value.

### Run it: the complete program

`Main` feeds sample values through each kind of pattern from this section and prints which branch matched.

```csharp
using System;

public abstract record PaymentMethod;
public record CardPayment(bool IsInternational) : PaymentMethod;
public record UpiPayment : PaymentMethod;
public record CashOnDelivery : PaymentMethod;

public enum OrderStatus { Placed, Preparing, Delivered }
public record Customer(bool IsGold);
public record Order(decimal Total, Customer Customer, double Distance, DateTime Time);
public record OrderPlaced(int OrderId, decimal Total);

public static class Program
{
    static decimal Fee(PaymentMethod? method) => method switch
    {
        CardPayment { IsInternational: true } => 2.5m,
        CardPayment => 1.5m,
        UpiPayment => 0m,
        CashOnDelivery => 20m,
        null => throw new ArgumentNullException(nameof(method)),
        _ => throw new NotSupportedException()
    };

    static string DeliveryBand(double km) => km switch
    {
        < 0 => throw new ArgumentOutOfRangeException(nameof(km)),
        <= 3 => "Nearby",
        > 3 and <= 8 => "Standard",
        > 8 => "Far",
        _ => "Unknown"
    };

    static decimal DeliveryFee(Order order) => order switch
    {
        { Total: >= 500m } => 0m,
        { Customer.IsGold: true } => 0m,
        { Distance: > 8, Time.Hour: >= 22 or < 6 } => 80m,
        _ => 40m
    };

    static string NextAction(OrderStatus status, bool paid) => (status, paid) switch
    {
        (OrderStatus.Placed, false) => "Await payment",
        (OrderStatus.Placed, true) => "Send to kitchen",
        (OrderStatus.Delivered, _) => "Ask for rating",
        _ => "No action"
    };

    static string Describe(int[] ratings) => ratings switch
    {
        [] => "No ratings yet",
        [var only] => $"One rating: {only}",
        [5, 5, ..] => "Started strong!",
        [.., var last] => $"Latest rating: {last}"
    };

    public static void Main()
    {
        Console.WriteLine($"fees: intl card {Fee(new CardPayment(true))}, card {Fee(new CardPayment(false))}, UPI {Fee(new UpiPayment())}, COD {Fee(new CashOnDelivery())}");
        Console.WriteLine($"bands: 2 km {DeliveryBand(2)}, 5 km {DeliveryBand(5)}, 12 km {DeliveryBand(12)}, NaN {DeliveryBand(double.NaN)}");

        var night = new DateTime(2026, 12, 14, 23, 0, 0);
        var noon = new DateTime(2026, 12, 14, 12, 0, 0);
        Console.WriteLine($"delivery fee: big order {DeliveryFee(new Order(650m, new(false), 10, night))}, gold {DeliveryFee(new Order(200m, new(true), 10, night))}, far at night {DeliveryFee(new Order(200m, new(false), 10, night))}, normal {DeliveryFee(new Order(200m, new(false), 10, noon))}");
        Console.WriteLine($"actions: {NextAction(OrderStatus.Placed, false)} | {NextAction(OrderStatus.Placed, true)} | {NextAction(OrderStatus.Delivered, false)} | {NextAction(OrderStatus.Preparing, true)}");
        Console.WriteLine($"ratings: {Describe([])} | {Describe([4])} | {Describe([5, 5, 3])} | {Describe([3, 4, 2])}");

        object message = new OrderPlaced(42, 12_500m);
        if (message is OrderPlaced { Total: > 10_000m } big) Console.WriteLine($"order {big.OrderId} sent for fraud review");
        string? input = "";
        Console.WriteLine(input is not null and not "" ? "process input" : "skip empty input");
    }
}
```

**Output**

```text
fees: intl card 2.5, card 1.5, UPI 0, COD 20
bands: 2 km Nearby, 5 km Standard, 12 km Far, NaN Unknown
delivery fee: big order 0, gold 0, far at night 80, normal 40
actions: Await payment | Send to kitchen | Ask for rating | No action
ratings: No ratings yet | One rating: 4 | Started strong! | Latest rating: 2
order 42 sent for fraud review
skip empty input
```

> Remember: switch expressions + patterns = clear, compact decision logic; order arms from most to least specific.

## Nullable reference types
**In plain words:** `NullReferenceException` is the most common .NET crash. **Nullable reference types** (enabled with `<Nullable>enable</Nullable>`, the default in new projects) make the compiler **track which variables may be null** and **warn** you before you dereference one.

- `string` means "**never** null"; the compiler warns if you might assign null to it.
- `string?` means "**may** be null"; the compiler warns if you use it without checking.

> **Real life:** Labels on medicine bottles. "May contain nuts" warns you to check before eating. Nullable annotations are labels saying "may be empty, check first".

```csharp
public class Customer
{
    public string Name { get; set; } = "";        // must never be null → initialise it
    public string? Email { get; set; }            // optional: may be null
}

void SendReceipt(Customer c)
{
    // c.Email.Contains("@");                    // ⚠ warning CS8602: possible null dereference
    if (c.Email is null) return;                 // after this check, the compiler knows it's not null
    Console.WriteLine(c.Email.Contains('@'));    // ✅ no warning

    int len = c.Email?.Length ?? 0;              // ?. and ?? also work
}

string? FindCoupon(string code) => null;
string coupon = FindCoupon("DIWALI") ?? "NONE";  // handle the null case
string forced = FindCoupon("DIWALI")!;           // '!' = "trust me, it's not null" — use rarely
```

**Important facts:**
- It's **compile-time only**: no run-time checks are added; `string` and `string?` are the same type at run time. Values from outside (JSON, databases, reflection) can still be null, so validate inputs.
- **Warnings**, not errors, by default. Many teams set `<WarningsAsErrors>nullable</WarningsAsErrors>`.
- The `!` (null-forgiving operator) silences a warning; overusing it defeats the purpose.
- Attributes like `[NotNullWhen(true)]` teach the compiler about your own `TryGet` methods.

**Not the same as `int?`:** `int?` is a real different type (`Nullable<int>`) with `.HasValue` and `.Value`; `string?` is only an annotation.

### Run it: the complete program

`Main` sends receipts to a customer with an email and one without, then looks up a coupon that doesn't exist. Every null case is handled where the compiler pointed to it, so nothing crashes.

```csharp
using System;

public class Customer
{
    public string Name { get; set; } = "";
    public string? Email { get; set; }                   // may be null
}

public static class Program
{
    static void SendReceipt(Customer c)
    {
        // c.Email.Contains('@');                        // warning CS8602: possible null dereference
        if (c.Email is null)
        {
            Console.WriteLine($"{c.Name}: no email, receipt skipped");
            return;
        }
        Console.WriteLine($"{c.Name}: receipt to {c.Email} (valid? {c.Email.Contains('@')})");   // no warning
    }

    static string? FindCoupon(string code) => code == "WELCOME" ? "50% off" : null;

    public static void Main()
    {
        SendReceipt(new Customer { Name = "Priya", Email = "priya@example.com" });
        SendReceipt(new Customer { Name = "Rahul" });

        var rahul = new Customer { Name = "Rahul" };
        Console.WriteLine($"email length via ?. and ??: {rahul.Email?.Length ?? 0}");
        Console.WriteLine($"WELCOME -> {FindCoupon("WELCOME") ?? "NONE"}, DIWALI -> {FindCoupon("DIWALI") ?? "NONE"}");
    }
}
```

**Output**

```text
Priya: receipt to priya@example.com (valid? True)
Rahul: no email, receipt skipped
email length via ?. and ??: 0
WELCOME -> 50% off, DIWALI -> NONE
```

> Remember: enable nullable; `T?` means "may be null, check it"; `T` means "never null"; avoid sprinkling `!`.

> **In real projects:** New .NET projects enable it by default. EF Core uses it to decide whether columns are `NULL` or `NOT NULL`, and ASP.NET Core model binding treats non-nullable properties as required.

## Tuples and deconstruction
**In plain words:** A **tuple** groups a few values together without declaring a type: handy for returning **more than one value** from a method. **Deconstruction** unpacks them into separate variables.

```csharp
// Return two values with named elements
(decimal Subtotal, decimal Tax) CalculateBill(IEnumerable<OrderLine> lines)
{
    var subtotal = lines.Sum(l => l.Price * l.Qty);
    return (subtotal, subtotal * 0.05m);
}

var bill = CalculateBill(order.Lines);
Console.WriteLine($"{bill.Subtotal} + {bill.Tax}");

var (subtotal, tax) = CalculateBill(order.Lines);       // deconstruct into variables
var (_, onlyTax) = CalculateBill(order.Lines);          // discard what you don't need

(a, b) = (b, a);                                        // swap two variables in one line

// Tuples work as dictionary keys and in LINQ
var stock = new Dictionary<(int RestaurantId, int ItemId), int>();
stock[(1, 42)] = 10;

// Any type can support deconstruction by adding a Deconstruct method (records get one free)
public class Point(double x, double y)
{
    public void Deconstruct(out double x2, out double y2) => (x2, y2) = (x, y);
}
```

**Tuples vs records:** tuples (`ValueTuple`) are great for **private, short-lived** groupings like a method's internal return. For anything **public** or passed around widely, a named `record` is clearer and self-documenting.

### Run it: the complete program

`Main` gets two values back from one method, deconstructs and discards, swaps two variables, uses a tuple as a dictionary key, and deconstructs a class that has its own `Deconstruct`.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);

public class Point(double x, double y)
{
    public void Deconstruct(out double x2, out double y2) => (x2, y2) = (x, y);
}

public static class Program
{
    static (decimal Subtotal, decimal Tax) CalculateBill(IEnumerable<OrderLine> lines)
    {
        var subtotal = lines.Sum(l => l.Price * l.Qty);
        return (subtotal, subtotal * 0.05m);
    }

    public static void Main()
    {
        var lines = new List<OrderLine> { new("Biryani", 249m, 2), new("Naan", 40m, 2) };

        var bill = CalculateBill(lines);
        Console.WriteLine($"named elements: {bill.Subtotal} + {bill.Tax:0.00}");
        var (subtotal, tax) = CalculateBill(lines);
        var (_, onlyTax) = CalculateBill(lines);
        Console.WriteLine($"deconstructed: subtotal {subtotal}, tax {tax:0.00}; discarded subtotal, kept {onlyTax:0.00}");

        int a = 1, b = 2;
        (a, b) = (b, a);
        Console.WriteLine($"swapped: a = {a}, b = {b}");

        var stock = new Dictionary<(int RestaurantId, int ItemId), int> { [(1, 42)] = 10 };
        stock[(1, 42)] -= 3;
        Console.WriteLine($"stock[(1, 42)] = {stock[(1, 42)]}, tuples equal by value? {(1, 42) == (1, 42)}");

        var (x, y) = new Point(18.52, 73.85);
        Console.WriteLine($"Point deconstructed: x = {x}, y = {y}");
    }
}
```

**Output**

```text
named elements: 578 + 28.90
deconstructed: subtotal 578, tax 28.90; discarded subtotal, kept 28.90
swapped: a = 2, b = 1
stock[(1, 42)] = 7, tuples equal by value? True
Point deconstructed: x = 18.52, y = 73.85
```

> Remember: tuples for quick multi-value returns; records for anything public or long-lived.

## Interview answers
**record vs class?**
Both are reference types (unless `record struct`), but records are built for data: the compiler generates value-based equality, `GetHashCode`, `ToString`, deconstruction and `with` support, and positional properties are init-only by default. Two records with the same values are equal, whereas two class instances are equal only if they're the same object. I use records for DTOs, messages, events and value objects, and classes for entities with identity and mutable state, such as EF Core entities, and for services.

**What does a nullable reference type warning protect you from?**
`NullReferenceException`s. With nullable reference types enabled, the compiler tracks whether each reference may be null based on annotations (`string` vs `string?`) and flow analysis, and warns when you might dereference a possibly-null value or assign null to a non-nullable one. It's compile-time only, so external data must still be validated, and the `!` operator should be rare.

**What are switch expressions and pattern matching good for?**
They express multi-way decisions concisely and safely: matching on types, property values, ranges, tuples or list shapes, and returning a value, instead of chains of `if`, casts and temporary variables. The compiler checks exhaustiveness and warns about unhandled cases. They're ideal for mapping states to actions, calculating fees or prices by rules, and handling different message or event types.

**What does the with expression do?**
It creates a shallow copy of a record (or struct, or anonymous type) with some properties changed, leaving the original untouched. It's how you "modify" immutable data. Reference-type properties are shared between the original and the copy rather than cloned.

**init vs required?**
`init` restricts when a property can be set: only during object creation, in a constructor or object initializer, making it immutable afterwards. `required` forces callers to set the property in the object initializer, with a compile error if they don't. They're often combined (`required string Name { get; init; }`) for immutable objects whose essential properties must be provided.
