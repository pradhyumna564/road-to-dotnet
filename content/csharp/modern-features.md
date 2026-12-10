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
