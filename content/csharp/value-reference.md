## Value types vs reference types: the big idea
**In plain words:** Every type in C# is either a **value type** or a **reference type**, and this decides **what gets copied** when you assign a variable or pass it to a method.
- A **value type** variable holds **the data itself**. Copying it copies the data. Examples: `int`, `double`, `decimal`, `bool`, `char`, `DateTime`, `Guid`, enums, and any `struct`.
- A **reference type** variable holds **an address (reference)** pointing to an object somewhere else in memory. Copying it copies the **address**, so both variables point to the **same object**. Examples: `class`, `string`, arrays, `List<T>`, delegates, `record` (class).

> **Real life:** A **value type** is a photocopy of a document: give a copy to a colleague, they scribble on it, and your copy is unchanged. A **reference type** is a shared Google Doc link: give the link to a colleague, they edit the doc, and you see their changes, because there's only one document.

```csharp
// VALUE type: the data is copied
int a = 10;
int b = a;          // b gets its own copy of 10
b = 99;
Console.WriteLine(a);   // 10 — unchanged

// REFERENCE type: the address is copied
var cart1 = new List<string> { "Biryani" };
var cart2 = cart1;          // both point to the SAME list
cart2.Add("Raita");
Console.WriteLine(cart1.Count);   // 2 — cart1 sees the change
```

```text
 Value type                         Reference type
 a: [ 10 ]                          cart1: [ ref ]──┐
 b: [ 99 ]   (separate copies)                      ├──► List { "Biryani", "Raita" }  (one object)
                                    cart2: [ ref ]──┘
```

### Run it: the complete program

`Main` copies an `int` and a `List`, changes the copy, and prints the original: the value type is unaffected, while the reference type changes because both variables point at the same list.

```csharp
using System;
using System.Collections.Generic;

public static class Program
{
    public static void Main()
    {
        int a = 10;
        int b = a;                                   // copies the value 10
        b = 99;
        Console.WriteLine($"int:  a = {a}, b = {b}");

        var cart1 = new List<string> { "Biryani" };
        var cart2 = cart1;                           // copies the reference: same list
        cart2.Add("Raita");
        Console.WriteLine($"List: cart1 has {cart1.Count} items [{string.Join(", ", cart1)}]; same object? {ReferenceEquals(cart1, cart2)}");
    }
}
```

**Output**

```text
int:  a = 10, b = 99
List: cart1 has 2 items [Biryani, Raita]; same object? True
```

> Remember: value types copy the **data**; reference types copy the **pointer** to shared data.

## struct vs class
**In plain words:** You create your own value types with `struct` and your own reference types with `class`.

```csharp
public struct Coordinates                    // value type
{
    public double Lat { get; }
    public double Lng { get; }
    public Coordinates(double lat, double lng) => (Lat, Lng) = (lat, lng);
}

public class Rider                           // reference type
{
    public string Name { get; set; } = "";
    public Coordinates Location { get; set; }
}

var p1 = new Coordinates(18.52, 73.85);
var p2 = p1;                                 // full copy of the two doubles

var r1 = new Rider { Name = "Imran" };
var r2 = r1;                                 // same rider object
r2.Name = "Arjun";
Console.WriteLine(r1.Name);                  // "Arjun"
```

| | `struct` (value type) | `class` (reference type) |
|---|---|---|
| Variable holds | The data | A reference to an object |
| Assignment / passing | Copies all fields | Copies the reference |
| Can be `null` | No (unless `Nullable<T>` / `T?`) | Yes |
| Inheritance | Can't inherit from other structs/classes (can implement interfaces) | Full inheritance |
| Default value | All fields zero/default | `null` |
| Memory | Inline (in the variable, array or containing object) | Separate object on the heap, cleaned by the GC |
| Best for | Small, immutable values (≤ ~16 bytes) | Almost everything else |

**Use a struct when all of these are true:** it represents a single small value (a point, money amount, colour, id), it's **immutable**, it's small, and it won't be boxed often. Microsoft's own examples: `DateTime`, `TimeSpan`, `Guid`, `KeyValuePair`.

