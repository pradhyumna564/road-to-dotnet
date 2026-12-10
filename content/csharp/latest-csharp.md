## How C# versions work
**In plain words:** A new C# version ships **every November** together with a new .NET version. Each one adds features that remove boilerplate or make code safer. You get a C# version by targeting the matching .NET (e.g. `net10.0` → C# 14).

| C# | .NET | Year | Headline features |
|---|---|---|---|
| 11 | .NET 7 | 2022 | Raw string literals, `required` members, list patterns, generic math, `file` types |
| 12 | .NET 8 (LTS) | 2023 | **Primary constructors**, **collection expressions**, alias any type, default lambda parameters |
| 13 | .NET 9 | 2024 | **`params` collections**, new `Lock` type, `\e` escape, partial properties |
| 14 | .NET 10 (LTS) | 2025 | **Extension members**, **`field` keyword**, null-conditional assignment, implicit span conversions |

**LTS** (long-term support, 3 years) versions are the even-numbered .NET releases; many companies upgrade only between LTS versions. Interviewers like asking "**which recent features do you use?**", so know a few well.

> Remember: one C# version per year with each .NET; .NET 8 and .NET 10 are LTS.

## Primary constructors (C# 12)
**In plain words:** Put constructor parameters **right after the class name**, and use them anywhere in the class body. This removes the classic "declare a field, assign it in the constructor" boilerplate, especially for dependency injection.

```csharp
// Before
public class OrderService
{
    private readonly IOrderRepository _orders;
    private readonly ILogger<OrderService> _logger;

    public OrderService(IOrderRepository orders, ILogger<OrderService> logger)
    {
        _orders = orders;
        _logger = logger;
    }

    public async Task PlaceAsync(Order o)
    {
        _logger.LogInformation("Placing {Id}", o.Id);
        await _orders.SaveAsync(o);
    }
}

// After (C# 12)
public class OrderService(IOrderRepository orders, ILogger<OrderService> logger)
{
    public async Task PlaceAsync(Order o)
    {
        logger.LogInformation("Placing {Id}", o.Id);       // parameters are usable in every member
        await orders.SaveAsync(o);
    }
}

// Initialising properties from them
public class Restaurant(int id, string name)
{
    public int Id { get; } = id;
    public string Name { get; } = name.Trim();
}
```

**Primary constructors on classes vs records:**
- On a **record**, `record Order(int Id, decimal Total)` generates **public properties**.
- On a **class/struct**, the parameters are **just parameters**: no properties are created. They're captured like fields if you use them in methods.

> **Watch out:** primary constructor parameters are **not readonly**; code inside the class could reassign `orders = null!`. If you care, assign them to `private readonly` fields explicitly. Also avoid using the same parameter both to initialise a property *and* directly in methods (two copies of state; the compiler warns).

> Remember: `class X(IDep dep)`: parameters available in the whole class; perfect for DI services.

## Collection expressions (C# 12)
**In plain words:** One short syntax, **`[a, b, c]`**, to create arrays, lists, spans, sets and more. The **spread** operator `..` inserts the contents of another collection.

```csharp
int[] ratings = [5, 4, 4, 3];
List<string> cuisines = ["Indian", "Chinese", "Italian"];
HashSet<int> vegIds = [1, 4, 7];
Span<decimal> prices = [249m, 40m, 60m];
IEnumerable<string> tags = ["spicy", "bestseller"];
List<Order> none = [];                                   // empty collection

string[] starters = ["Soup", "Samosa"];
string[] mains = ["Biryani", "Dal"];
string[] fullMenu = [.. starters, .. mains, "Gulab Jamun"];   // spread: Soup, Samosa, Biryani, Dal, Gulab Jamun

// Works as arguments too
ProcessIds([1, 2, 3]);
```

Compared with `new List<string> { ... }`, `new[] { ... }` and `Array.Empty<T>()`, it's shorter, consistent across collection types, and the compiler picks the most efficient construction.

> Remember: `[1, 2, 3]` creates any collection type; `[..a, ..b]` combines collections.

