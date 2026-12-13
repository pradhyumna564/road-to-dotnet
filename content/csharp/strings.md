## Strings are immutable
**In plain words:** A `string` in C# can **never be changed** after it's created. Every method that seems to change a string (`ToUpper`, `Replace`, `+`, `Trim`) actually **creates a new string** and leaves the original untouched.

> **Real life:** A printed restaurant menu. To fix a price, you don't scratch out the old one; you print a new menu. The old one is still the old one; anyone holding it still sees the old price.

```csharp
string name = "spice garden";
name.ToUpper();                     // creates "SPICE GARDEN" and throws it away
Console.WriteLine(name);            // "spice garden" — unchanged!

name = name.ToUpper();              // keep the new string by assigning it
Console.WriteLine(name);            // "SPICE GARDEN"
```

**Why did .NET make strings immutable?**
- **Safety:** a string passed to a method (a file path, a SQL parameter, a dictionary key) can't be changed behind your back.
- **Thread safety:** many threads can read the same string with no locks.
- **Hashing:** a string's hash code never changes, so strings are reliable `Dictionary` keys.
- **Interning:** identical string literals can safely share one object in memory.

**`string` is a reference type that behaves like a value:** it lives on the heap, but `==` compares the **text**, and since you can't modify it, sharing it is harmless.

### Run it: the complete program

`Main` calls string methods without keeping their results, then keeps them. Every "change" is really a new string object.

```csharp
using System;

public static class Program
{
    public static void Main()
    {
        string name = "spice garden";
        name.ToUpper();                                   // result thrown away
        name.Replace("spice", "masala");                  // also thrown away
        Console.WriteLine($"after calls without assigning: {name}");

        string original = name;
        name = name.ToUpper();                            // keep the new string
        Console.WriteLine($"after name = name.ToUpper(): {name}");
        Console.WriteLine($"original still: {original}; same object? {ReferenceEquals(original, name)}");
    }
}
```

**Output**

```text
after calls without assigning: spice garden
after name = name.ToUpper(): SPICE GARDEN
original still: spice garden; same object? False
```

> Remember: string methods return a **new** string; assign the result or it's lost.

## String interning
**In plain words:** .NET keeps a pool (the **intern pool**) of string literals. When your code has the same literal in several places, they all point to **one** object.

```csharp
string a = "biryani";
string b = "biryani";
Console.WriteLine(ReferenceEquals(a, b));      // True — same interned object

string c = new string("biryani".ToCharArray());   // built at run time
Console.WriteLine(ReferenceEquals(a, c));      // False — a different object…
Console.WriteLine(a == c);                     // True — …but the same text
string d = string.Intern(c);                   // look it up in the pool
Console.WriteLine(ReferenceEquals(a, d));      // True
```

You rarely need `string.Intern` yourself. The practical lesson: **always compare strings with `==` or `Equals`** (text), never by reference.
### Run it: the complete program

`Main` compares string literals, a string built at run time, and the interned copy of that string.

```csharp
using System;

public static class Program
{
    public static void Main()
    {
        string a = "biryani";
        string b = "biryani";
        Console.WriteLine($"two literals, same object? {ReferenceEquals(a, b)}");

        string c = new string("biryani".ToCharArray());  // built at run time
        Console.WriteLine($"run-time string, same object? {ReferenceEquals(a, c)}; same text? {a == c}");

        string d = string.Intern(c);
        Console.WriteLine($"string.Intern(c), same object as the literal? {ReferenceEquals(a, d)}");
    }
}
```

**Output**

```text
two literals, same object? True
run-time string, same object? False; same text? True
string.Intern(c), same object as the literal? True
```


## Building strings: + vs StringBuilder
**The problem:** because strings are immutable, building one in a loop with `+` creates a **new string every iteration**, copying everything built so far. For 10,000 items that's 10,000 strings and about 50 million characters copied: O(n²) work.

> **Real life:** Writing a long letter by rewriting the whole letter on a new sheet each time you add a sentence. **StringBuilder** is a notebook you keep writing into, and you tear out the final page at the end.

