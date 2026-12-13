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

### Run it: the complete program

`Main` wires an `OrderService` with a primary constructor to an in-memory repository and a console "logger", and creates a `Restaurant` whose properties are initialised from its primary-constructor parameters.

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public record Order(int Id, decimal Total);

public interface IOrderRepository { Task SaveAsync(Order o); int Count { get; } }

public class InMemoryOrderRepository : IOrderRepository
{
    private readonly List<Order> _orders = new();
    public int Count => _orders.Count;
    public Task SaveAsync(Order o) { _orders.Add(o); return Task.CompletedTask; }
}

public class OrderService(IOrderRepository orders, Action<string> log)   // primary constructor
{
    public async Task PlaceAsync(Order o)
    {
        log($"Placing {o.Id}");                                         // parameters usable in every member
        await orders.SaveAsync(o);
    }
}

public class Restaurant(int id, string name)
{
    public int Id { get; } = id;
    public string Name { get; } = name.Trim();
}

public static class Program
{
    public static async Task Main()
    {
        var repo = new InMemoryOrderRepository();
        var service = new OrderService(repo, msg => Console.WriteLine($"  [log] {msg}"));
        await service.PlaceAsync(new Order(1, 640m));
        await service.PlaceAsync(new Order(2, 120m));
        Console.WriteLine($"orders saved: {repo.Count}");

        var r = new Restaurant(7, "  Spice Garden ");
        Console.WriteLine($"restaurant {r.Id}: [{r.Name}]");
    }
}
```

**Output**

```text
  [log] Placing 1
  [log] Placing 2
orders saved: 2
restaurant 7: [Spice Garden]
```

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

### Run it: the complete program

`Main` fills six different collection types with the same `[...]` syntax, spreads two menus into one, and passes a collection expression straight into a method.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public static class Program
{
    static int ProcessIds(IEnumerable<int> ids) => ids.Sum();

    public static void Main()
    {
        int[] ratings = [5, 4, 4, 3];
        List<string> cuisines = ["Indian", "Chinese", "Italian"];
        HashSet<int> vegIds = [1, 4, 7, 4];                         // duplicate ignored by the set
        Span<decimal> prices = [249m, 40m, 60m];
        IEnumerable<string> tags = ["spicy", "bestseller"];
        List<int> none = [];
        Console.WriteLine($"{ratings.Length} ratings, {cuisines.Count} cuisines, {vegIds.Count} veg ids, {prices.Length} prices, {tags.Count()} tags, {none.Count} in empty list");

        string[] starters = ["Soup", "Samosa"];
        string[] mains = ["Biryani", "Dal"];
        string[] fullMenu = [.. starters, .. mains, "Gulab Jamun"];
        Console.WriteLine($"spread: {string.Join(", ", fullMenu)}");
        Console.WriteLine($"ProcessIds([1, 2, 3]) = {ProcessIds([1, 2, 3])}");
    }
}
```

**Output**

```text
4 ratings, 3 cuisines, 3 veg ids, 3 prices, 2 tags, 0 in empty list
spread: Soup, Samosa, Biryani, Dal, Gulab Jamun
ProcessIds([1, 2, 3]) = 6
```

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

### Run it: the complete program

`Main` prints a raw JSON string, a multi-line SQL query and an interpolated raw string, and uses a raw regex pattern with no doubled backslashes.

```csharp
using System;
using System.Text.RegularExpressions;

public static class Program
{
    public static void Main()
    {
        string json = """
            {
              "orderId": 42,
              "status": "Paid"
            }
            """;
        Console.WriteLine(json);

        string sql = """
            SELECT Id, Total
            FROM Orders
            WHERE Status = 'Paid' AND City = @city
            """;
        Console.WriteLine($"SQL has {sql.Split('\n').Length} lines; first: {sql.Split('\n')[0]}");

        int id = 42;
        string body = $$"""
            { "orderId": {{id}}, "items": [] }
            """;
        Console.WriteLine(body);

        string pattern = """^\d{3}-[A-Z]{2}$""";
        Console.WriteLine($"411-MH matches? {Regex.IsMatch("411-MH", pattern)}; 41-MH matches? {Regex.IsMatch("41-MH", pattern)}");
    }
}
```

