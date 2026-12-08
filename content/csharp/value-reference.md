## struct vs class
A `struct` is a **value type**: the variable holds the data, and assignment copies it. A `class` is a **reference type**: the variable holds a reference, and assignment copies the reference.

```csharp
struct PointS { public int X; }
class  PointC { public int X; }

var a = new PointS { X = 1 }; var b = a; b.X = 9;  // a.X is still 1
var c = new PointC { X = 1 }; var d = c; d.X = 9;  // c.X is now 9
```

> **In real projects:** Small immutable values like `Money` or `Point` as structs; entities like `Customer` as classes.

## Stack vs heap
Local value-type variables usually live on the **stack** (fast, freed when the method returns). Objects of reference types live on the **heap** and are cleaned up by the garbage collector.

> **In real projects:** Knowing what allocates helps fix GC pressure in hot paths such as serializers.

## Boxing and unboxing
Boxing wraps a value type in an object on the heap; unboxing copies it back out. It costs an allocation.

```csharp
int n = 42;
object boxed = n;        // boxing
int back = (int)boxed;   // unboxing
```

> **In real projects:** Storing ints in an old non-generic ArrayList boxes every item — generics avoid it.

## ref, out, in parameters
```csharp
void Double(ref int x) => x *= 2;                    // caller's variable is changed
bool TryParse(string s, out int value) { ... }       // method must assign value
void Print(in BigStruct s) { }                       // pass by reference, read-only
int n = 5; Double(ref n);                            // n == 10
```

> **In real projects:** `int.TryParse(input, out var n)` is the everyday example.

## Nullable value types
`int?` (short for `Nullable<int>`) can hold a number or `null` — handy for optional database columns.

```csharp
int? age = null;
Console.WriteLine(age.HasValue ? age.Value : -1);
```

> **In real projects:** An optional `DateTime? ShippedAt` that stays null until the order ships.

## Equality: == vs Equals
For classes, `==` compares references by default; `Equals` can be overridden to compare values. Strings and records override both to compare content.

> **In real projects:** Two records with the same values are equal — handy for comparing DTOs in tests.

## Interview answers
- **struct vs class?** Use a struct for small, immutable, value-like data (Point, Money) without identity; use a class for everything else. Structs are copied on assignment and can't be null.
- **Boxing and why slow?** Converting a value type to `object` allocates on the heap and copies; unboxing copies back. In hot loops it creates GC pressure — generics avoid it.
- **ref vs out?** `ref` must be initialised before the call and may be read; `out` needn't be initialised, and the method must assign it.