```csharp
// ❌ Slow in loops: each += allocates a new, longer string
string report = "";
foreach (var order in orders)
    report += $"{order.Id},{order.Total}\n";

// ✅ StringBuilder: one growing buffer, one final string
var sb = new StringBuilder(capacity: orders.Count * 20);   // optional capacity hint avoids resizing
foreach (var order in orders)
    sb.Append(order.Id).Append(',').Append(order.Total).AppendLine();
string csv = sb.ToString();

// ✅ Often simplest: string.Join / string.Concat
string ids = string.Join(", ", orders.Select(o => o.Id));
```

**When to use what:**

| Situation | Use |
|---|---|
| Joining a few values once | `+` or interpolation `$"..."` (the compiler optimises it) |
| Joining a collection with a separator | `string.Join` |
| Building text in a loop, or many pieces | `StringBuilder` |
| Hot paths where every allocation matters | `string.Create`, spans (advanced) |

> **Watch out:** don't overuse `StringBuilder`. For 2–5 pieces, `$"{a} {b}"` is just as fast and far more readable.

### Run it: the complete program

`Main` builds the same 2,000-line CSV with `+=` and with `StringBuilder`, checks the two results are identical, and compares how much memory each one allocated.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

public record Order(int Id, decimal Total);

public static class Program
{
    public static void Main()
    {
        var orders = Enumerable.Range(1, 2000).Select(i => new Order(i, i * 10m)).ToList();

        long before = GC.GetAllocatedBytesForCurrentThread();
        string report = "";
        foreach (var order in orders)
            report += $"{order.Id},{order.Total}\n";              // a new, longer string every time
        long plusBytes = GC.GetAllocatedBytesForCurrentThread() - before;

        before = GC.GetAllocatedBytesForCurrentThread();
        var sb = new StringBuilder(capacity: orders.Count * 12);
        foreach (var order in orders)
            sb.Append(order.Id).Append(',').Append(order.Total).Append('\n');
        string csv = sb.ToString();
        long sbBytes = GC.GetAllocatedBytesForCurrentThread() - before;

        Console.WriteLine($"same text? {report == csv}; {csv.Length} characters, first line '{csv[..csv.IndexOf('\n')]}'");
        Console.WriteLine($"+= allocated more than 20x what StringBuilder did? {plusBytes > 20 * sbBytes}");
        Console.WriteLine($"string.Join: {string.Join(", ", orders.Take(5).Select(o => o.Id))}");
    }
}
```

**Output**

```text
same text? True; 19786 characters, first line '1,10'
+= allocated more than 20x what StringBuilder did? True
string.Join: 1, 2, 3, 4, 5
```

> Remember: `+` in a loop = O(n²) copying; use `StringBuilder` or `string.Join`.

> **In real projects:** generating CSV exports, emails or reports line by line; building log messages; code generators.

## Interpolation and formatting
**In plain words:** String **interpolation** (`$"..."`) puts values straight into text, with optional **format specifiers** after a colon.

```csharp
decimal total = 1249.5m;
DateTime placedAt = new(2026, 12, 11, 19, 45, 0);
int eta = 8;

Console.WriteLine($"Total: {total:C}");                         // currency, depends on culture: ₹1,249.50
Console.WriteLine($"Total: {total:N2}");                        // 1,249.50
Console.WriteLine($"Placed: {placedAt:dd MMM yyyy, HH:mm}");    // 11 Dec 2026, 19:45
Console.WriteLine($"Rating: {4.66666:F1}");                      // 4.7
Console.WriteLine($"Order #{42:D6}");                            // Order #000042
Console.WriteLine($"|{"Biryani",-12}|{"₹249",8}|");             // alignment: left 12, right 8
Console.WriteLine($"ETA: {(eta <= 10 ? "soon" : $"{eta} min")}"); // expression inside (needs parentheses for ?:)

// Verbatim (@) and raw (""" ) strings for paths, JSON and multi-line text
string path = @"C:\exports\orders.csv";                          // backslashes are literal
string json = $$"""
    { "orderId": {{42}}, "status": "Paid" }
    """;                                                         // raw string: quotes and braces without escaping