**Output**

```text
{
  "orderId": 42,
  "status": "Paid"
}
SQL has 3 lines; first: SELECT Id, Total
{ "orderId": 42, "items": [] }
411-MH matches? True; 41-MH matches? False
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

### Run it: the complete program

`Main` uses the public `OrderExporter`, which uses a `file`-scoped helper. That helper can't be seen from any other file in the project, so a class with the same name elsewhere would never clash with it.

```csharp
using System;

public record Order(int Id, decimal Total);

public class OrderExporter
{
    public string Export(Order o) => CsvFormatter.Format(o);
}

file static class CsvFormatter                          // visible only inside this file
{
    public static string Format(Order o) => $"{o.Id},{o.Total}";
}

public static class Program
{
    public static void Main()
    {
        var exporter = new OrderExporter();
        Console.WriteLine(exporter.Export(new Order(42, 640m)));
        Console.WriteLine(exporter.Export(new Order(43, 99.5m)));
    }
}
```

**Output**

```text
42,640
43,99.5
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
### Run it: the complete program

`Main` calls the old array-based `params` method and the new span-based one 1,000 times each and measures the heap memory both used. It also passes a list and loose arguments to `params IEnumerable<string>`.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public static class Program
{
    public static decimal SumOld(params decimal[] amounts) => amounts.Sum();

    public static decimal Sum(params ReadOnlySpan<decimal> amounts)
    {
        decimal total = 0;
        foreach (var a in amounts) total += a;
        return total;
    }

    public static string Tag(params IEnumerable<string> tags) => string.Join("+", tags);

    public static void Main()
    {
        Console.WriteLine($"SumOld = {SumOld(249m, 40m, 60m)}, Sum = {Sum(249m, 40m, 60m)}");

        SumOld(1m); Sum(1m);                                  // warm up
        long before = GC.GetAllocatedBytesForCurrentThread();
        for (int i = 0; i < 1000; i++) SumOld(249m, 40m, 60m);
        long oldBytes = GC.GetAllocatedBytesForCurrentThread() - before;
        before = GC.GetAllocatedBytesForCurrentThread();
        for (int i = 0; i < 1000; i++) Sum(249m, 40m, 60m);
        long newBytes = GC.GetAllocatedBytesForCurrentThread() - before;
        Console.WriteLine($"1000 calls: params array allocated memory? {oldBytes > 0}; params span allocated {newBytes} bytes");

        Console.WriteLine($"Tag(\"spicy\", \"veg\") = {Tag("spicy", "veg")}; Tag(list) = {Tag(new List<string> { "new", "bestseller" })}");
    }
}
```

**Output**

```text
SumOld = 349, Sum = 349
1000 calls: params array allocated memory? True; params span allocated 0 bytes
Tag("spicy", "veg") = spicy+veg; Tag(list) = new+bestseller
```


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
### Run it: the complete program

`Main` uses a tuple type alias, a lambda with a default parameter value and the `Lock` type, the C# 12–13 features that run without extra packages.

```csharp
using System;
using System.Threading;
using System.Threading.Tasks;
using Coordinates = (double Lat, double Lng);           // alias for a tuple type

public static class Program
{
    private static readonly Lock _gate = new();
    private static int _counter;

    static double Distance(Coordinates a, Coordinates b) => Math.Sqrt(Math.Pow(a.Lat - b.Lat, 2) + Math.Pow(a.Lng - b.Lng, 2));

    public static void Main()
    {
        Coordinates home = (0, 0);
        Coordinates shop = (3, 4);
        Console.WriteLine($"home.Lat = {home.Lat}, distance to shop = {Distance(home, shop)}");

        var greet = (string name = "Guest") => $"Hello, {name}";
        Console.WriteLine($"{greet()} / {greet("Priya")}");

        Parallel.For(0, 10_000, _ => { lock (_gate) _counter++; });   // the Lock type works with 'lock'
        Console.WriteLine($"counter = {_counter}");
    }
}
```

**Output**

```text
home.Lat = 0, distance to shop = 5
Hello, Guest / Hello, Priya
counter = 10000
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
### Run it: the complete program

