## The problem generics solve
**In plain words:** **Generics** let you write a class or method **once** and use it with **any type**, while keeping full **type safety**. You write `List<T>`, and it becomes a list of `int`s, a list of `Order`s, or a list of anything, with the compiler checking you never mix them up.

> **Real life:** A lunchbox with a label slot. The box design is the same for everyone (generic), but once you write "Rice" on the label (`Box<Rice>`), the kitchen won't let anyone put soup in it. One design, many safe uses.

**Before generics (C# 1), you had two bad options:**

```csharp
// Option 1: use object — works for everything, but no safety and boxing for value types
var cart = new ArrayList();
cart.Add(new MenuItem("Biryani", 249m));
cart.Add("oops, a string");                 // compiles fine…
foreach (MenuItem item in cart) { }         // …crashes at run time: InvalidCastException

// Option 2: write a separate class per type — IntList, OrderList, MenuItemList… (copy-paste forever)
```

**With generics:**

```csharp
var cart = new List<MenuItem>();
cart.Add(new MenuItem("Biryani", 249m));
// cart.Add("oops");                        // ❌ compile error — caught immediately
foreach (var item in cart) Console.WriteLine(item.Price);   // no casting needed

var ratings = new List<int> { 5, 4, 5 };    // ints stored directly — no boxing
```

**Three benefits:**
1. **Type safety:** mistakes are compile errors, not run-time crashes.
2. **No casting:** you get the right type back.
3. **Performance:** value types (`int`, `decimal`, structs) are stored directly, without boxing.

### Run it: the complete program

`Main` runs the old `ArrayList` way (a wrong item slips in and crashes at run time) next to `List<MenuItem>`, where the same mistake can't even compile.

```csharp
using System;
using System.Collections;
using System.Collections.Generic;

public record MenuItem(string Name, decimal Price);

public static class Program
{
    public static void Main()
    {
        var oldCart = new ArrayList();
        oldCart.Add(new MenuItem("Biryani", 249m));
        oldCart.Add("oops, a string");                       // compiles fine...
        try
        {
            foreach (MenuItem item in oldCart) Console.WriteLine($"old cart: {item.Name}");
        }
        catch (InvalidCastException)
        {
            Console.WriteLine("old cart: InvalidCastException at run time");
        }

        var cart = new List<MenuItem> { new("Biryani", 249m), new("Naan", 40m) };
        // cart.Add("oops");                                 // compile error: caught before running
        foreach (var item in cart) Console.WriteLine($"new cart: {item.Name} {item.Price:0.00}");   // no casts

        var ratings = new List<int> { 5, 4, 5 };             // ints stored directly, no boxing
        Console.WriteLine($"ratings count {ratings.Count}");
    }
}
```

**Output**

```text
old cart: Biryani
old cart: InvalidCastException at run time
new cart: Biryani 249.00
new cart: Naan 40.00
ratings count 3
```

> Remember: generics = write once, use with any type, with compile-time safety and no boxing.

## Generic classes and methods
**Generic class:** put a **type parameter** (by convention `T`, or `TKey`, `TValue`, `TResult`) in angle brackets.

```csharp
// A result wrapper used by every service: success with a value, or failure with an error
public class Result<T>
{
    public bool IsSuccess { get; }
    public T? Value { get; }
    public string? Error { get; }

    private Result(bool ok, T? value, string? error) => (IsSuccess, Value, Error) = (ok, value, error);

    public static Result<T> Ok(T value) => new(true, value, null);
    public static Result<T> Fail(string error) => new(false, default, error);
}

Result<Order> placed = Result<Order>.Ok(order);
Result<decimal> price = Result<decimal>.Fail("Restaurant closed");
```

```csharp
// A simple generic cache for any key and value type
public class SimpleCache<TKey, TValue> where TKey : notnull
{
    private readonly Dictionary<TKey, (TValue Value, DateTime Expires)> _items = new();

    public void Set(TKey key, TValue value, TimeSpan ttl) => _items[key] = (value, DateTime.UtcNow + ttl);

    public bool TryGet(TKey key, out TValue? value)
    {
        if (_items.TryGetValue(key, out var entry) && entry.Expires > DateTime.UtcNow)
        {
            value = entry.Value;
            return true;
        }
        value = default;
        return false;
    }
}

var menuCache = new SimpleCache<int, Menu>();
var etaCache  = new SimpleCache<string, TimeSpan>();
```

**Generic methods:** the type parameter is on the **method**. The compiler usually **infers** `T` from the arguments, so you rarely write it.

```csharp
public static class Utils
{
    public static T MaxBy<T>(IEnumerable<T> items, Func<T, decimal> selector)
    {
        T best = default!;
        decimal bestValue = decimal.MinValue;
        foreach (var item in items)
        {
            var v = selector(item);
            if (v > bestValue) (best, bestValue) = (item, v);
        }
        return best;
    }

    public static void Swap<T>(ref T a, ref T b) => (a, b) = (b, a);
}

var priciest = Utils.MaxBy(menu.Items, i => i.Price);   // T inferred as MenuItem
int x = 1, y = 2;
Utils.Swap(ref x, ref y);                                // T inferred as int
```

**`default(T)` / `default`:** the "empty" value for any type: `null` for reference types, `0` for numbers, `false` for `bool`.

### Run it: the complete program

`Main` uses each generic type with more than one type argument: `Result<T>` for an order and a price, the cache for menus and ETAs, and `MaxBy`/`Swap` with the type inferred.

```csharp
using System;
using System.Collections.Generic;

public record MenuItem(string Name, decimal Price);

public class Result<T>
{
    public bool IsSuccess { get; }
    public T? Value { get; }
    public string? Error { get; }
    private Result(bool ok, T? value, string? error) => (IsSuccess, Value, Error) = (ok, value, error);
    public static Result<T> Ok(T value) => new(true, value, null);
    public static Result<T> Fail(string error) => new(false, default, error);
    public override string ToString() => IsSuccess ? $"Ok({Value})" : $"Fail({Error})";
}

public class SimpleCache<TKey, TValue> where TKey : notnull
{
    private readonly Dictionary<TKey, (TValue Value, DateTime Expires)> _items = new();
    public void Set(TKey key, TValue value, TimeSpan ttl) => _items[key] = (value, DateTime.UtcNow + ttl);
    public bool TryGet(TKey key, out TValue? value)
    {
        if (_items.TryGetValue(key, out var entry) && entry.Expires > DateTime.UtcNow)
        {
            value = entry.Value;
            return true;
        }
        value = default;
        return false;
    }
}

public static class Utils
{
    public static T MaxBy<T>(IEnumerable<T> items, Func<T, decimal> selector)
    {
        T best = default!;
        decimal bestValue = decimal.MinValue;
        foreach (var item in items)
        {
            var v = selector(item);
            if (v > bestValue) (best, bestValue) = (item, v);
        }
        return best;
    }
    public static void Swap<T>(ref T a, ref T b) => (a, b) = (b, a);
}

public static class Program
{
    public static void Main()
    {
        Result<string> placed = Result<string>.Ok("order A-1001");
        Result<decimal> price = Result<decimal>.Fail("Restaurant closed");
        Console.WriteLine($"{placed} | {price}");

        var menuCache = new SimpleCache<int, List<MenuItem>>();
        var etaCache = new SimpleCache<string, TimeSpan>();
        menuCache.Set(7, new List<MenuItem> { new("Dosa", 90m) }, TimeSpan.FromMinutes(5));
        etaCache.Set("order-1", TimeSpan.FromMinutes(25), TimeSpan.Zero);       // expires immediately
        Console.WriteLine($"menu 7 cached? {menuCache.TryGet(7, out var menu)} ({menu?.Count} item)");
        Console.WriteLine($"eta cached? {etaCache.TryGet("order-1", out _)} (expired)");

        var items = new[] { new MenuItem("Naan", 40m), new MenuItem("Thali", 320m), new MenuItem("Lassi", 60m) };
        Console.WriteLine($"priciest: {Utils.MaxBy(items, i => i.Price).Name}");   // T = MenuItem
        int x = 1, y = 2;
        Utils.Swap(ref x, ref y);                                                   // T = int
        string a = "left", b = "right";
        Utils.Swap(ref a, ref b);                                                   // T = string
        Console.WriteLine($"x={x} y={y} a={a} b={b}");
    }
}
```

**Output**

```text
Ok(order A-1001) | Fail(Restaurant closed)
menu 7 cached? True (1 item)
eta cached? False (expired)
priciest: Thali
x=2 y=1 a=right b=left
```

> Remember: `class Name<T>` for generic types, `Method<T>(...)` for generic methods; the compiler usually infers `T`.

> **In real projects:** `List<T>`, `Dictionary<TKey,TValue>`, `Task<T>`, `ILogger<T>`, `DbSet<T>`, `IRepository<T>`, `Result<T>` wrappers, and `IOptions<T>` for configuration.

## Constraints: where T : …
**The problem:** inside a generic method, the compiler only knows `T` is "some type", so you can only use what **every** type has (`ToString`, `Equals`). To call `.Id` or `new T()`, you must **promise** something about `T`: a **constraint**.

> **Real life:** A job advert that says "any driver" vs "drivers with a heavy-vehicle licence". The constraint narrows who can apply, and in return you know they can drive a truck.

```csharp
public interface IEntity { int Id { get; } }

// T must implement IEntity, so we can use .Id
public class InMemoryRepository<T> where T : class, IEntity
{
    private readonly Dictionary<int, T> _items = new();
    public void Add(T entity) => _items[entity.Id] = entity;        // ✅ .Id is allowed
    public T? Find(int id) => _items.GetValueOrDefault(id);
}

// T must have a parameterless constructor, so we can create one
public static T CreateDefault<T>() where T : new() => new T();

// T must be comparable, so we can compare two values
public static T Clamp<T>(T value, T min, T max) where T : IComparable<T> =>
    value.CompareTo(min) < 0 ? min : value.CompareTo(max) > 0 ? max : value;

Clamp(15, 1, 10);           // 10
Clamp("m", "a", "f");       // "f"
```

**Available constraints:**

| Constraint | Means |
|---|---|
| `where T : class` | Reference type |
| `where T : class?` | Reference type, nullable allowed |
| `where T : struct` | Non-nullable value type |
| `where T : notnull` | Any non-nullable type (common for dictionary keys) |
| `where T : new()` | Has a public parameterless constructor (must be listed last) |
| `where T : SomeBaseClass` | Is or inherits from that class |
| `where T : ISomeInterface` | Implements that interface |
| `where T : U` | Is or derives from another type parameter `U` |
| `where T : unmanaged` | A value type with no references inside (for low-level code) |
| `where T : Enum` / `Delegate` | An enum / a delegate type |

Combine several: `where T : class, IEntity, new()`.

**Generic math (C# 11 / .NET 7):** interfaces like `INumber<T>` let you write one method for every numeric type:

```csharp
public static T Sum<T>(IEnumerable<T> values) where T : INumber<T>
{
    T total = T.Zero;
    foreach (var v in values) total += v;       // + works because INumber<T> promises it
    return total;
}

Sum(new[] { 1, 2, 3 });                 // int: 6
Sum(new[] { 249.5m, 40m });             // decimal: 289.5
```

### Run it: the complete program

`Main` calls each constrained method with types that satisfy the constraint. The commented lines are the calls the compiler rejects because a type doesn't meet it.

```csharp
using System;
using System.Collections.Generic;
using System.Numerics;

public interface IEntity { int Id { get; } }
public record Restaurant(int Id, string Name) : IEntity;

public class InMemoryRepository<T> where T : class, IEntity
{
    private readonly Dictionary<int, T> _items = new();
    public void Add(T entity) => _items[entity.Id] = entity;         // .Id is allowed thanks to the constraint
    public T? Find(int id) => _items.GetValueOrDefault(id);
}

public class Settings { public int Retries { get; set; } = 3; }

public static class Program
{
    public static T CreateDefault<T>() where T : new() => new T();

    public static T Clamp<T>(T value, T min, T max) where T : IComparable<T> =>
        value.CompareTo(min) < 0 ? min : value.CompareTo(max) > 0 ? max : value;

    public static T Sum<T>(IEnumerable<T> values) where T : INumber<T>
    {
        T total = T.Zero;
        foreach (var v in values) total += v;
        return total;
    }

    public static void Main()
    {
        var repo = new InMemoryRepository<Restaurant>();
        repo.Add(new Restaurant(1, "Spice Garden"));
        Console.WriteLine($"Find(1) = {repo.Find(1)?.Name}, Find(9) = {repo.Find(9)?.Name ?? "null"}");
        // new InMemoryRepository<string>();          // compile error: string doesn't implement IEntity

        Console.WriteLine($"CreateDefault<Settings>().Retries = {CreateDefault<Settings>().Retries}");
        Console.WriteLine($"Clamp(15, 1, 10) = {Clamp(15, 1, 10)}, Clamp(\"m\", \"a\", \"f\") = {Clamp("m", "a", "f")}");
        Console.WriteLine($"Sum ints = {Sum(new[] { 1, 2, 3 })}, Sum decimals = {Sum(new[] { 249.5m, 40m })}");
        // Sum(new[] { "a", "b" });                   // compile error: string is not an INumber<string>
    }
}
```

**Output**

```text
Find(1) = Spice Garden, Find(9) = null
CreateDefault<Settings>().Retries = 3
Clamp(15, 1, 10) = 10, Clamp("m", "a", "f") = f
Sum ints = 6, Sum decimals = 289.5
```

> Remember: constraints are promises about `T` that unlock members you can use. Add only the constraints you need.

## Covariance and contravariance (in and out)
**In plain words:** These rules answer: **if `Gold` is a `Customer`, can a "thing of `Gold`" be used as a "thing of `Customer`"?** For generic **interfaces and delegates**, C# allows it in safe directions, marked with `out` and `in`.

- **Covariance (`out T`):** the type only **gives out** `T`s (returns them). Then `IEnumerable<GoldCustomer>` can be used as `IEnumerable<Customer>`: anything you read out is certainly a `Customer`.
- **Contravariance (`in T`):** the type only **takes in** `T`s (as parameters). Then an `IComparer<Customer>` can be used as an `IComparer<GoldCustomer>`: something that can compare any customers can certainly compare gold ones.

> **Real life:** **Covariance:** a fruit basket that only lets you **take** fruit out. A basket of mangoes can be handed to someone who asked for "a basket of fruit"; everything they take out is a fruit. **Contravariance:** a fruit **juicer** that **accepts** any fruit. Someone who needs "a mango juicer" can be given it, because it accepts mangoes too.

```csharp
class Customer { public string Name { get; init; } = ""; }
class GoldCustomer : Customer { }

// Covariance: IEnumerable<out T>
IEnumerable<GoldCustomer> golds = new List<GoldCustomer> { new() { Name = "Rahul" } };
IEnumerable<Customer> everyone = golds;            // ✅ allowed: you can only read from it

// Contravariance: Action<in T>, IComparer<in T>
Action<Customer> greet = c => Console.WriteLine($"Hi {c.Name}");
Action<GoldCustomer> greetGold = greet;            // ✅ allowed: greet can handle any customer

// NOT allowed: List<T> is invariant because it both takes and gives T
List<GoldCustomer> goldList = new();
// List<Customer> customers = goldList;            // ❌ compile error
// Otherwise you could do customers.Add(new Customer()) and put a non-gold customer into a gold list!
```

**Declaring your own:**

```csharp
public interface IReadRepository<out T>  { T? Get(int id); IEnumerable<T> All(); }   // only returns T
public interface IValidator<in T>        { bool IsValid(T item); }                   // only accepts T
```

**Variant in .NET:** `IEnumerable<out T>`, `IReadOnlyList<out T>`, `IQueryable<out T>`, `Func<out TResult>`, `Func<in T, out TResult>`, `Action<in T>`, `IComparer<in T>`, `IEqualityComparer<in T>`. Classes like `List<T>` are always **invariant**.

### Run it: the complete program

`Main` shows the two allowed conversions (a list of gold customers read as customers, a customer greeter used as a gold-customer greeter) and the custom `out`/`in` interfaces doing the same.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

class Customer { public string Name { get; init; } = ""; }
class GoldCustomer : Customer { }

interface IReadRepository<out T> { IEnumerable<T> All(); }          // only gives T out
interface IValidator<in T> { bool IsValid(T item); }                 // only takes T in

class GoldRepository : IReadRepository<GoldCustomer>
{
    public IEnumerable<GoldCustomer> All() => new[] { new GoldCustomer { Name = "Rahul" }, new GoldCustomer { Name = "Meera" } };
}

class NameValidator : IValidator<Customer>
{
    public bool IsValid(Customer c) => c.Name.Length > 0;
}

public static class Program
{
    public static void Main()
    {
        IEnumerable<GoldCustomer> golds = new List<GoldCustomer> { new() { Name = "Rahul" } };
        IEnumerable<Customer> everyone = golds;                       // covariance: read-only, safe
        Console.WriteLine($"everyone: {string.Join(", ", everyone.Select(c => c.Name))}");

        Action<Customer> greet = c => Console.WriteLine($"Hi {c.Name}");
        Action<GoldCustomer> greetGold = greet;                       // contravariance: greet handles any customer
        greetGold(new GoldCustomer { Name = "Meera" });

        IReadRepository<Customer> repo = new GoldRepository();        // out T
        IValidator<GoldCustomer> validator = new NameValidator();     // in T
        Console.WriteLine($"repo has {repo.All().Count()} customers, all valid? {repo.All().OfType<GoldCustomer>().All(validator.IsValid)}");

        // List<Customer> customers = new List<GoldCustomer>();       // compile error: List<T> is invariant
    }
}
```

**Output**

```text
everyone: Rahul
Hi Meera
repo has 2 customers, all valid? True
```

> Remember: `out` = only returned = covariant (child → parent allowed). `in` = only accepted = contravariant (parent → child allowed). Only interfaces and delegates can be variant.

## Generic interfaces you use every day
| Interface | What it promises | Typically implemented by |
|---|---|---|
| `IEnumerable<T>` | Can be looped over (`foreach`, LINQ) | Every collection |
| `ICollection<T>` | + `Count`, `Add`, `Remove`, `Contains` | `List<T>`, `HashSet<T>` |
| `IList<T>` | + index access `[i]`, `Insert` | `List<T>`, arrays |
| `IReadOnlyList<T>` / `IReadOnlyCollection<T>` | Read-only views | Return types for safe APIs |
| `IDictionary<TKey,TValue>` | Key-value lookup | `Dictionary<,>` |
| `IComparable<T>` | "I can compare myself to another T" (sorting) | `int`, `string`, your types |
| `IComparer<T>` | "I can compare two T's" (custom sort orders) | Custom sort classes |
| `IEquatable<T>` | Type-safe equality (no boxing for structs) | Structs, records |
| `IEqualityComparer<T>` | Custom equality for dictionaries/sets | `StringComparer.OrdinalIgnoreCase` |

```csharp
// IComparable<T>: a natural sort order
public class MenuItem(string name, decimal price) : IComparable<MenuItem>
{
    public string Name { get; } = name;
    public decimal Price { get; } = price;
    public int CompareTo(MenuItem? other) => Price.CompareTo(other?.Price);
}

// IComparer<T>: an alternative order, chosen by the caller
public class ByNameComparer : IComparer<MenuItem>
{
    public int Compare(MenuItem? x, MenuItem? y) => string.Compare(x?.Name, y?.Name, StringComparison.OrdinalIgnoreCase);
}

items.Sort();                         // by price (IComparable)
items.Sort(new ByNameComparer());     // by name (IComparer)
```

**Accept the smallest interface, return the most useful one:** a method that only loops should take `IEnumerable<T>`; a method returning data often returns `IReadOnlyList<T>` so callers can index and count but not modify.

> **Watch out:** generic type parameters on **static** members: `MyClass<int>` and `MyClass<string>` are separate types at run time, each with its **own** static fields.
### Run it: the complete program

`Main` sorts the same menu twice: once by its natural order (`IComparable<T>`, price) and once by an order the caller picks (`IComparer<T>`, name).

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public class MenuItem(string name, decimal price) : IComparable<MenuItem>
{
    public string Name { get; } = name;
    public decimal Price { get; } = price;
    public int CompareTo(MenuItem? other) => Price.CompareTo(other?.Price);    // natural order: price
    public override string ToString() => $"{Name} {Price:0}";
}

public class ByNameComparer : IComparer<MenuItem>
{
    public int Compare(MenuItem? x, MenuItem? y) => string.Compare(x?.Name, y?.Name, StringComparison.OrdinalIgnoreCase);
}

public static class Program
{
    public static void Main()
    {
        var items = new List<MenuItem> { new("thali", 320m), new("Biryani", 249m), new("naan", 40m), new("Dosa", 90m) };

        items.Sort();                                  // uses IComparable<MenuItem>
        Console.WriteLine($"by price: {string.Join(", ", items)}");

        items.Sort(new ByNameComparer());              // uses the IComparer the caller passed
        Console.WriteLine($"by name:  {string.Join(", ", items)}");

        Console.WriteLine($"cheapest via Min(): {items.Min()}");   // LINQ uses IComparable too
    }
}
```

**Output**

```text
by price: naan 40, Dosa 90, Biryani 249, thali 320
by name:  Biryani 249, Dosa 90, naan 40, thali 320
cheapest via Min(): naan 40
```


## Interview answers
**Why generics instead of object?**
Generics keep type safety: the compiler checks that a `List<Order>` only holds orders, so errors are caught at compile time instead of as `InvalidCastException`s at run time, and no casting is needed. They also avoid boxing, because value types are stored directly rather than wrapped as objects, and they remove the need to duplicate code per type. The runtime creates specialised code for value-type arguments, so they're fast.

**What do in and out mean on generic interfaces?**
They declare variance. `out T` (covariance) means the interface only returns `T`, so `IEnumerable<GoldCustomer>` can be used where `IEnumerable<Customer>` is expected. `in T` (contravariance) means it only accepts `T`, so an `IComparer<Customer>` can be used as an `IComparer<GoldCustomer>`. Types that both accept and return `T`, like `List<T>`, must be invariant to stay type-safe, and only interfaces and delegates can be variant.

**What are generic constraints and why use them?**
Constraints such as `where T : IEntity`, `class`, `struct`, `new()` or `INumber<T>` restrict which types can be used for `T`. In return, the compiler lets the generic code use the members those constraints guarantee, such as an `Id` property, a parameterless constructor or arithmetic operators. They also document intent and produce clear compile errors when callers use an unsuitable type.

**What is default(T)?**
The default value of the type parameter: `null` for reference types, zero for numeric types, `false` for `bool`, and an all-zero struct for other value types. It's used when generic code needs a placeholder value, such as returning "not found" from a `TryGet` method.

**Does each generic instantiation get its own code?**
For reference-type arguments, the runtime shares one compiled implementation, since all references are the same size. For each distinct value-type argument, it generates specialised native code, which is why `List<int>` avoids boxing and is fast. Static fields are separate for each closed generic type, such as `Cache<int>` and `Cache<string>`.