## Raw string literals (C# 11)
**In plain words:** Strings that start and end with **three (or more) double quotes** `"""`. Inside, **nothing needs escaping**: quotes, backslashes and newlines are literal, and the indentation of the closing `"""` is removed from every line. Perfect for JSON, SQL, regex and HTML.

```csharp
// Before: escaping everything
string oldJson = "{\n  \"orderId\": 42,\n  \"status\": \"Paid\"\n}";

// After
string json = """
    {
      "orderId": 42,
      "status": "Paid"
    }
    """;                                   // the 4 spaces before the closing """ are stripped from each line

string sql = """
    SELECT Id, Total
    FROM Orders
    WHERE Status = 'Paid' AND City = @city
    """;

// Interpolated raw strings: the number of $ = how many braces mark an interpolation
int id = 42;
string body = $$"""
    { "orderId": {{id}}, "items": [] }
    """;                                   // {{id}} is interpolated; single { } are literal JSON braces

string pattern = """^\d{3}-[A-Z]{2}$""";   // regex without doubled backslashes
```

> Remember: `"""…"""` = no escaping; `$$"""…{{x}}…"""` when the text itself contains braces.

## File-scoped types and file-scoped namespaces
**File-scoped namespaces (C# 10):** `namespace QuickBite.Orders;` at the top applies to the whole file, which removes one level of indentation. The default in new projects.

**File-scoped types (C# 11):** the `file` access modifier makes a type visible **only inside that source file**. Mainly used by **source generators** to emit helper types that can never clash with your types, and handy for small private helpers.

```csharp
namespace QuickBite.Orders;                       // file-scoped namespace

public class OrderExporter
{
    public string Export(Order o) => CsvFormatter.Format(o);
}

file static class CsvFormatter                    // invisible outside this file
{
    public static string Format(Order o) => $"{o.Id},{o.Total}";
}
```

> Remember: `namespace X;` saves indentation; `file class` hides a helper inside one file.

## params collections (C# 13)
**In plain words:** `params` used to work only with **arrays**. Since C# 13 it works with **any collection type**, including `ReadOnlySpan<T>`, `IEnumerable<T>` and `List<T>`. With spans, calling a `params` method can avoid allocating an array at all.

```csharp
// Before: always allocated an array per call
public static decimal SumOld(params decimal[] amounts) => amounts.Sum();

// C# 13: no heap allocation for the arguments
public static decimal Sum(params ReadOnlySpan<decimal> amounts)
{
    decimal total = 0;
    foreach (var a in amounts) total += a;
    return total;
}

public static void Tag(params IEnumerable<string> tags) { /* ... */ }

Sum(249m, 40m, 60m);              // arguments placed in a stack buffer
Tag("spicy", "veg");
```

.NET 9 libraries added span-based `params` overloads (e.g. `string.Join`, `Path.Combine`, `Task.WhenAll`), so many existing calls got faster just by recompiling.

## Other C# 12–13 features worth knowing
```csharp
// Alias any type (C# 12): give tuples or long generics a readable name
using Coordinates = (double Lat, double Lng);
using OrderLookup = System.Collections.Generic.Dictionary<System.Guid, QuickBite.Order>;

Coordinates home = (18.52, 73.85);

// Default values for lambda parameters (C# 12)
var greet = (string name = "Guest") => $"Hello, {name}";
greet();                                  // "Hello, Guest"

// New Lock type (C# 13 / .NET 9): faster, purpose-built lock object
private readonly Lock _gate = new();
lock (_gate) { /* ... */ }

// \e escape for the ESC character (C# 13): terminal colours
Console.WriteLine("\e[32mOrder delivered\e[0m");

// Partial properties (C# 13): source generators implement them (e.g. MVVM toolkits)
public partial class ProfileViewModel
{
    [ObservableProperty] public partial string Name { get; set; }
}
```

## C# 14: the field keyword and extension members
**The `field` keyword:** inside a property accessor, `field` refers to the compiler-generated **backing field**. You can add logic to one accessor without declaring the field yourself.

```csharp
// Before: a manual backing field just to trim input
private string _name = "";
public string Name
{
    get => _name;
    set => _name = value.Trim();
}

// C# 14
public string Name
{
    get;
    set => field = value.Trim();          // 'field' is the hidden backing field
} = "";

public int SpiceLevel
{
    get;
    set => field = value is >= 0 and <= 5 ? value : throw new ArgumentOutOfRangeException(nameof(value));
}
```

(If your class already has a member named `field`, use `@field` or `this.field` to disambiguate.)

**Extension members:** a new `extension` block that groups extensions for a type and, for the first time, allows extension **properties** and **static** extension members, not just methods.

```csharp
public static class OrderExtensions
{
    extension(Order order)                                  // extensions for instances of Order
    {
        public bool IsBig => order.Total > 1_000m;          // extension PROPERTY
        public decimal TotalWithTax(decimal rate = 0.05m) => order.Total * (1 + rate);
    }

    extension(IEnumerable<Order> orders)
    {
        public decimal Revenue => orders.Sum(o => o.Total);
        public bool IsEmpty => !orders.Any();
    }

    extension(Order)                                        // STATIC extensions on the Order type itself
    {
        public static Order Empty => new();
    }
}

if (order.IsBig) Console.WriteLine(order.TotalWithTax());
Console.WriteLine(todaysOrders.Revenue);
var blank = Order.Empty;
```

Classic `this`-parameter extension methods keep working; the new syntax is compatible with them.

## Other C# 14 features
```csharp
// Null-conditional assignment: assign only if the target isn't null
customer?.LastOrderAt = DateTime.UtcNow;          // before: if (customer is not null) customer.LastOrderAt = ...
order?.Lines?.Add(line);

// nameof with unbound generic types
Console.WriteLine(nameof(List<>));                // "List"

// Lambda parameter modifiers without writing the types
delegate bool TryParser<T>(string text, out T result);
TryParser<int> parse = (text, out result) => int.TryParse(text, out result);

// Implicit conversions between arrays, Span<T> and ReadOnlySpan<T>,
// so span-based overloads and extension methods "just work" on arrays.

// Partial constructors and partial events (for source generators),
// and user-defined compound assignment operators (operator +=) for mutable types.
```

## Interview answers
**Name three recent C# features you use.**
Primary constructors (C# 12): DI services declare dependencies as `class OrderService(IOrderRepository repo, ILogger<OrderService> log)` without boilerplate fields. Collection expressions (C# 12): `int[] ids = [1, 2, 3]` and `[.. a, .. b]` for any collection type. Raw string literals (C# 11): JSON or SQL in `"""` without escaping. From C# 14, the `field` keyword lets me add validation in a setter without a manual backing field, and extension members allow extension properties.

**What's the difference between a primary constructor on a class and on a record?**
On a record, positional parameters become public init-only properties with value equality and deconstruction. On a class or struct, they're only parameters in scope throughout the type body: no properties are generated, and if members use them the compiler captures them in hidden fields, which aren't readonly. For classes they're mainly a way to cut DI boilerplate.

**What problem does the field keyword solve?**
Previously, adding any logic to an auto-property, such as trimming, validation or change notification, meant converting it to a full property with a manually declared backing field. With `field`, an accessor can refer to the compiler-generated backing field directly, so you can write `set => field = value.Trim();` and keep the property concise.

**What are collection expressions?**
A unified syntax `[e1, e2, ..spread]` for creating arrays, lists, spans, sets, immutable collections and any type that supports collection builders. The target type decides what's created, and the compiler chooses an efficient construction strategy. The spread element `..` inlines another collection's items, and `[]` produces an empty collection.

**Which .NET versions are LTS and why does it matter?**
Even-numbered releases, such as .NET 8 (November 2023) and .NET 10 (November 2025), are long-term support with three years of patches; odd-numbered ones are standard-term support with a shorter lifetime. Many companies only upgrade production systems between LTS versions, so knowing which C# features are available on the LTS they run, for example C# 12 on .NET 8 and C# 14 on .NET 10, matters.