**Make structs immutable** with `readonly struct`. A mutable struct is a classic bug source: you change a copy and wonder why the original didn't change.

```csharp
public readonly struct Money(decimal amount, string currency)
{
    public decimal Amount { get; } = amount;
    public string Currency { get; } = currency;
    public Money Add(Money other) => new(Amount + other.Amount, Currency);   // returns a NEW value
}
```

> **Watch out:** `list[0].X = 5;` doesn't compile when the list holds structs, because `list[0]` returns a **copy**. This is C# protecting you from changing a temporary copy.

### Run it: the complete program

`Main` copies a `Coordinates` struct and a `Rider` class, then adds two `Money` values. The readonly struct returns a new value and the original stays the same.

```csharp
using System;

public struct Coordinates
{
    public double Lat { get; }
    public double Lng { get; }
    public Coordinates(double lat, double lng) => (Lat, Lng) = (lat, lng);
}

public class Rider
{
    public string Name { get; set; } = "";
    public Coordinates Location { get; set; }
}

public readonly struct Money(decimal amount, string currency)
{
    public decimal Amount { get; } = amount;
    public string Currency { get; } = currency;
    public Money Add(Money other) => new(Amount + other.Amount, Currency);
}

public static class Program
{
    public static void Main()
    {
        var p1 = new Coordinates(18.52, 73.85);
        var p2 = p1;                                 // full copy of both doubles
        Console.WriteLine($"p2 = ({p2.Lat}, {p2.Lng}); equal values? {p1.Equals(p2)}");

        var r1 = new Rider { Name = "Imran", Location = p1 };
        var r2 = r1;                                 // same Rider object
        r2.Name = "Arjun";
        Console.WriteLine($"r1.Name after changing r2.Name: {r1.Name}");

        var biryani = new Money(249m, "INR");
        var total = biryani.Add(new Money(40m, "INR"));
        Console.WriteLine($"total {total.Amount} {total.Currency}; biryani still {biryani.Amount}");
    }
}
```

**Output**

```text
p2 = (18.52, 73.85); equal values? True
r1.Name after changing r2.Name: Arjun
total 289 INR; biryani still 249
```

> Remember: class by default; struct only for small, immutable value-like data.

> **In real projects:** `DateTime`, `decimal`, `Guid` and `CancellationToken` are structs; domain entities (`Order`, `Customer`), services and DTOs are classes; performance-sensitive libraries use `readonly struct` to avoid allocations.

## Stack vs heap
**In plain words:** .NET uses two main memory areas:
- The **stack**: a small, very fast area for **method calls** and their local variables. Memory is claimed when a method starts and released automatically when it returns. Last in, first out.
- The **heap** (managed heap): a big area for **objects** whose lifetime isn't tied to one method call. It's cleaned up by the **garbage collector** (GC) when nothing references an object anymore.

> **Real life:** The **stack** is a stack of plates at a buffet: you add a plate on top when you start, and take it off when you're done; very quick, very orderly. The **heap** is a warehouse: items are stored wherever there's space, and a cleaning crew (the GC) periodically removes items no one has claimed.

```csharp
void PlaceOrder()
{
    int qty = 2;                              // local value type → lives on the stack
    var order = new Order { Qty = qty };      // 'order' (the reference) is on the stack;
                                              // the Order OBJECT is on the heap
}   // method returns: stack space freed instantly; the Order object becomes garbage for the GC
```

**The common myth: "value types live on the stack, reference types on the heap."** Only half true. Value types live **where their container lives**:
- A local `int` → on the stack.
- An `int` field inside a class object → on the heap, inside that object.
- An array of `int` → on the heap (arrays are objects), stored inline.
- Reference type objects → always on the heap.

The accurate rule: **value types are stored inline; reference types are always separate heap objects reached through a reference.**

### Run it: the complete program

`Main` creates 1,000 structs and then 1,000 class objects in a loop, and asks the runtime how many heap bytes each loop allocated. Structs used as local variables live in the stack frame, so they cost the GC nothing.

