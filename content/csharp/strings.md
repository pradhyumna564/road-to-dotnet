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
