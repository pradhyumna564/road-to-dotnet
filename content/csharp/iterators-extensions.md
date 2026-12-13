## Iterators and yield return
**In plain words:** An **iterator** is a method that produces a sequence **one item at a time, on demand**, using `yield return`. Instead of building a whole list and returning it, the method **pauses** after each item and **continues** from the same spot when the caller asks for the next one.

> **Real life:** A **buffet** vs a **waiter bringing courses**. Building a `List` is like putting every dish on the table at once (you need a big table, and you wait until everything is cooked). `yield return` is a waiter who brings the next course only when you're ready for it, and stops bringing food the moment you say "I'm full".

```csharp
// Without yield: builds the whole list in memory first
List<int> EvenNumbersList(int max)
{
    var result = new List<int>();
    for (int i = 0; i <= max; i += 2) result.Add(i);
    return result;
}

// With yield: produces each number only when asked
IEnumerable<int> EvenNumbers(int max)
{
    for (int i = 0; i <= max; i += 2)
    {
        Console.WriteLine($"  producing {i}");
        yield return i;                    // hand one item to the caller, then PAUSE here
    }
}

foreach (var n in EvenNumbers(1_000_000).Take(3))
    Console.WriteLine(n);
// producing 0, 0, producing 2, 2, producing 4, 4 — only 3 items were ever produced
```

**What happens behind the scenes:** the compiler rewrites the method into a hidden class (a **state machine**) that implements `IEnumerable<T>`/`IEnumerator<T>` and remembers **where it paused** and the values of its local variables. Each `MoveNext()` call runs the code until the next `yield return`.

**Rules and features:**
- The method's return type must be `IEnumerable<T>`, `IEnumerator<T>` (or `IAsyncEnumerable<T>`, see below).
- `yield break;` ends the sequence early.
- The body **doesn't run at all** until the caller starts iterating (it's **deferred**, like LINQ). Argument checks inside an iterator therefore happen late; put them in a wrapper method if you need them to fail immediately.
- You can't `yield` inside a `try` block that has a `catch` (a `try/finally` is fine, and `finally` runs when iteration stops early).

**Real uses:**

```csharp
// 1. Reading a huge file line by line without loading it all
IEnumerable<OrderRow> ReadOrders(string path)
{
    using var reader = new StreamReader(path);          // disposed when the caller finishes (or stops early)
    string? line;
    while ((line = reader.ReadLine()) is not null)
    {
        if (line.StartsWith('#')) continue;              // skip comments
        yield return OrderRow.Parse(line);
    }
}

var bigOrders = ReadOrders("orders-2026.csv").Where(o => o.Total > 5_000).Take(100);   // reads only as much as needed

// 2. Infinite sequences (safe because they're lazy)
IEnumerable<DateTime> DeliverySlots(DateTime start)
{
    for (var t = start; ; t = t.AddMinutes(30)) yield return t;
}
var nextFour = DeliverySlots(DateTime.Today.AddHours(19)).Take(4);

// 3. Walking a tree without building a list
IEnumerable<Category> Flatten(Category root)
{
    yield return root;
    foreach (var child in root.Children)
        foreach (var c in Flatten(child))
            yield return c;
}
```