```csharp
using System;

public struct PointStruct { public double X, Y; }
public class PointClass { public double X, Y; }

public static class Program
{
    static double SumStructs()
    {
        double sum = 0;
        for (int i = 0; i < 1000; i++)
        {
            var p = new PointStruct { X = i, Y = 1 };    // local struct: no heap allocation
            sum += p.X + p.Y;
        }
        return sum;
    }

    static double SumClasses()
    {
        double sum = 0;
        for (int i = 0; i < 1000; i++)
        {
            var p = new PointClass { X = i, Y = 1 };     // reference on the stack, object on the heap
            sum += p.X + p.Y;
        }
        return sum;
    }

    public static void Main()
    {
        SumStructs(); SumClasses();                      // warm up
        long before = GC.GetAllocatedBytesForCurrentThread();
        double s1 = SumStructs();
        long structBytes = GC.GetAllocatedBytesForCurrentThread() - before;

        before = GC.GetAllocatedBytesForCurrentThread();
        double s2 = SumClasses();
        long classBytes = GC.GetAllocatedBytesForCurrentThread() - before;

        Console.WriteLine($"same sums? {s1 == s2}");
        Console.WriteLine($"1000 structs: {structBytes} heap bytes");
        Console.WriteLine($"1000 class objects: more than 20,000 heap bytes? {classBytes > 20_000}");
    }
}
```

**Output**

```text
same sums? True
1000 structs: 0 heap bytes
1000 class objects: more than 20,000 heap bytes? True
```

> Remember: stack = method calls and locals, freed on return; heap = objects, freed by the GC. Value types live inside whatever contains them.

## Boxing and unboxing
**In plain words:** **Boxing** happens when a value type is treated as an `object` (or an interface): .NET allocates a new object on the heap and **copies** the value into it. **Unboxing** copies it back out.

> **Real life:** Posting a coin to someone: you can't post a loose coin, so you put it in an envelope (boxing). The recipient opens the envelope to get the coin (unboxing). Fine once; wasteful if you do it a million times.

```csharp
int count = 42;
object boxed = count;        // BOXING: heap allocation + copy
int back = (int)boxed;       // UNBOXING: type check + copy

// Hidden boxing — where it actually bites:
var list = new ArrayList();               // old non-generic collection stores 'object'
for (int i = 0; i < 1_000_000; i++) list.Add(i);   // 1,000,000 boxes → 1,000,000 heap objects

var fast = new List<int>();               // generic: stores ints directly, NO boxing
for (int i = 0; i < 1_000_000; i++) fast.Add(i);

string s = string.Format("{0}", count);   // boxes 'count' (older APIs taking object)
string s2 = $"{count}";                   // modern interpolation avoids boxing
```

**Why it's slow:** each box is a heap allocation (more GC work) plus copying; unboxing also needs a type check. In tight loops this adds up.

**How to avoid it:** use **generics** (`List<int>`, `Dictionary<string, int>`), not `ArrayList`/`Hashtable`; implement `IEquatable<T>` on structs; avoid passing structs as `object` or non-generic interfaces in hot paths.

### Run it: the complete program

`Main` boxes an `int` and shows the box is a separate copy, then fills an `ArrayList` and a `List<int>` with 100,000 numbers and compares how much memory each one allocated.

```csharp
using System;
using System.Collections;
using System.Collections.Generic;

public static class Program
{
    public static void Main()
    {
        int count = 42;
        object boxed = count;                            // BOXING: copy onto the heap
        count = 7;
        int back = (int)boxed;                           // UNBOXING: copy back out
        Console.WriteLine($"count = {count}, unboxed = {back} (the box kept its own copy)");
        try { long wrong = (long)boxed; }
        catch (InvalidCastException) { Console.WriteLine("(long)boxed -> InvalidCastException: unbox to the exact type"); }

        long before = GC.GetAllocatedBytesForCurrentThread();
        var list = new ArrayList();
        for (int i = 0; i < 100_000; i++) list.Add(i);   // 100,000 boxes
        long boxedBytes = GC.GetAllocatedBytesForCurrentThread() - before;

        before = GC.GetAllocatedBytesForCurrentThread();
        var fast = new List<int>();
        for (int i = 0; i < 100_000; i++) fast.Add(i);   // ints stored directly
        long genericBytes = GC.GetAllocatedBytesForCurrentThread() - before;

        Console.WriteLine($"ArrayList allocated more than 3x List<int>? {boxedBytes > 3 * genericBytes}");
    }
}
```

