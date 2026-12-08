## Program structure, namespaces, top-level statements
Modern C# lets `Program.cs` start with plain statements — the compiler wraps them in a `Main` method. Namespaces group related types.

```csharp
using System;

Console.WriteLine("Hello, .NET!");

namespace Shop.Domain
{
    public class Product { }
}
```

> **In real projects:** A modern ASP.NET Core Program.cs is just top-level statements that build and run the web app.

## Built-in types, var, const, readonly
`int`, `long`, `double`, `decimal` (use for money), `bool`, `char`, `string`. `var` lets the compiler infer the type — it's still strongly typed.

```csharp
var count = 10;                 // int, decided at compile time
const double Pi = 3.14159;      // compile-time constant
public readonly DateTime Created = DateTime.UtcNow; // set once, at runtime
```

> **In real projects:** Prices use `decimal`, counters `int`, ids `Guid` or `long` — picking the wrong type causes rounding or overflow bugs.

## Operators and casting
```csharp
int a = 7, b = 2;
Console.WriteLine(a / b);        // 3 (integer division)
Console.WriteLine((double)a / b); // 3.5 (explicit cast)
object o = "hi";
if (o is string s) Console.WriteLine(s.Length); // safe type test + cast
string? name = null;
Console.WriteLine(name ?? "unknown");           // null-coalescing
```

> **In real projects:** Converting user input safely with `int.TryParse` instead of casting and crashing on "abc".

## if, switch, loops
```csharp
for (int i = 0; i < 3; i++) Console.Write(i);
foreach (var x in new[] { 1, 2, 3 }) Console.Write(x);
while (count-- > 0) { }

string size = n switch { < 10 => "small", < 100 => "medium", _ => "large" };
```

> **In real projects:** Business rules like discount tiers (gold/silver/basic) are switch statements or expressions.

## Methods, parameters, overloading
```csharp
int Add(int x, int y) => x + y;
double Add(double x, double y) => x + y;          // overload: same name, different parameters
void Greet(string name = "friend") => Console.WriteLine($"Hi {name}"); // optional parameter
Greet(name: "Asha");                                // named argument
```

> **In real projects:** A `Notify(user)` and `Notify(user, channel)` pair keeps calling code simple.

## Arrays and strings
```csharp
int[] nums = { 3, 1, 2 };
Array.Sort(nums);
int[,] grid = new int[3, 3];       // 2D array
string s = "dotnet";
Console.WriteLine(s[0]);           // 'd'
Console.WriteLine(s.ToUpper());    // "DOTNET"
```

> **In real projects:** Parsing a CSV line into fields or building an email subject.

## Interview answers
- **const vs readonly?** `const` is fixed at compile time and baked into callers; only primitives/strings. `readonly` is set once at runtime (declaration or constructor) and can hold any type.
- **What does var do?** Nothing at runtime — the compiler picks the type from the right-hand side. The variable is still statically typed.