**Async streams: `IAsyncEnumerable<T>` with `await foreach`** (C# 8) are the async version, perfect for paging through an API or streaming database rows:

```csharp
async IAsyncEnumerable<Order> GetAllOrdersAsync([EnumeratorCancellation] CancellationToken ct = default)
{
    string? cursor = null;
    do
    {
        var page = await api.GetOrdersAsync(cursor, ct);    // fetch one page
        foreach (var o in page.Items) yield return o;       // hand out items one by one
        cursor = page.NextCursor;
    } while (cursor is not null);
}

await foreach (var order in GetAllOrdersAsync())
    await ProcessAsync(order);
```

### Run it: the complete program

`Main` pulls from four lazy iterators and prints when each one actually does work: only three numbers are produced, the "file" reader stops after the second big order (and closes itself), an endless slot generator is safe with `Take`, and a paged API is read page by page. A `StringReader` and a fake API stand in for the file and the server, so it runs anywhere.

```csharp
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.CompilerServices;
using System.Threading;
using System.Threading.Tasks;

public record OrderRow(int Id, decimal Total)
{
    public static OrderRow Parse(string line) { var p = line.Split(','); return new(int.Parse(p[0]), decimal.Parse(p[1])); }
}

public record Category(string Name, params Category[] Children);

public class TrackingReader(string text) : StringReader(text)        // tells us when it's closed
{
    public int LinesRead;
    public override string? ReadLine() { var l = base.ReadLine(); if (l is not null) LinesRead++; return l; }
    protected override void Dispose(bool disposing) { Console.WriteLine($"  reader disposed after {LinesRead} lines"); base.Dispose(disposing); }
}

public static class Program
{
    static IEnumerable<int> EvenNumbers(int max)
    {
        for (int i = 0; i <= max; i += 2)
        {
            Console.WriteLine($"  producing {i}");
            yield return i;                                   // hand one item over, then PAUSE here
        }
    }

    static IEnumerable<OrderRow> ReadOrders(TextReader source)
    {
        using var reader = source;                            // disposed when the caller stops
        string? line;
        while ((line = reader.ReadLine()) is not null)
        {
            if (line.StartsWith('#')) continue;
            yield return OrderRow.Parse(line);
        }
    }

    static IEnumerable<DateTime> DeliverySlots(DateTime start)
    {
        for (var t = start; ; t = t.AddMinutes(30)) yield return t;   // infinite, but lazy
    }

    static IEnumerable<Category> Flatten(Category root)
    {
        yield return root;
        foreach (var child in root.Children)
            foreach (var c in Flatten(child))
                yield return c;
    }

    static readonly Dictionary<string, (string[] Items, string? Next)> Pages = new()
    {
        ["start"] = (["#1", "#2"], "p2"), ["p2"] = (["#3", "#4"], "p3"), ["p3"] = (["#5"], null),
    };

    static async IAsyncEnumerable<string> GetAllOrdersAsync([EnumeratorCancellation] CancellationToken ct = default)
    {
        string? cursor = "start";
        do
        {
            await Task.Delay(20, ct);                         // "HTTP call" for one page
            var page = Pages[cursor];
            Console.WriteLine($"  fetched page '{cursor}'");
            foreach (var o in page.Items) yield return o;
            cursor = page.Next;
        } while (cursor is not null);
    }

    public static async Task Main()
    {
        Console.WriteLine("EvenNumbers(1_000_000).Take(3):");
        foreach (var n in EvenNumbers(1_000_000).Take(3)) Console.WriteLine(n);

        Console.WriteLine("Orders over 5000, first 2:");
        var file = new TrackingReader("#id,total\n1,1200\n2,7400\n# comment\n3,5100\n4,300\n5,9000");
        foreach (var o in ReadOrders(file).Where(o => o.Total > 5_000).Take(2))
            Console.WriteLine($"  big order {o.Id}: {o.Total}");

        var slots = DeliverySlots(new DateTime(2026, 12, 14, 19, 0, 0)).Take(4);
        Console.WriteLine($"Next slots: {string.Join(", ", slots.Select(t => t.ToString("HH:mm")))}");

        var menu = new Category("Food", new Category("Indian", new("Biryani"), new("Curries")), new Category("Chinese"));
        Console.WriteLine($"Flatten: {string.Join(" > ", Flatten(menu).Select(c => c.Name))}");

        Console.WriteLine("Async paging:");
        await foreach (var order in GetAllOrdersAsync())
            Console.WriteLine($"  processing order {order}");
    }
}
```

**Output**

```text
EvenNumbers(1_000_000).Take(3):
  producing 0
0
  producing 2
2
  producing 4
4
Orders over 5000, first 2:
  big order 2: 7400
  big order 3: 5100
  reader disposed after 5 lines
Next slots: 19:00, 19:30, 20:00, 20:30
Flatten: Food > Indian > Biryani > Curries > Chinese
Async paging:
  fetched page 'start'
  processing order #1
  processing order #2
  fetched page 'p2'
  processing order #3
  processing order #4
  fetched page 'p3'
  processing order #5
```

> Remember: `yield return` = produce items lazily, one at a time; the method pauses and resumes. Great for big or infinite sequences and streaming.

> **In real projects:** streaming large CSV/exports, paging through external APIs, EF Core's `AsAsyncEnumerable()`, ASP.NET Core endpoints returning `IAsyncEnumerable<T>` (streamed as JSON).

## Extension methods
**In plain words:** **Extension methods** let you **add methods to an existing type** (even one you don't own, like `string` or `DateTime`) without changing or inheriting from it. You write a **static method in a static class** whose first parameter has `this` in front; then you call it as if it were a normal instance method.

> **Real life:** Adding a phone case with a card slot. You didn't redesign the phone (you can't; you don't own the factory), but now the phone *seems* to have a card holder.

```csharp
public static class StringExtensions
{
    // 'this string' = this method extends string
    public static string Truncate(this string value, int max) =>
        value.Length <= max ? value : value[..(max - 1)] + "…";

    public static bool IsValidIndianMobile(this string phone) =>
        phone.Length == 10 && phone.All(char.IsDigit) && phone[0] is >= '6' and <= '9';
}

public static class OrderExtensions
{
    public static decimal GrandTotal(this IEnumerable<OrderLine> lines, decimal taxRate = 0.05m) =>
        lines.Sum(l => l.Price * l.Qty) * (1 + taxRate);

    // Extending IQueryable keeps the work in SQL — reusable query filters
    public static IQueryable<Order> PlacedToday(this IQueryable<Order> orders) =>
        orders.Where(o => o.PlacedAt >= DateTime.UtcNow.Date);
}

// Usage: reads like built-in methods
"Paneer Butter Masala with extra butter".Truncate(20);   // "Paneer Butter Masal…"
"9876543210".IsValidIndianMobile();                       // true
order.Lines.GrandTotal();
var todays = await db.Orders.PlacedToday().CountAsync();
```

**Behind the scenes** the call `"abc".Truncate(2)` is just compiled to `StringExtensions.Truncate("abc", 2)`. That means:
- Extension methods **can't access private members** of the type.
- If the type has a real method with the same signature, **the real method wins**.
- They need their namespace imported (`using`) to be visible.
- They can be called on `null` without a `NullReferenceException` at the call site (the null is just the first argument), so check for it if needed.

**LINQ itself is extension methods:** `Where`, `Select` and `OrderBy` are extension methods on `IEnumerable<T>` in `System.Linq`. That's why `using System.Linq;` is needed.

**ASP.NET Core's setup style is extension methods too:**

```csharp
public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddOrdering(this IServiceCollection services, IConfiguration config)
    {
        services.Configure<OrderingOptions>(config.GetSection("Ordering"));
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IOrderRepository, EfOrderRepository>();
        return services;                          // return it so calls can be chained
    }
}

builder.Services.AddOrdering(builder.Configuration);   // keeps Program.cs tidy
```

**C# 14 extension members** (in .NET 10) generalise this with an `extension` block that can also add extension **properties** and static members; see *C# 12 to 14 features*.

> **Watch out:** don't use extension methods to hide important behaviour or to add business logic to types you *do* own; just put the method on the class. They're best for utilities, fluent APIs and types you can't change.

### Run it: the complete program

`Main` calls the extension methods as if they were built into `string` and `IEnumerable`, and then makes the same call the long way to show it's only a static method.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);
public record Order(int Id, DateOnly PlacedOn, List<OrderLine> Lines);

public static class StringExtensions
{
    public static string Truncate(this string value, int max) =>
        value.Length <= max ? value : value[..(max - 3)] + "...";

    public static bool IsValidIndianMobile(this string phone) =>
        phone.Length == 10 && phone.All(char.IsDigit) && phone[0] is >= '6' and <= '9';
}

public static class OrderExtensions
{
    public static decimal GrandTotal(this IEnumerable<OrderLine> lines, decimal taxRate = 0.05m) =>
        lines.Sum(l => l.Price * l.Qty) * (1 + taxRate);

    public static IEnumerable<Order> PlacedOn(this IEnumerable<Order> orders, DateOnly day) =>   // an IQueryable<Order> version would run as SQL in EF Core
        orders.Where(o => o.PlacedOn == day);
}

public static class Program
{
    public static void Main()
    {
        Console.WriteLine("Paneer Butter Masala with extra butter".Truncate(20));
        Console.WriteLine($"9876543210 valid? {"9876543210".IsValidIndianMobile()} | 1234567890 valid? {"1234567890".IsValidIndianMobile()} | 98765 valid? {"98765".IsValidIndianMobile()}");

        var order = new Order(1, new DateOnly(2026, 12, 14), [new("Biryani", 249m, 2), new("Naan", 40m, 2)]);
        Console.WriteLine($"GrandTotal (5% tax): {order.Lines.GrandTotal():0.00} | with 18%: {order.Lines.GrandTotal(0.18m):0.00}");

        var orders = new List<Order> { order, new(2, new DateOnly(2026, 12, 13), []), new(3, new DateOnly(2026, 12, 14), []) };
        Console.WriteLine($"orders on 14 Dec: {orders.PlacedOn(new DateOnly(2026, 12, 14)).Count()}");

        Console.WriteLine($"the long way: {StringExtensions.Truncate("Paneer Butter Masala with extra butter", 20)}");
    }
}
```

**Output**

```text
Paneer Butter Mas...
9876543210 valid? True | 1234567890 valid? False | 98765 valid? False
GrandTotal (5% tax): 606.90 | with 18%: 682.04
orders on 14 Dec: 2
the long way: Paneer Butter Mas...
```

> Remember: static method + `this` on the first parameter = callable like an instance method. LINQ and DI setup are built this way.

## Partial classes and partial methods
**In plain words:** A **partial class** is one class **split across several files**. The compiler stitches the parts together. Mainly used when **part of the class is generated by a tool** and part is written by you, so regenerating never overwrites your code.

> **Real life:** A form where the office pre-prints the top section (generated) and you fill in the bottom section (handwritten). Together they're one form.

```csharp
// Order.generated.cs — produced by a code generator; regenerated anytime
public partial class Order
{
    public int Id { get; set; }
    public decimal Total { get; set; }

    partial void OnTotalChanged();                 // partial method: a hook the generator calls
}

// Order.cs — your hand-written code, never overwritten
public partial class Order
{
    public bool IsBig => Total > 1_000m;

    partial void OnTotalChanged() => Console.WriteLine($"Total is now {Total}");   // optional implementation
}
```

**Partial methods:** a signature in one part, an optional body in another. Classic partial methods (`void`, private, no access modifier) are **removed entirely** if nobody implements them. Since C# 9 partial methods can also have access modifiers and return values (then an implementation is required); this is how **source generators** plug in code.

```csharp
// Source generator example: the [GeneratedRegex] generator writes the implementation at compile time
public static partial class Validators
{
    [GeneratedRegex(@"^[6-9]\d{9}$")]
    public static partial Regex IndianMobile();
}
```

C# 13/14 add **partial properties**, events and constructors for the same purpose.

**Where you see them:** WinForms/WPF designer files (`Form1.Designer.cs`), EF Core scaffolded models, gRPC/protobuf generated classes, `[GeneratedRegex]`, `[LoggerMessage]` and System.Text.Json source generation.

### Run it: the complete program

Both halves of `Order` are in one file here so you can run it; in a real project they'd be `Order.generated.cs` and `Order.cs`. `Main` changes the total so the generated setter calls your partial-method hook, then uses the regex that a source generator writes at compile time.

```csharp
using System;
using System.Text.RegularExpressions;

// "Order.generated.cs": produced by a tool
public partial class Order
{
    private decimal _total;
    public int Id { get; set; }
    public decimal Total
    {
        get => _total;
        set { _total = value; OnTotalChanged(); }        // calls the hook
    }
    partial void OnTotalChanged();
}

// "Order.cs": your code, never overwritten
public partial class Order
{
    public bool IsBig => Total > 1_000m;
    partial void OnTotalChanged() => Console.WriteLine($"  hook: total is now {Total}");
}

public static partial class Validators
{
    [GeneratedRegex(@"^[6-9]\d{9}$")]
    public static partial Regex IndianMobile();          // body generated at compile time
}

public static class Program
{
    public static void Main()
    {
        var order = new Order { Id = 1 };
        order.Total = 640m;
        order.Total = 1_250m;
        Console.WriteLine($"IsBig = {order.IsBig}");
        Console.WriteLine($"9876543210 matches? {Validators.IndianMobile().IsMatch("9876543210")}, 5876543210 matches? {Validators.IndianMobile().IsMatch("5876543210")}");
    }
}
```

**Output**

```text
  hook: total is now 640
  hook: total is now 1250
IsBig = True
9876543210 matches? True, 5876543210 matches? False
```

> Remember: partial = one class in several files, usually generated code + your code.

## Operator overloading
**In plain words:** You can define what operators like `+`, `-`, `==`, `<` mean for **your own types**, so code reads naturally: `price1 + price2` instead of `price1.Add(price2)`.

```csharp
public readonly record struct Money(decimal Amount, string Currency)
{
    public static Money operator +(Money a, Money b)
    {
        if (a.Currency != b.Currency) throw new InvalidOperationException("Currency mismatch");
        return new Money(a.Amount + b.Amount, a.Currency);
    }

    public static Money operator *(Money m, int qty) => m with { Amount = m.Amount * qty };

    public static bool operator >(Money a, Money b) => a.Amount > b.Amount;   // comparison operators come in pairs
    public static bool operator <(Money a, Money b) => a.Amount < b.Amount;

    // Conversions
    public static implicit operator decimal(Money m) => m.Amount;            // safe, no data loss
    public static explicit operator Money(decimal d) => new(d, "INR");       // needs an explicit cast

    public override string ToString() => $"{Currency} {Amount:N2}";
}

var biryani = new Money(249m, "INR");
var naan = new Money(40m, "INR");
var total = biryani + naan * 2;           // INR 329.00
bool pricey = total > new Money(300m, "INR");
decimal raw = total;                      // implicit conversion
var fromNumber = (Money)99.5m;            // explicit conversion
```

**Rules:** operators are `public static`; some must be overloaded **in pairs** (`==`/`!=`, `<`/`>`, `<=`/`>=`); if you overload `==`, also override `Equals` and `GetHashCode` (records do this for you). Compound operators like `+=` use your `+` automatically.

> **Watch out:** only overload operators when the meaning is **obvious** (maths-like types: money, vectors, dates, matrices). `order + item` meaning "add item to order" is confusing; use a method.

### Run it: the complete program

`Main` does arithmetic, comparisons and conversions on `Money` as if it were a built-in number, and shows the rule the `+` operator protects: you can't add rupees to dollars.

```csharp
using System;

public readonly record struct Money(decimal Amount, string Currency)
{
    public static Money operator +(Money a, Money b)
    {
        if (a.Currency != b.Currency) throw new InvalidOperationException("Currency mismatch");
        return new Money(a.Amount + b.Amount, a.Currency);
    }

    public static Money operator *(Money m, int qty) => m with { Amount = m.Amount * qty };
    public static bool operator >(Money a, Money b) => a.Amount > b.Amount;
    public static bool operator <(Money a, Money b) => a.Amount < b.Amount;

    public static implicit operator decimal(Money m) => m.Amount;
    public static explicit operator Money(decimal d) => new(d, "INR");

    public override string ToString() => $"{Currency} {Amount:N2}";
}

public static class Program
{
    public static void Main()
    {
        var biryani = new Money(249m, "INR");
        var naan = new Money(40m, "INR");
        var total = biryani + naan * 2;                   // * runs first, like normal maths
        Console.WriteLine($"biryani + naan * 2 = {total}");
        Console.WriteLine($"total > INR 300? {total > new Money(300m, "INR")}");
        decimal raw = total;                              // implicit
        var fromNumber = (Money)99.5m;                    // explicit
        Console.WriteLine($"as decimal: {raw}, from 99.5: {fromNumber}, equal records? {biryani == new Money(249m, "INR")}");
        try
        {
            var mixed = biryani + new Money(3m, "USD");
        }
        catch (InvalidOperationException e)
        {
            Console.WriteLine($"INR + USD -> {e.Message}");
        }
    }
}
```

**Output**

```text
biryani + naan * 2 = INR 329.00
total > INR 300? True
as decimal: 329, from 99.5: INR 99.50, equal records? True
INR + USD -> Currency mismatch
```

> Remember: operator overloading makes value-like types read naturally; keep meanings obvious and implement pairs together.

## Indexers
**In plain words:** An **indexer** lets objects of your class be accessed with **square brackets**, like an array or dictionary: `menu["Biryani"]`, `grid[2, 3]`.

```csharp
public class Menu
{
    private readonly Dictionary<string, MenuItem> _items = new(StringComparer.OrdinalIgnoreCase);

    // Indexer by name
    public MenuItem this[string name]
    {
        get => _items.TryGetValue(name, out var item) ? item : throw new KeyNotFoundException($"'{name}' isn't on the menu.");
        set => _items[name] = value;
    }

    // Overloaded indexer by position (read-only)
    public MenuItem this[int index] => _items.Values.ElementAt(index);
}

var menu = new Menu();
menu["Biryani"] = new MenuItem("Biryani", 249m);
Console.WriteLine(menu["BIRYANI"].Price);     // 249 (case-insensitive)

public class SeatMap(int rows, int cols)
{
    private readonly bool[,] _booked = new bool[rows, cols];
    public bool this[int row, int col]                       // multi-parameter indexer
    {
        get => _booked[row, col];
        set => _booked[row, col] = value;
    }
}

var seats = new SeatMap(10, 12);
seats[2, 5] = true;
```

**Indexers vs properties:** a property has a name (`menu.Count`); an indexer is unnamed and takes parameters (`menu["x"]`). Indexers can be overloaded by parameter types, and can be read-only or read-write. Supporting `^1` and `..` ranges on your own type works when it has `Count`/`Length` plus an `int` indexer (or a `Slice` method).

### Run it: the complete program

`Main` uses the menu like a dictionary (by name, any letter case) and like an array (by position), and books seats with a two-number indexer.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record MenuItem(string Name, decimal Price);

public class Menu
{
    private readonly Dictionary<string, MenuItem> _items = new(StringComparer.OrdinalIgnoreCase);

    public MenuItem this[string name]
    {
        get => _items.TryGetValue(name, out var item) ? item : throw new KeyNotFoundException($"'{name}' isn't on the menu.");
        set => _items[name] = value;
    }

    public MenuItem this[int index] => _items.Values.ElementAt(index);
}

public class SeatMap(int rows, int cols)
{
    private readonly bool[,] _booked = new bool[rows, cols];
    public bool this[int row, int col]
    {
        get => _booked[row, col];
        set => _booked[row, col] = value;
    }
}

public static class Program
{
    public static void Main()
    {
        var menu = new Menu();
        menu["Biryani"] = new MenuItem("Biryani", 249m);
        menu["Naan"] = new MenuItem("Naan", 40m);
        Console.WriteLine($"menu[\"BIRYANI\"].Price = {menu["BIRYANI"].Price}, menu[1].Name = {menu[1].Name}");
        try { _ = menu["Pizza"]; }
        catch (KeyNotFoundException e) { Console.WriteLine(e.Message); }

        var seats = new SeatMap(10, 12);
        seats[2, 5] = true;
        Console.WriteLine($"seat [2,5] booked? {seats[2, 5]}, seat [0,0] booked? {seats[0, 0]}");
    }
}
```

**Output**

```text
menu["BIRYANI"].Price = 249, menu[1].Name = Naan
'Pizza' isn't on the menu.
seat [2,5] booked? True, seat [0,0] booked? False
```

> Remember: `this[...]` makes your class usable with square brackets; use it for collection-like types.

## Interview answers
**How does yield return work?**
The compiler turns a method containing `yield return` into a state machine class implementing `IEnumerable<T>`/`IEnumerator<T>`. Each call to `MoveNext` runs the method's code until the next `yield return`, hands that value to the caller as `Current`, and remembers where it paused and its local variables; `yield break` or reaching the end finishes the sequence. Execution is deferred until enumeration starts, items are produced lazily, and `finally` blocks run when the caller stops early, which makes it ideal for large or infinite sequences and streaming.

**What are extension methods, and what are their limitations?**
Static methods in a static class whose first parameter is marked with `this`, which lets them be called as if they were instance methods of that type, even for types you don't own such as `string` or interfaces such as `IEnumerable<T>`. They're syntactic sugar for a static call, so they can't access private members, can't override existing methods (an instance method with the same signature always wins), and need their namespace imported. LINQ and `IServiceCollection` setup methods are built this way.

**What are partial classes used for?**
To split one class across multiple files, mainly so tool-generated code (designers, EF Core scaffolding, gRPC stubs, source generators) can live in separate files from hand-written code, and regenerating doesn't overwrite your changes. Partial methods provide hooks: a declaration in the generated part and an optional implementation in yours; source generators rely on this, for example `[GeneratedRegex]`.

**When is operator overloading appropriate?**
For value-like types where the operator's meaning is obvious and conventional, such as money, vectors, matrices, dates or big numbers, so code like `subtotal + tax` reads naturally. Operators must be public and static, comparison operators come in pairs, and overloading `==` requires overriding `Equals` and `GetHashCode`. Avoid it when the meaning would surprise readers; use a named method instead.

**What is an indexer?**
A member declared with `this[...]` that lets instances be accessed with square-bracket syntax, like arrays or dictionaries. It can take one or more parameters of any type, be overloaded, and have get and/or set accessors. It suits collection-like classes such as a menu by dish name or a seat map by row and column.