**Output**

```text
count = 7, unboxed = 42 (the box kept its own copy)
(long)boxed -> InvalidCastException: unbox to the exact type
ArrayList allocated more than 3x List<int>? True
```

> Remember: boxing = value type wrapped in a heap object. Generics exist largely to avoid it.

## Passing parameters: ref, out and in
**By default C# passes arguments by value:** the method gets a **copy of the variable**. For a value type that's a copy of the data; for a reference type, a copy of the reference (so the method can change the **object**, but not make your variable point somewhere else).

```csharp
void AddItem(List<string> cart) => cart.Add("Lassi");      // changes the shared object: caller sees it
void Replace(List<string> cart) => cart = new List<string>(); // changes only the local copy of the reference

var myCart = new List<string> { "Biryani" };
AddItem(myCart);     // myCart now has 2 items
Replace(myCart);     // myCart still has 2 items — the caller's variable wasn't touched
```

**Modifiers that change this:**

| Modifier | Meaning | Must be set before the call? | Method must assign it? |
|---|---|---|---|
| `ref` | Pass the variable itself (read and write) | Yes | No |
| `out` | Method **returns** a value through it | No | **Yes** |
| `in` | Pass by reference, **read-only** (avoids copying big structs) | Yes | Can't modify |

```csharp
// ref: the method can change the caller's variable
void ApplyDiscount(ref decimal price) => price *= 0.9m;
decimal p = 200m;
ApplyDiscount(ref p);                  // p is now 180

// out: extra return values (the TryXxx pattern)
bool TryGetEta(string orderId, out TimeSpan eta)
{
    eta = TimeSpan.FromMinutes(25);    // must be assigned before returning
    return true;
}
if (TryGetEta("A-1", out var eta)) Console.WriteLine(eta);

// in: read-only reference, useful for large structs
double Distance(in Coordinates a, in Coordinates b) => Math.Sqrt(Math.Pow(a.Lat - b.Lat, 2) + Math.Pow(a.Lng - b.Lng, 2));
```

Today, **tuples** or small records are often cleaner than several `out` parameters: `(bool found, TimeSpan eta) GetEta(...)`.

### Run it: the complete program

`Main` calls each kind of method and prints the caller's variables afterwards, which shows which calls could change them.

```csharp
using System;
using System.Collections.Generic;

public readonly struct Coordinates(double lat, double lng)
{
    public double Lat { get; } = lat;
    public double Lng { get; } = lng;
}

public static class Program
{
    static void AddItem(List<string> cart) => cart.Add("Lassi");             // changes the shared object
    static void Replace(List<string> cart) => cart = new List<string>();     // changes only the local copy
    static void ReplaceRef(ref List<string> cart) => cart = new List<string> { "Fresh cart" };
    static void ApplyDiscount(ref decimal price) => price *= 0.9m;

    static bool TryGetEta(string orderId, out TimeSpan eta)
    {
        eta = orderId.StartsWith("A") ? TimeSpan.FromMinutes(25) : TimeSpan.Zero;   // must be assigned
        return eta > TimeSpan.Zero;
    }

    static double Distance(in Coordinates a, in Coordinates b) =>             // read-only reference
        Math.Sqrt(Math.Pow(a.Lat - b.Lat, 2) + Math.Pow(a.Lng - b.Lng, 2));

    public static void Main()
    {
        var myCart = new List<string> { "Biryani" };
        AddItem(myCart);
        Console.WriteLine($"after AddItem: [{string.Join(", ", myCart)}]");
        Replace(myCart);
        Console.WriteLine($"after Replace: [{string.Join(", ", myCart)}]");
        ReplaceRef(ref myCart);
        Console.WriteLine($"after ReplaceRef(ref): [{string.Join(", ", myCart)}]");

        decimal p = 200m;
        ApplyDiscount(ref p);
        Console.WriteLine($"price after ApplyDiscount(ref p): {p:0.00}");

        if (TryGetEta("A-1", out var eta)) Console.WriteLine($"ETA for A-1: {eta.TotalMinutes} minutes");
        Console.WriteLine($"TryGetEta(\"B-9\") = {TryGetEta("B-9", out _)}");

        Console.WriteLine($"distance: {Distance(new Coordinates(0, 0), new Coordinates(3, 4))}");
    }
}
```

