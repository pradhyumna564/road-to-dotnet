## Generic classes and methods
```csharp
public class Box<T> { public T Value { get; set; } }
T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) >= 0 ? a : b;
var box = new Box<int> { Value = 5 };
Console.WriteLine(Max(3, 9)); // 9
```

> **In real projects:** A `Repository<T>` or `Result<T>` type is written once and reused for customers, orders and products.

## Constraints (where T : ...)
```csharp
where T : class            // reference type
where T : struct           // value type
where T : new()            // has a parameterless constructor
where T : IEntity          // implements an interface
where T : notnull
```

> **In real projects:** `where T : IEntity` lets a generic repository safely access `Id`.

## Covariance and contravariance (in/out)
- `out T` (covariant): you can use `IEnumerable<string>` where `IEnumerable<object>` is expected.
- `in T` (contravariant): you can use `Action<object>` where `Action<string>` is expected.

```csharp
IEnumerable<object> items = new List<string> { "a" };   // works because IEnumerable<out T>
```

> **In real projects:** Passing an `IEnumerable<Manager>` where `IEnumerable<Employee>` is expected just works because of `out T`.

## Generic interfaces in the BCL
`IEnumerable<T>`, `IList<T>`, `IDictionary<TKey,TValue>`, `IComparer<T>`, `IEquatable<T>`, `IRepository<T>` (your own).

> **In real projects:** IComparer<T>, IEqualityComparer<T> and IEnumerable<T> plug custom sorting and equality into framework code.

## Interview answers
- **Why generics instead of object?** Type safety at compile time, no casting, and no boxing for value types — so faster and safer.
- **in and out?** `out` = the type only comes out (return values) → covariant. `in` = it only goes in (parameters) → contravariant.
