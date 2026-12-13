## How a C# program runs
**In plain words:** You write C# code in `.cs` files. The **compiler** turns it into **IL** (Intermediate Language) inside a `.dll`. When the program starts, the **.NET runtime (CLR)** converts that IL into real machine code just before it runs (**JIT**, just-in-time compilation), and also manages memory for you (the garbage collector).

> **Real life:** You write a recipe in English (C#). A translator turns it into a universal shorthand (IL) that any kitchen in the world understands. Each kitchen's head chef (the CLR on Windows, Linux or Mac) reads the shorthand and cooks it the local way (machine code).

```text
 Program.cs ──(dotnet build: C# compiler)──► MyApp.dll (IL) ──(dotnet run: CLR + JIT)──► machine code running
```

**Why it matters:** the same `.dll` runs on Windows, Linux and macOS; the runtime gives you garbage collection, type safety and exceptions; and all .NET languages (C#, F#, VB) compile to the same IL, so they can use each other's libraries.

> Remember: C# → IL (compile time) → machine code (JIT, at run time), managed by the CLR.

## Program structure, namespaces and top-level statements
**In plain words:** A C# program is made of **types** (classes, structs, records, interfaces, enums) grouped into **namespaces**. Execution starts at an entry point. Since C# 9 you can skip the boilerplate and write **top-level statements**: code at the top of `Program.cs` that the compiler wraps in a hidden `Main` method.

> **Real life:** Namespaces are like folders and surnames. There can be two people named "Rahul"; `Rahul Sharma` and `Rahul Mehta` tell them apart. Two classes named `Order` can live in `QuickBite.Ordering` and `QuickBite.Billing` without clashing.

```csharp
// Program.cs — modern style (top-level statements)
using QuickBite.Menu;                              // bring a namespace into scope

var menu = new MenuService();
Console.WriteLine($"Today's special: {menu.Special()}");

// MenuService.cs
namespace QuickBite.Menu;                          // file-scoped namespace (C# 10): applies to the whole file

public class MenuService
{
    public string Special() => "Paneer Butter Masala";
}
```

```csharp
// The same program, old style: this is what the compiler generates for you
namespace QuickBite
{
    internal class Program
    {
        static void Main(string[] args)            // the entry point
        {
            Console.WriteLine("Hello");
        }
    }
}
```

**Good to know:**
- **Global usings** (`global using System.Text.Json;`) apply to the whole project; .NET projects enable common ones automatically (`<ImplicitUsings>enable</ImplicitUsings>`).
- Only **one** file per project may have top-level statements.
- `args` is still available in top-level code.

### Run it: the complete program

This is the "old style" layout written out in full: two namespaces and a `Program` class whose `Main` is the entry point. The .NET runtime calls `Main` when you start the program.

```csharp
using System;
using QuickBite.Menu;                                   // bring the namespace into scope

namespace QuickBite.Menu
{
    public class MenuService
    {
        public string Special() => "Paneer Butter Masala";
    }
}

namespace QuickBite
{
    public static class Program
    {
        public static void Main(string[] args)          // the runtime calls this first
        {
            var menu = new MenuService();
            Console.WriteLine($"Today's special: {menu.Special()}");
            Console.WriteLine($"MenuService lives in namespace {typeof(MenuService).Namespace}");
            Console.WriteLine($"command-line arguments received: {args.Length}");
        }
    }
}
```

**Output**

```text
Today's special: Paneer Butter Masala
MenuService lives in namespace QuickBite.Menu
command-line arguments received: 0
```

> Remember: namespaces group types and avoid name clashes; top-level statements are just a hidden `Main`.

> **In real projects:** Every new ASP.NET Core app's `Program.cs` uses top-level statements (`var builder = WebApplication.CreateBuilder(args); ...`), and teams use file-scoped namespaces matching the folder structure.

## Built-in types, var, const and readonly
**In plain words:** Every value in C# has a **type** that decides what it can hold and what you can do with it. C# is **statically typed**: types are checked at compile time, so many mistakes are caught before the program runs.

**The types you'll use daily:**

| Type | Holds | Example | Size |
|---|---|---|---|
| `int` | Whole numbers (±2.1 billion) | `int quantity = 3;` | 4 bytes |
| `long` | Big whole numbers | `long orderId = 9_000_000_123;` | 8 bytes |
| `double` | Decimal numbers, fast but approximate | `double lat = 18.5204;` | 8 bytes |
| `decimal` | Exact decimal numbers (**money**) | `decimal price = 249.50m;` | 16 bytes |
| `bool` | `true` / `false` | `bool isVeg = true;` | 1 byte |
| `char` | One character | `char grade = 'A';` | 2 bytes |
| `string` | Text | `string name = "Spice Garden";` | reference type |
| `DateTime` / `DateOnly` / `TimeSpan` | Dates, times, durations | `TimeSpan eta = TimeSpan.FromMinutes(25);` | struct |
| `Guid` | Globally unique id | `Guid.NewGuid()` | 16 bytes |

> **Watch out:** never use `double` or `float` for money. `0.1 + 0.2` in `double` is `0.30000000000000004`. Use `decimal` (note the `m` suffix: `19.99m`).

**`var`: let the compiler work out the type.** `var count = 5;` is **exactly** the same as `int count = 5;`. The type is fixed at compile time and can't change later; it is **not** like JavaScript's `var` or `dynamic`.

```csharp
var total = 0m;                                  // decimal
var items = new List<string>();                  // List<string>
var order = await repo.GetOrderAsync(id);        // whatever GetOrderAsync returns

// total = "hello";                              // compile error: total is a decimal forever
```

Use `var` when the type is obvious from the right-hand side; write the type when it helps the reader.

**`const` vs `readonly`: two kinds of "can't change".**

```csharp
public class DeliveryRules
{
    public const int MaxItemsPerOrder = 50;                 // compile-time constant: baked into callers' code
    public readonly TimeSpan CutoffTime;                    // set once (here or in a constructor), then fixed
    public static readonly DateTime StartedAt = DateTime.UtcNow;   // computed at run time, once

    public DeliveryRules(TimeSpan cutoff) => CutoffTime = cutoff;
}
```

| | `const` | `readonly` |
|---|---|---|
| Value known | At **compile** time (literals only) | At **run** time |
| Set where | At declaration only | Declaration or constructor |
| Types allowed | Numbers, `bool`, `char`, `string`, enums | Any type |
| Per object? | No, always static | Per instance (or `static readonly`) |
| Gotcha | Copied into other assemblies; changing it needs them rebuilt | Safe to change between versions |

> **Real life:** `const` is printed on the product box ("Weight: 500 g"). `readonly` is the delivery date stamped when the parcel is packed: decided at packing time, then never changed.

### Run it: the complete program

`Main` checks what `var` inferred, shows why money uses `decimal` and not `double`, and reads the three kinds of "fixed" values from `DeliveryRules`.

```csharp
using System;
using System.Collections.Generic;

public class DeliveryRules
{
    public const int MaxItemsPerOrder = 50;                      // compile-time constant
    public readonly TimeSpan CutoffTime;                         // fixed after the constructor
    public static readonly DateTime StartedAt = DateTime.UtcNow; // computed once at run time

    public DeliveryRules(TimeSpan cutoff) => CutoffTime = cutoff;
}

public static class Program
{
    public static void Main()
    {
        var total = 0m;
        var items = new List<string>();
        Console.WriteLine($"var total = 0m -> {total.GetType().Name}; var items -> List<{items.GetType().GetGenericArguments()[0].Name}>");

        double d = 0.1 + 0.2;
        decimal m = 0.1m + 0.2m;
        Console.WriteLine($"double 0.1 + 0.2 = {d} (== 0.3? {d == 0.3}); decimal 0.1 + 0.2 = {m} (== 0.3? {m == 0.3m})");
        Console.WriteLine($"int range: {int.MinValue} to {int.MaxValue}");

        var rules = new DeliveryRules(new TimeSpan(22, 0, 0));
        var firstRead = DeliveryRules.StartedAt;
        var secondRead = DeliveryRules.StartedAt;
        Console.WriteLine($"MaxItemsPerOrder {DeliveryRules.MaxItemsPerOrder}, cutoff {rules.CutoffTime}, StartedAt same on every read? {firstRead == secondRead}");
        // rules.CutoffTime = TimeSpan.Zero;                     // compile error: readonly
    }
}
```

**Output**

```text
var total = 0m -> Decimal; var items -> List<String>
double 0.1 + 0.2 = 0.30000000000000004 (== 0.3? False); decimal 0.1 + 0.2 = 0.3 (== 0.3? True)
int range: -2147483648 to 2147483647
MaxItemsPerOrder 50, cutoff 22:00:00, StartedAt same on every read? True
```

> Remember: `var` is still strongly typed; `decimal` for money; `const` for true constants (like π), `readonly` for values fixed after construction.

## Operators and casting
**Operators you use every day:**

| Kind | Operators | Note |
|---|---|---|
| Arithmetic | `+ - * / %` | `7 / 2` is `3` for ints; `7 / 2.0` is `3.5` |
| Comparison | `== != < > <= >=` | |
| Logical | `&& \|\| !` | `&&` and `\|\|` **short-circuit**: the right side runs only if needed |
| Null-coalescing | `??`, `??=` | `name ?? "Guest"`; `cache ??= Load();` |
| Null-conditional | `?.`, `?[]` | `order?.Customer?.Email` returns null instead of crashing |
| Ternary | `cond ? a : b` | `var label = isVeg ? "Veg" : "Non-veg";` |
| Increment | `++ --` | `i++` returns the old value, `++i` the new one |

**Casting (converting between types):**

```csharp
int qty = 3;
long big = qty;                         // implicit: always safe (no data loss)
double avg = 7 / 2;                     // 3.0 — integer division happened FIRST
double avg2 = 7 / 2.0;                  // 3.5

double rating = 4.7;
int stars = (int)rating;                // explicit cast: truncates to 4 (doesn't round)
int rounded = (int)Math.Round(rating);  // 5

int parsed = int.Parse("42");                           // throws if the text isn't a number
bool ok = int.TryParse(userInput, out int value);       // safe: returns false instead of throwing

object o = "hello";
string s1 = (string)o;                  // cast: throws InvalidCastException if it's not a string
string? s2 = o as string;               // 'as': null if it's not a string
if (o is string s3) Console.WriteLine(s3.Length);   // 'is' pattern: test and cast in one step

checked { int x = int.MaxValue; x++; }  // throws OverflowException instead of silently wrapping to negative
```

> **Watch out:** integer overflow is **silent** by default: `int.MaxValue + 1` becomes `-2147483648`. Use `long`, or `checked`, for money and counters that can grow.

### Run it: the complete program

`Main` runs each conversion and prints the result, including the two classic surprises: integer division and a cast that cuts off decimals instead of rounding.

```csharp
using System;

public static class Program
{
    public static void Main()
    {
        int qty = 3;
        long big = qty;                                       // implicit: always safe
        double avg = 7 / 2;                                   // integer division first
        double avg2 = 7 / 2.0;
        Console.WriteLine($"long big = {big}; 7 / 2 = {avg}; 7 / 2.0 = {avg2}");

        double rating = 4.7;
        Console.WriteLine($"(int)4.7 = {(int)rating}; Math.Round(4.7) = {(int)Math.Round(rating)}");

        string userInput = "abc";
        bool ok = int.TryParse(userInput, out int value);
        Console.WriteLine($"int.Parse(\"42\") = {int.Parse("42")}; TryParse(\"abc\") = {ok}, value = {value}");

        object o = 42;
        try { string s1 = (string)o; }
        catch (InvalidCastException) { Console.WriteLine("(string)o -> InvalidCastException"); }
        string? s2 = o as string;
        Console.WriteLine($"o as string -> {(s2 is null ? "null" : s2)}; o is int n -> {(o is int n ? $"true, n = {n}" : "false")}");

        int x = int.MaxValue;
        int wrapped = unchecked(x + 1);
        Console.WriteLine($"unchecked int.MaxValue + 1 = {wrapped}");
        try { checked { x++; } }
        catch (OverflowException) { Console.WriteLine("checked int.MaxValue + 1 -> OverflowException"); }
    }
}
```

**Output**

```text
long big = 3; 7 / 2 = 3; 7 / 2.0 = 3.5
(int)4.7 = 4; Math.Round(4.7) = 5
int.Parse("42") = 42; TryParse("abc") = False, value = 0
(string)o -> InvalidCastException
o as string -> null; o is int n -> true, n = 42
unchecked int.MaxValue + 1 = -2147483648
checked int.MaxValue + 1 -> OverflowException
```

> Remember: `TryParse` for user input; `is` patterns for safe casting; integer division truncates.

## Control flow: if, switch and loops
```csharp
// if / else if / else
if (order.Total >= 500m) deliveryFee = 0m;
else if (customer.IsGold) deliveryFee = 20m;
else deliveryFee = 40m;

// switch statement
switch (order.Status)
{
    case OrderStatus.Placed:
    case OrderStatus.Paid:
        Notify("Preparing your food");
        break;                                  // C# requires break (no accidental fall-through)
    case OrderStatus.OutForDelivery:
        Notify("On the way!");
        break;
    default:
        break;
}

// switch EXPRESSION (C# 8+): returns a value, much shorter
string message = order.Status switch
{
    OrderStatus.Placed or OrderStatus.Paid => "Preparing your food",
    OrderStatus.OutForDelivery             => "On the way!",
    OrderStatus.Delivered                  => "Enjoy your meal",
    _                                      => "Unknown status"       // _ = anything else
};
```

**Loops:**

| Loop | Use when | Example |
|---|---|---|
| `for` | You need the index or a counted loop | `for (int i = 0; i < items.Count; i++)` |
| `foreach` | You want each item (most common) | `foreach (var item in cart.Items)` |
| `while` | Repeat while a condition holds | `while (!queue.IsEmpty)` |
| `do … while` | Run at least once | Retry prompts |

`break` leaves the loop; `continue` skips to the next iteration.

> **Watch out:** you can't add or remove items from a `List<T>` while `foreach`-ing over it (you get `InvalidOperationException: Collection was modified`). Loop over a copy, use `RemoveAll`, or loop backwards with `for`.

### Run it: the complete program

`Main` sends three orders through the `if` chain, the `switch` statement and the `switch` expression, then runs each kind of loop once.

```csharp
using System;
using System.Collections.Generic;

public enum OrderStatus { Placed, Paid, OutForDelivery, Delivered }
public record Order(int Id, decimal Total, bool IsGoldCustomer, OrderStatus Status);

public static class Program
{
    static decimal DeliveryFee(Order order)
    {
        if (order.Total >= 500m) return 0m;
        else if (order.IsGoldCustomer) return 20m;
        else return 40m;
    }

    static void Notify(Order order)
    {
        switch (order.Status)
        {
            case OrderStatus.Placed:
            case OrderStatus.Paid:
                Console.WriteLine($"  order {order.Id}: Preparing your food");
                break;
            case OrderStatus.OutForDelivery:
                Console.WriteLine($"  order {order.Id}: On the way!");
                break;
            default:
                Console.WriteLine($"  order {order.Id}: (no notification)");
                break;
        }
    }

    static string Message(OrderStatus status) => status switch
    {
        OrderStatus.Placed or OrderStatus.Paid => "Preparing your food",
        OrderStatus.OutForDelivery => "On the way!",
        OrderStatus.Delivered => "Enjoy your meal",
        _ => "Unknown status"
    };

    public static void Main()
    {
        Order[] orders = { new(1, 650m, false, OrderStatus.Paid), new(2, 300m, true, OrderStatus.OutForDelivery), new(3, 300m, false, OrderStatus.Delivered) };
        foreach (var o in orders) Console.WriteLine($"order {o.Id}: fee {DeliveryFee(o)}, message '{Message(o.Status)}'");
        Console.WriteLine("switch statement:");
        foreach (var o in orders) Notify(o);

        var steps = new List<string>();
        for (int i = 1; i <= 3; i++) steps.Add($"for {i}");
        Console.WriteLine(string.Join("  ", steps));
        int minutes = 0;
        while (minutes < 30) minutes += 10;
        int tries = 0;
        do { tries++; } while (tries < 0);                       // a do-while body runs at least once
        Console.WriteLine($"while ended at {minutes} min; do-while ran {tries} time");
        foreach (var o in orders)
        {
            if (o.Total < 500m) continue;                         // skip
            Console.WriteLine($"first big order: {o.Id}");
            break;                                                // stop the loop
        }
    }
}
```

**Output**

```text
order 1: fee 0, message 'Preparing your food'
order 2: fee 20, message 'On the way!'
order 3: fee 40, message 'Enjoy your meal'
switch statement:
  order 1: Preparing your food
  order 2: On the way!
  order 3: (no notification)
for 1  for 2  for 3
while ended at 30 min; do-while ran 1 time
first big order: 1
```

> Remember: prefer switch **expressions** for mapping values; `foreach` for collections.

## Methods, parameters and overloading
**In plain words:** A **method** is a named block of code that can take inputs (**parameters**) and return an output. Good methods do **one** thing and have a name that says what.

```csharp
public class PriceCalculator
{
    // return type, name, parameters
    public decimal Total(decimal subtotal, decimal discountPercent = 0, bool includeTax = true)   // optional parameters
    {
        var afterDiscount = subtotal * (1 - discountPercent / 100);
        return includeTax ? afterDiscount * 1.05m : afterDiscount;
    }

    // expression-bodied method for one-liners
    public decimal Tax(decimal amount) => amount * 0.05m;

    // params: any number of arguments
    public decimal Sum(params decimal[] amounts) => amounts.Sum();
}

var calc = new PriceCalculator();
calc.Total(500m);                                    // uses defaults
calc.Total(500m, includeTax: false);                 // named argument: skip the middle one
calc.Sum(120m, 80m, 45.5m);
```

**Overloading** = several methods with the **same name** but **different parameter lists** (number or types). The compiler picks the best match.

```csharp
public void Notify(string phone, string text) { /* SMS */ }
public void Notify(Customer customer, string text) { /* push, falls back to SMS */ }
public void Notify(Customer customer, string text, Channel channel) { /* specific channel */ }
// The return type alone can't distinguish overloads.
```

**Local functions** are methods inside a method; useful for helpers only that method needs.

### Run it: the complete program

`Main` calls the calculator with default, named and `params` arguments, then calls `Notify` three ways; the compiler picks the overload from the arguments.

```csharp
using System;
using System.Linq;

public enum Channel { Sms, Push, Email }
public record Customer(string Name);

public class PriceCalculator
{
    public decimal Total(decimal subtotal, decimal discountPercent = 0, bool includeTax = true)
    {
        var afterDiscount = subtotal * (1 - discountPercent / 100);
        return includeTax ? afterDiscount * 1.05m : afterDiscount;
    }

    public decimal Tax(decimal amount) => amount * 0.05m;
    public decimal Sum(params decimal[] amounts) => amounts.Sum();
}

public class Notifier
{
    public void Notify(string phone, string text) => Console.WriteLine($"  SMS to {phone}: {text}");
    public void Notify(Customer customer, string text) => Console.WriteLine($"  push to {customer.Name}: {text}");
    public void Notify(Customer customer, string text, Channel channel) => Console.WriteLine($"  {channel} to {customer.Name}: {text}");
}

public static class Program
{
    public static void Main()
    {
        var calc = new PriceCalculator();
        Console.WriteLine($"Total(500) = {calc.Total(500m):0.00}");
        Console.WriteLine($"Total(500, includeTax: false) = {calc.Total(500m, includeTax: false):0.00}");
        Console.WriteLine($"Total(500, 10) = {calc.Total(500m, 10):0.00}");
        Console.WriteLine($"Tax(200) = {calc.Tax(200m):0.00}, Sum(120, 80, 45.5) = {calc.Sum(120m, 80m, 45.5m)}");

        var n = new Notifier();
        var priya = new Customer("Priya");
        n.Notify("98xxxxxx10", "OTP 4821");
        n.Notify(priya, "Order placed");
        n.Notify(priya, "Invoice attached", Channel.Email);
    }
}
```

**Output**

```text
Total(500) = 525.00
Total(500, includeTax: false) = 500.00
Total(500, 10) = 472.50
Tax(200) = 10.00, Sum(120, 80, 45.5) = 245.5
  SMS to 98xxxxxx10: OTP 4821
  push to Priya: Order placed
  Email to Priya: Invoice attached
```

> Remember: overloading = same name, different parameters, chosen at compile time (not the same as overriding, which is about inheritance).

## Arrays and strings, briefly
**Arrays** have a **fixed size** decided at creation; elements are accessed by index from 0.

```csharp
int[] ratings = { 5, 4, 4, 3, 5 };                 // or: new int[5]  (all zeros)
Console.WriteLine(ratings[0]);                     // 5
Console.WriteLine(ratings.Length);                 // 5
Console.WriteLine(ratings[^1]);                    // 5 — last element (index from end, C# 8)
int[] firstThree = ratings[0..3];                  // range: elements 0, 1, 2

int[,] grid = new int[3, 4];                       // 2-D (rectangular) array
int[][] jagged = { new[] { 1 }, new[] { 2, 3 } };  // array of arrays (rows can differ)

Array.Sort(ratings);
```

Need a size that changes? Use `List<T>` (see *Collections*). **Strings** have their own lesson (*Strings*): immutable, use `StringBuilder` for building in loops, compare with `StringComparison`.

### Run it: the complete program

`Main` indexes, slices and sorts an array of ratings, then fills a 2-D seat grid and a jagged array.

```csharp
using System;

public static class Program
{
    public static void Main()
    {
        int[] ratings = { 5, 4, 4, 3, 5 };
        Console.WriteLine($"ratings[0] = {ratings[0]}, Length = {ratings.Length}, ratings[^1] = {ratings[^1]}");
        int[] firstThree = ratings[0..3];
        Console.WriteLine($"ratings[0..3] = [{string.Join(", ", firstThree)}]");
        Array.Sort(ratings);
        Console.WriteLine($"sorted = [{string.Join(", ", ratings)}]");

        int[,] grid = new int[3, 4];
        grid[1, 2] = 1;
        Console.WriteLine($"grid is {grid.GetLength(0)} x {grid.GetLength(1)}, grid[1, 2] = {grid[1, 2]}, grid[0, 0] = {grid[0, 0]}");

        int[][] jagged = { new[] { 1 }, new[] { 2, 3 } };
        Console.WriteLine($"jagged rows have {jagged[0].Length} and {jagged[1].Length} items");
        try { Console.WriteLine(ratings[5]); }
        catch (IndexOutOfRangeException) { Console.WriteLine("ratings[5] -> IndexOutOfRangeException (valid indexes are 0-4)"); }
    }
}
```

**Output**

```text
ratings[0] = 5, Length = 5, ratings[^1] = 5
ratings[0..3] = [5, 4, 4]
sorted = [3, 4, 4, 5, 5]
grid is 3 x 4, grid[1, 2] = 1, grid[0, 0] = 0
jagged rows have 1 and 2 items
ratings[5] -> IndexOutOfRangeException (valid indexes are 0-4)
```

> Remember: arrays are fixed-size; `^1` is the last element; use `List<T>` when the size changes.

## Interview answers
**const vs readonly?**
`const` is a compile-time constant: the value must be a literal of a primitive type, string or enum, it's implicitly static, and the compiler copies the value into every assembly that uses it, so changing it requires recompiling callers. `readonly` fields are set at declaration or in a constructor at run time, can be any type, can differ per instance, and are read from the field, so versioning is safe. Use `const` for values that will never change, `readonly` (or `static readonly`) for everything else.

**What does var do at compile time?**
The compiler infers the variable's type from the expression on the right and emits exactly the same code as if you'd written the type. The variable stays strongly typed and can't hold another type later. It's purely a convenience for readability, unlike `dynamic`, which defers type checking to run time.

**Why use decimal instead of double for money?**
`double` stores numbers in binary floating point, so many decimal fractions like 0.1 can't be represented exactly, and small errors accumulate. `decimal` stores base-10 digits exactly (28–29 significant digits), so ₹0.10 + ₹0.20 is exactly ₹0.30. It's slower and larger, which doesn't matter for business calculations.

**What happens when an int overflows?**
By default arithmetic is unchecked, so the value silently wraps around (`int.MaxValue + 1` becomes `int.MinValue`). Wrapping code in `checked` (or enabling it for the project) throws `OverflowException` instead. Use `long` or `decimal` when values can exceed the range.

**Overloading vs optional parameters?**
Overloads are separate methods with different parameter lists, chosen at compile time; optional parameters give default values in one method. Optional values are baked into the caller at compile time, like `const`, so changing a default in a library requires callers to recompile; overloads avoid that, and also allow different implementations for different inputs.