**Output**

```text
after AddItem: [Biryani, Lassi]
after Replace: [Biryani, Lassi]
after ReplaceRef(ref): [Fresh cart]
price after ApplyDiscount(ref p): 180.00
ETA for A-1: 25 minutes
TryGetEta("B-9") = False
distance: 5
```

> Remember: `ref` = read/write the caller's variable; `out` = method must set it (TryParse style); `in` = read-only by reference.

## Nullable value types
**In plain words:** Value types can't normally be `null` (an `int` always has a number). But sometimes "no value" is meaningful: a rating not given yet, a delivery time not known yet. **`int?`** (short for `Nullable<int>`) adds a "no value" state.

```csharp
int? rating = null;                      // customer hasn't rated yet
DateTime? deliveredAt = null;

if (rating.HasValue) Console.WriteLine(rating.Value);
int shown = rating ?? 0;                 // default when null
int safe = rating.GetValueOrDefault();   // 0 if null

// Database columns that allow NULL map to nullable types in EF Core:
public class Order
{
    public DateTime CreatedAt { get; set; }      // NOT NULL
    public DateTime? DeliveredAt { get; set; }   // NULL until delivered
}
```

**Don't confuse this with nullable reference types** (`string?`), which are a compile-time **warning** system for reference types (see *Records, pattern matching and nullability*). `int?` is a real different type (`Nullable<int>`); `string?` is the same `string` type with an annotation.

### Run it: the complete program

`Main` reads a rating before and after the customer gives one, and shows the one way to crash: reading `.Value` while it's null.

```csharp
using System;

public class Order
{
    public DateTime CreatedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }       // null until delivered
}

public static class Program
{
    static void ShowRating(int? rating) =>
        Console.WriteLine($"HasValue {rating.HasValue} | ?? 0 -> {rating ?? 0} | GetValueOrDefault() -> {rating.GetValueOrDefault()}");

    public static void Main()
    {
        int? rating = null;
        ShowRating(rating);
        try { Console.WriteLine(rating!.Value); }
        catch (InvalidOperationException e) { Console.WriteLine($".Value on null -> {e.Message}"); }

        rating = 4;
        ShowRating(rating);

        var order = new Order { CreatedAt = new DateTime(2026, 12, 14, 12, 0, 0) };
        Console.WriteLine(order.DeliveredAt is null ? "order not delivered yet" : $"delivered at {order.DeliveredAt:HH:mm}");
        order.DeliveredAt = order.CreatedAt.AddMinutes(32);
        Console.WriteLine(order.DeliveredAt is null ? "order not delivered yet" : $"delivered at {order.DeliveredAt:HH:mm}");
    }
}
```

**Output**

```text
HasValue False | ?? 0 -> 0 | GetValueOrDefault() -> 0
.Value on null -> Nullable object must have a value.
HasValue True | ?? 0 -> 4 | GetValueOrDefault() -> 4
order not delivered yet
delivered at 12:32
```

> Remember: `T?` on a value type = "might be missing"; use `HasValue`, `??` or `GetValueOrDefault()`.

## Equality: == vs Equals
**In plain words:** "Are these equal?" can mean two things:
- **Reference equality:** are these the **same object** in memory?
- **Value equality:** do they have the **same contents**?

| Type | `==` and `Equals` compare by default |
|---|---|
| Value types (`int`, structs) | Value (contents) |
| Classes | **Reference** (same object?) |
| `string` | **Value** (`==` is overloaded) |
| `record` | **Value** (generated for you) |

