## yield return and iterators
```csharp
IEnumerable<int> Evens(int max)
{
    for (int i = 0; i <= max; i += 2) yield return i;   // produced one at a time, lazily
}
```

> **In real projects:** Reading a huge log file line by line lazily instead of loading it all into memory.

## Extension methods
```csharp
public static class StringExt
{
    public static bool IsBlank(this string? s) => string.IsNullOrWhiteSpace(s);
}
"  ".IsBlank();   // true — looks like an instance method
```
LINQ is built entirely from extension methods on `IEnumerable<T>`.

> **In real projects:** `builder.Services.AddMyFeature()` and LINQ itself are extension methods — they keep Program.cs tidy.

## Partial classes and methods
A class split across files — common with generated code (EF scaffolding, source generators).

> **In real projects:** Source generators and designers (EF scaffolding, WinForms) generate one half of a class while you write the other.

## Operator overloading
```csharp
public record Money(decimal Amount)
{
    public static Money operator +(Money a, Money b) => new(a.Amount + b.Amount);
}
```

> **In real projects:** A `Money` type supporting `+` and `==` makes pricing code read naturally and prevents mixing currencies.

## Indexers
```csharp
public class Matrix
{
    private readonly int[,] _d = new int[3, 3];
    public int this[int r, int c] { get => _d[r, c]; set => _d[r, c] = value; }
}
```

> **In real projects:** A settings or matrix class exposing `config["Smtp:Host"]` style access.

## Interview answers
- **How does yield return work?** The compiler builds a state machine implementing `IEnumerator`. Each `MoveNext()` runs until the next `yield return`, so values are produced lazily on demand.