```

**Common format specifiers:** `C` currency, `N2` number with separators and 2 decimals, `F1` fixed decimals, `P` percent, `D6` zero-padded integer, `X` hex, and custom date formats (`yyyy-MM-dd`, `HH:mm`).

> **Watch out:** `{total:C}` uses the **current culture**. On a server in the US it prints `$1,249.50`. For fixed formats, pass a culture: `total.ToString("C", new CultureInfo("en-IN"))`.

### Run it: the complete program

`Main` prints the same values with each format specifier. Its first line switches to the invariant culture so you get exactly this output on any machine; your own machine's culture may change separators and month names.

```csharp
using System;
using System.Globalization;

public static class Program
{
    public static void Main()
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;   // same output everywhere

        decimal total = 1249.5m;
        DateTime placedAt = new(2026, 12, 11, 19, 45, 0);
        int eta = 8;

        Console.WriteLine($"Total: Rs. {total:N2}");
        Console.WriteLine($"Placed: {placedAt:dd MMM yyyy, HH:mm}");
        Console.WriteLine($"Rating: {4.66666:F1}");
        Console.WriteLine($"Order #{42:D6}");
        Console.WriteLine($"|{"Biryani",-12}|{"Rs.249",8}|");
        Console.WriteLine($"ETA: {(eta <= 10 ? "soon" : $"{eta} min")}");