```csharp
var a = new Customer { Id = 1, Name = "Priya" };
var b = new Customer { Id = 1, Name = "Priya" };
Console.WriteLine(a == b);          // False — two different objects (class)
Console.WriteLine(a.Equals(b));     // False — unless Customer overrides Equals

string s1 = "biryani", s2 = new string("biryani".ToCharArray());
Console.WriteLine(s1 == s2);        // True — string compares contents

public record CustomerDto(int Id, string Name);
Console.WriteLine(new CustomerDto(1, "Priya") == new CustomerDto(1, "Priya"));   // True — records compare values

Console.WriteLine(ReferenceEquals(a, a));   // True — always checks identity
```

**To give a class value equality**, override `Equals` and `GetHashCode` together (and ideally `==`/`!=` and `IEquatable<T>`), or simply use a `record`.

> **Watch out:** if you override `Equals` but not `GetHashCode`, the object breaks inside `Dictionary` and `HashSet`: two "equal" objects land in different buckets. Always override both, using the same fields.

### Run it: the complete program

`Main` compares two identical-looking customers (a class), two strings, and two records, and prints what each comparison really checks.

```csharp
using System;

public class Customer
{
    public int Id { get; init; }
    public string Name { get; init; } = "";
}

public record CustomerDto(int Id, string Name);

public static class Program
{
    public static void Main()
    {
        var a = new Customer { Id = 1, Name = "Priya" };
        var b = new Customer { Id = 1, Name = "Priya" };
        Console.WriteLine($"class:  a == b {a == b}, a.Equals(b) {a.Equals(b)}  (compares references)");

        string s1 = "biryani", s2 = new string("biryani".ToCharArray());
        Console.WriteLine($"string: s1 == s2 {s1 == s2}, same object? {ReferenceEquals(s1, s2)}  (compares contents)");

        var d1 = new CustomerDto(1, "Priya");
        var d2 = new CustomerDto(1, "Priya");
        Console.WriteLine($"record: d1 == d2 {d1 == d2}, same object? {ReferenceEquals(d1, d2)}  (compares values)");

        Console.WriteLine($"ReferenceEquals(a, a) {ReferenceEquals(a, a)}");
    }
}
```

**Output**

```text
class:  a == b False, a.Equals(b) False  (compares references)
string: s1 == s2 True, same object? False  (compares contents)
record: d1 == d2 True, same object? False  (compares values)
ReferenceEquals(a, a) True
```

> Remember: classes compare references by default; strings and records compare values; override `Equals` + `GetHashCode` together.

## Interview answers
**struct vs class: when to use which?**
Use a class by default: it's a reference type, supports inheritance, and is passed cheaply by reference. Use a struct for small, immutable values that behave like a single value, such as a coordinate, money amount or id, where copying a few bytes is cheaper than a heap allocation; Microsoft's guidance is under ~16 bytes and rarely boxed. Structs are copied on assignment, can't inherit, and can't be null without `Nullable<T>`, so mutable or large structs cause bugs and slowdowns.

**What is boxing and why is it slow?**
Boxing converts a value type to `object` or an interface by allocating a heap object and copying the value into it; unboxing type-checks and copies it back. Each box is an allocation the GC later has to clean up, so boxing in loops, or in non-generic collections like `ArrayList`, creates many short-lived objects and extra CPU work. Generics avoid it by storing value types directly.

**ref vs out?**
Both pass the caller's variable by reference so the method can assign it. With `ref`, the variable must be initialised before the call and the method may read and change it. With `out`, it needn't be initialised, the method must assign it before returning, and it's used for extra return values, as in `int.TryParse(text, out var n)`.

**Where are value types stored: on the stack?**
Not always. Value types are stored inline wherever their container lives: local variables are typically on the stack, but a value-type field of a class lives inside that object on the heap, as do elements of an array. Reference-type objects always live on the managed heap, with references pointing to them. Captured locals in lambdas or async methods also move to the heap.

**== vs Equals?**
For classes both compare references by default, unless the class overrides them. Value types compare contents. `string` overloads `==` to compare text, and records generate value equality. `==` is resolved at compile time from the static types, while `Equals` is virtual, so with variables typed as `object` they can give different results. When implementing value equality, override `Equals` and `GetHashCode` together.
