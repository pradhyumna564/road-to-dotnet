## record and record struct
Records are for data: value-based equality, a readable `ToString`, and immutability by default.

```csharp
public record Money(decimal Amount, string Currency);
var a = new Money(10, "INR");
var b = new Money(10, "INR");
Console.WriteLine(a == b);   // True — compares values, not references
```

## init-only and required members
```csharp
public class User
{
    public required string Email { get; init; }   // must be set, can't change later
}
var u = new User { Email = "a@b.com" };
```

## with expressions
```csharp
var c = a with { Amount = 20 };   // copy with one change
```

## Switch expressions and patterns
```csharp
string Describe(object o) => o switch
{
    int n when n < 0      => "negative",
    int n                 => $"int {n}",
    string { Length: 0 }  => "empty string",
    Money(> 1000, _)      => "big money",
    null                  => "null",
    _                     => "something else",
};
```

## Nullable reference types
With `<Nullable>enable</Nullable>`, `string` means "never null" and `string?` means "may be null". The compiler warns you before a NullReferenceException can happen.

```csharp
string? middle = null;
Console.WriteLine(middle?.Length ?? 0);
```

## Tuples and deconstruction
```csharp
(int min, int max) Range(int[] a) => (a.Min(), a.Max());
var (lo, hi) = Range(new[] { 3, 9, 1 });
```

## Interview answers
- **record vs class?** Records compare by value, are immutable by default, and give `with`, deconstruction and `ToString` for free — ideal for DTOs and value objects. Classes compare by reference and suit entities with identity and behaviour.
- **What do nullable warnings protect?** They flag places where a possibly-null value is used as non-null, catching NullReferenceExceptions at compile time.