        string path = @"C:\exports\orders.csv";
        string json = $$"""
            { "orderId": {{42}}, "status": "Paid" }
            """;
        Console.WriteLine(path);
        Console.WriteLine(json);
        Console.WriteLine($"Share: {0.256:P1}");
    }
}
```

**Output**

```text
Total: Rs. 1,249.50
Placed: 11 Dec 2026, 19:45
Rating: 4.7
Order #000042
|Biryani     |  Rs.249|
ETA: soon
C:\exports\orders.csv
{ "orderId": 42, "status": "Paid" }
Share: 25.6 %
```

> Remember: `$"{value:format}"`; `@` for backslashes; `"""` raw strings for JSON and multi-line text.

## Comparing strings and culture
**In plain words:** Comparing text looks simple, but there are choices: **case-sensitive or not**, and **which language's rules** apply.

```csharp
string a = "BIRYANI", b = "biryani";

a == b                                                   // False (case-sensitive, ordinal)
string.Equals(a, b, StringComparison.OrdinalIgnoreCase)  // True  ✅ best for ids, codes, keys
a.Equals(b, StringComparison.OrdinalIgnoreCase)          // True
a.ToLower() == b.ToLower()                               // True, but allocates two new strings ❌

// Case-insensitive dictionary keys:
var stock = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
stock["Paneer"] = 5;
Console.WriteLine(stock["PANEER"]);                      // 5
```

| Comparison | Rules | Use for |
|---|---|---|
| `Ordinal` | Compare raw character codes; fastest | Ids, codes, file names, keys, protocols |
| `OrdinalIgnoreCase` | Same, ignoring case | Emails, usernames, headers, coupon codes |
| `CurrentCulture` | The user's language rules | Sorting text **shown to users** |
| `InvariantCulture` | Fixed, language-neutral rules | Stored/serialised data that must be stable |

> **Real life:** the famous "Turkish I problem": in Turkish, lowercase `I` is `ı` (dotless), not `i`. Code doing `input.ToLower() == "file"` breaks for Turkish users. Ordinal comparisons don't have this problem.

> **Watch out:** `StartsWith`, `EndsWith`, `IndexOf` and `CompareTo` with a string argument use **culture-sensitive** rules by default. Pass `StringComparison.Ordinal` explicitly in non-UI code.

### Run it: the complete program

`Main` compares two spellings of the same dish name in four ways, and looks up stock in a case-insensitive dictionary.

```csharp
using System;
using System.Collections.Generic;

public static class Program
{
    public static void Main()
    {
        string a = "BIRYANI", b = "biryani";
        Console.WriteLine($"a == b: {a == b}");
        Console.WriteLine($"string.Equals(a, b, OrdinalIgnoreCase): {string.Equals(a, b, StringComparison.OrdinalIgnoreCase)}");
        Console.WriteLine($"a.Equals(b, OrdinalIgnoreCase): {a.Equals(b, StringComparison.OrdinalIgnoreCase)}");
        Console.WriteLine($"a.ToLower() == b.ToLower(): {a.ToLower() == b.ToLower()} (works, but makes two new strings)");

        var stock = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        stock["Paneer"] = 5;
        Console.WriteLine($"stock[\"PANEER\"] = {stock["PANEER"]}");
        Console.WriteLine($"\"apple\".CompareTo(\"Banana\") < 0? {string.Compare("apple", "Banana", StringComparison.OrdinalIgnoreCase) < 0} (sort order, ignoring case)");
    }
}
```

**Output**

```text
a == b: False
string.Equals(a, b, OrdinalIgnoreCase): True
a.Equals(b, OrdinalIgnoreCase): True
a.ToLower() == b.ToLower(): True (works, but makes two new strings)
stock["PANEER"] = 5
"apple".CompareTo("Banana") < 0? True (sort order, ignoring case)
```

> Remember: `OrdinalIgnoreCase` for most code comparisons; culture-aware only for sorting text users see.

## Useful string methods
```csharp
string input = "  Paneer Tikka, Dal Makhani ,Naan  ";

input.Trim()                                   // "Paneer Tikka, Dal Makhani ,Naan"
input.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
                                               // ["Paneer Tikka", "Dal Makhani", "Naan"]
"Paneer Tikka".Contains("tikka", StringComparison.OrdinalIgnoreCase)   // true
"Paneer Tikka".Replace("Tikka", "Butter Masala")
"Paneer Tikka".Substring(0, 6)                 // "Paneer"   (same as "Paneer Tikka"[..6])
"Paneer Tikka".IndexOf(' ')                    // 6
string.IsNullOrWhiteSpace(input)               // the right check for "is there any text?"
"7".PadLeft(3, '0')                            // "007"
string.Join(" | ", new[] { "Veg", "Spicy" })   // "Veg | Spicy"
```
### Run it: the complete program

`Main` cleans up a messy dish list typed by a restaurant owner, using each method from the table. Brackets show exactly where each string starts and ends.

```csharp
using System;

public static class Program
{
    public static void Main()
    {
        string input = "  Paneer Tikka, Dal Makhani ,Naan  ";
        Console.WriteLine($"Trim: [{input.Trim()}]");
        var dishes = input.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        Console.WriteLine($"Split + TrimEntries: [{string.Join("] [", dishes)}]");

        string dish = "Paneer Tikka";
        Console.WriteLine($"Contains(\"tikka\", OrdinalIgnoreCase): {dish.Contains("tikka", StringComparison.OrdinalIgnoreCase)}");
        Console.WriteLine($"Replace: {dish.Replace("Tikka", "Butter Masala")}");
        Console.WriteLine($"Substring(0, 6): {dish.Substring(0, 6)}, [..6]: {dish[..6]}, IndexOf(' '): {dish.IndexOf(' ')}");
        Console.WriteLine($"IsNullOrWhiteSpace(\"   \"): {string.IsNullOrWhiteSpace("   ")}, PadLeft: {"7".PadLeft(3, '0')}");
        Console.WriteLine($"StartsWith(\"Pan\"): {dish.StartsWith("Pan")}, ToUpperInvariant: {dish.ToUpperInvariant()}");
        Console.WriteLine(string.Join(" | ", new[] { "Veg", "Spicy" }));
    }
}
```

**Output**

```text
Trim: [Paneer Tikka, Dal Makhani ,Naan]
Split + TrimEntries: [Paneer Tikka] [Dal Makhani] [Naan]
Contains("tikka", OrdinalIgnoreCase): True
Replace: Paneer Butter Masala
Substring(0, 6): Paneer, [..6]: Paneer, IndexOf(' '): 6
IsNullOrWhiteSpace("   "): True, PadLeft: 007
StartsWith("Pan"): True, ToUpperInvariant: PANEER TIKKA
Veg | Spicy
```


## Spans: parsing without allocating
**In plain words:** `Substring` and `Split` create **new strings** every time. **`ReadOnlySpan<char>`** is a lightweight **view** into part of an existing string, with no copying and no allocation. It's useful when you process a lot of text (parsing logs, CSV files, protocol messages).

> **Real life:** Instead of photocopying the paragraph you need from a book (Substring), you put a bookmark and a ruler on the page (a span): you read exactly that part of the original, with no paper used.

```csharp
// Parse "ORD-2026-000042" without creating substrings
static int ParseOrderNumber(string code)
{
    ReadOnlySpan<char> span = code.AsSpan();
    int lastDash = span.LastIndexOf('-');
    return int.Parse(span[(lastDash + 1)..]);   // int.Parse accepts a span: no substring allocated
}

// Count the fields in a big CSV line without Split
static int CountFields(ReadOnlySpan<char> line)
{
    int count = 1;
    foreach (char c in line) if (c == ',') count++;
    return count;
}
```

**Limits:** a `Span<T>` is a `ref struct`: it can only live on the stack, so it can't be stored in a class field, captured in a lambda, or used across an `await`. Use `Memory<T>` for those cases (see *Memory and garbage collection*).

### Run it: the complete program

`Main` parses order codes and counts CSV fields with spans, then shows that 1,000 parses allocated nothing on the heap.

```csharp
using System;

public static class Program
{
    static int ParseOrderNumber(string code)
    {
        ReadOnlySpan<char> span = code.AsSpan();
        int lastDash = span.LastIndexOf('-');
        return int.Parse(span[(lastDash + 1)..]);       // no substring created
    }

    static int CountFields(ReadOnlySpan<char> line)
    {
        int count = 1;
        foreach (char c in line) if (c == ',') count++;
        return count;
    }

    public static void Main()
    {
        Console.WriteLine($"ParseOrderNumber(\"ORD-2026-000042\") = {ParseOrderNumber("ORD-2026-000042")}");
        Console.WriteLine($"CountFields(\"42,Priya,Pune,,640.00\") = {CountFields("42,Priya,Pune,,640.00")}");

        ParseOrderNumber("ORD-2026-000001");             // warm up
        long before = GC.GetAllocatedBytesForCurrentThread();
        int sum = 0;
        for (int i = 0; i < 1000; i++) sum += ParseOrderNumber("ORD-2026-000042");
        long bytes = GC.GetAllocatedBytesForCurrentThread() - before;
        Console.WriteLine($"1000 parses: sum {sum}, heap bytes allocated {bytes}");
    }
}
```

**Output**

```text
ParseOrderNumber("ORD-2026-000042") = 42
CountFields("42,Priya,Pune,,640.00") = 5
1000 parses: sum 42000, heap bytes allocated 0
```

> Remember: spans are slices of existing memory: zero-copy parsing for hot paths. Don't use them everywhere; regular strings are fine for normal code.

> **In real projects:** ASP.NET Core, Kestrel and System.Text.Json are built on spans internally; app code uses them in high-volume parsers and log processors.

## Interview answers
**Why are strings immutable?**
So they're safe to share: a string passed to a method, used as a dictionary key or read by several threads can't change underneath anyone, which removes whole classes of bugs and the need for locks. It also lets the runtime intern identical literals and cache hash codes. The cost is that every modification creates a new string, which is why `StringBuilder` exists.

**When should you use StringBuilder?**
When you build a string from many pieces, especially in a loop, because concatenating with `+` copies the whole string each time, giving O(n²) work and many temporary allocations. For a handful of values, interpolation or `+` is just as efficient and more readable, and `string.Join` is ideal for joining a collection with a separator.

**How should you compare strings in C#?**
Be explicit about the comparison. For identifiers, keys, file names and protocol values, use ordinal comparison (`StringComparison.Ordinal` or `OrdinalIgnoreCase`), which is fast and culture-independent. Use culture-aware comparison only for sorting or displaying text to users. Avoid `ToLower() == ToLower()`, which allocates and has culture pitfalls such as the Turkish I.

**What is string interning?**
The runtime keeps a pool of unique string literals, so identical literals in the code refer to the same object, which saves memory. Strings created at run time aren't interned automatically but can be with `string.Intern`. It's an implementation detail; code should always compare strings by value with `==` or `Equals`.

**What is Span<T> and when would you use it?**
A stack-only struct that represents a contiguous slice of memory (part of an array, string or stack buffer) without copying it. It allows zero-allocation slicing and parsing, which matters in high-throughput code like parsers and serializers. Because it's a ref struct it can't be stored on the heap or used across `await`; `Memory<T>` covers those cases.
