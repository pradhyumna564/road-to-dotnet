## record and record struct
Records are for data: value-based equality, a readable `ToString`, and immutability by default.

```csharp
public record Money(decimal Amount, string Currency);
var a = new Money(10, "INR");
var b = new Money(10, "INR");
Console.WriteLine(a == b);   // True — compares values, not references
```

> **In real projects:** DTOs and commands like `record CreateOrder(int CustomerId, decimal Total)` with value equality for free.

## init-only and required members
```csharp
public class User
{
    public required string Email { get; init; }   // must be set, can't change later
}
var u = new User { Email = "a@b.com" };
```

> **In real projects:** Config and request models that must be fully set when created and can't change afterwards.

## with expressions
```csharp
var c = a with { Amount = 20 };   // copy with one change
```

> **In real projects:** Creating a modified copy of an immutable state object, e.g. in Redux-style Blazor state.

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

> **In real projects:** Shipping cost rules by country and weight in one readable expression.

## Nullable reference types
With `<Nullable>enable</Nullable>`, `string` means "never null" and `string?` means "may be null". The compiler warns you before a NullReferenceException can happen.

```csharp
string? middle = null;
Console.WriteLine(middle?.Length ?? 0);
```

> **In real projects:** The compiler warns before a NullReferenceException reaches production.

## Tuples and deconstruction
```csharp
(int min, int max) Range(int[] a) => (a.Min(), a.Max());
var (lo, hi) = Range(new[] { 3, 9, 1 });
```

> **In real projects:** Returning `(bool ok, string error)` from a small validation helper.

## Interview answers
- **record vs class?** Records compare by value, are immutable by default, and give `with`, deconstruction and `ToString` for free — ideal for DTOs and value objects. Classes compare by reference and suit entities with identity and behaviour.
- **What do nullable warnings protect?** They flag places where a possibly-null value is used as non-null, catching NullReferenceExceptions at compile time.