`Main` sets properties that use the `field` keyword to clean or check values, then calls extension members: a property and a method on `Order`, members on `IEnumerable<Order>`, and a static member on the type itself.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public class MenuItem
{
    public string Name
    {
        get;
        set => field = value.Trim();                        // 'field' = the hidden backing field
    } = "";

    public int SpiceLevel
    {
        get;
        set => field = value is >= 0 and <= 5 ? value : throw new ArgumentOutOfRangeException(nameof(value));
    }
}

public class Order
{
    public decimal Total { get; init; }
}

public static class OrderExtensions
{
    extension(Order order)
    {
        public bool IsBig => order.Total > 1_000m;          // extension property
        public decimal TotalWithTax(decimal rate = 0.05m) => order.Total * (1 + rate);
    }

    extension(IEnumerable<Order> orders)
    {
        public decimal Revenue => orders.Sum(o => o.Total);
        public bool IsEmpty => !orders.Any();
    }

    extension(Order)
    {
        public static Order Empty => new();                 // static extension: Order.Empty
    }
}

public static class Program
{
    public static void Main()
    {
        var item = new MenuItem { Name = "  Chicken 65  ", SpiceLevel = 4 };
        Console.WriteLine($"[{item.Name}] spice {item.SpiceLevel}");
        try { item.SpiceLevel = 9; }
        catch (ArgumentOutOfRangeException) { Console.WriteLine("SpiceLevel = 9 rejected"); }

        var order = new Order { Total = 1_200m };
        if (order.IsBig) Console.WriteLine($"big order, with tax {order.TotalWithTax():0.00}");
        var todaysOrders = new List<Order> { order, new() { Total = 300m } };
        Console.WriteLine($"revenue {todaysOrders.Revenue}, empty? {todaysOrders.IsEmpty}, Order.Empty.Total = {Order.Empty.Total}");
    }
}
```

**Output**

```text
[Chicken 65] spice 4
SpiceLevel = 9 rejected
big order, with tax 1260.00
revenue 1500, empty? False, Order.Empty.Total = 0
```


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
### Run it: the complete program

`Main` uses null-conditional assignment on a customer that exists and on one that doesn't, `nameof` on an unbound generic, and a lambda with an `out` parameter whose type isn't written out.

```csharp
using System;
using System.Collections.Generic;

public class Customer
{
    public string Name { get; init; } = "";
    public DateTime? LastOrderAt { get; set; }
    public List<string>? Lines { get; set; }
}

public delegate bool TryParser<T>(string text, out T result);

public static class Program
{
    public static void Main()
    {
        Customer? priya = new() { Name = "Priya", Lines = new() };
        Customer? nobody = null;
        var when = new DateTime(2026, 12, 14, 12, 0, 0);

        priya?.LastOrderAt = when;                          // assigned
        nobody?.LastOrderAt = when;                         // skipped: no NullReferenceException
        priya?.Lines?.Add("Biryani");
        Console.WriteLine($"priya.LastOrderAt = {priya?.LastOrderAt:HH:mm}, lines {priya?.Lines?.Count}; nobody is still {(nobody is null ? "null" : "set")}");

        Console.WriteLine($"nameof(List<>) = {nameof(List<>)}, nameof(Dictionary<,>) = {nameof(Dictionary<,>)}");

        TryParser<int> parse = (text, out result) => int.TryParse(text, out result);   // no types written
        Console.WriteLine($"parse(\"42\") -> {parse("42", out var n)} ({n}); parse(\"x\") -> {parse("x", out _)}");
    }
}
```

**Output**

```text
priya.LastOrderAt = 12:00, lines 1; nobody is still null
nameof(List<>) = List, nameof(Dictionary<,>) = Dictionary
parse("42") -> True (42); parse("x") -> False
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
