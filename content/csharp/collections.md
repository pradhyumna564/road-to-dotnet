## Choosing a collection
**In plain words:** A **collection** holds many items. .NET gives you several, each built for different jobs. Picking the right one can turn an O(n) search into O(1), and is a favourite interview topic.

> **Real life:** Different storage for different needs: a **numbered shelf** (List: find by position), a **phone directory** (Dictionary: find by name), a **guest list** (HashSet: is this person invited?), a **queue at a ticket counter** (Queue: first come, first served), a **stack of plates** (Stack: last in, first out).

**Quick chooser:**

| You need to… | Use | Lookup speed |
|---|---|---|
| Keep items in order, access by index, add to the end | `List<T>` | Index O(1), search O(n) |
| Find a value by a key | `Dictionary<TKey,TValue>` | O(1) |
| Keep unique items / check "have I seen this?" | `HashSet<T>` | O(1) |
| Process items first-in-first-out | `Queue<T>` | Dequeue O(1) |
| Process items last-in-first-out (undo, backtracking) | `Stack<T>` | Pop O(1) |
| Always get the smallest/highest-priority item | `PriorityQueue<TElement,TPriority>` | Dequeue O(log n) |
| Keys kept in sorted order | `SortedDictionary` / `SortedList` | O(log n) |
| Unique items kept sorted | `SortedSet<T>` | O(log n) |
| Many inserts/removals in the middle (rare) | `LinkedList<T>` | Insert O(1) once you have the node |
| Fixed size, maximum speed | `T[]` (array) | Index O(1) |
| Share between threads | `ConcurrentDictionary`, `ConcurrentQueue`, `Channel<T>` | — |
| Never changes after creation | `ImmutableList`, `FrozenDictionary` | — |

> Remember: List for ordered items, Dictionary for lookup by key, HashSet for uniqueness. Those three cover most real code.

## List<T>
**In plain words:** A resizable array. Items stay in the order you add them; access by index is instant.

```csharp
var cart = new List<string> { "Biryani", "Raita" };
cart.Add("Gulab Jamun");                 // O(1) on average (amortised)
cart.Insert(0, "Soup");                  // O(n): shifts everything right
cart.Remove("Raita");                    // O(n): search + shift
cart.RemoveAll(i => i.StartsWith("G"));  // remove by condition
bool has = cart.Contains("Biryani");     // O(n): checks one by one
string first = cart[0];                  // O(1)
cart.Sort();                             // O(n log n)
int idx = cart.BinarySearch("Soup");     // O(log n), only on a sorted list
```

**How it grows:** a `List<T>` has an internal array with spare **capacity**. When it's full, it allocates a new array **twice as big** and copies everything. Copies are rare, so `Add` is O(1) **amortised**. If you know the size, set it upfront: `new List<Order>(capacity: 10_000)`.

> **Watch out:** `list.Contains(x)` inside a loop over another list is O(n × m). Put the items in a `HashSet<T>` first for O(1) checks.

## Dictionary<TKey, TValue>
**In plain words:** Stores **key → value** pairs and finds a value by its key almost instantly, no matter how many items there are.

```csharp
var prices = new Dictionary<string, decimal>
{
    ["Biryani"] = 249m,
    ["Naan"] = 40m
};

prices["Lassi"] = 60m;                         // add or overwrite
prices.Add("Raita", 50m);                      // add; throws if the key exists
decimal p = prices["Naan"];                    // throws KeyNotFoundException if missing

if (prices.TryGetValue("Dosa", out var dosaPrice)) Console.WriteLine(dosaPrice);   // ✅ safe lookup
decimal tea = prices.GetValueOrDefault("Tea", 20m);

foreach (var (item, price) in prices) Console.WriteLine($"{item}: {price}");     // iterate pairs

// Counting with a dictionary — a very common pattern
var counts = new Dictionary<string, int>();
foreach (var dish in orderedDishes)
    counts[dish] = counts.GetValueOrDefault(dish) + 1;
```

**How it works inside (a classic interview question):**

```text
Key "Naan" ──GetHashCode()──► 74839201 ──% bucketCount──► bucket 3 ──► entry { "Naan", 40 }
                                                                       (compare with Equals to confirm)
```

1. It calls the key's **`GetHashCode()`** to get a number.
2. It maps the number to a **bucket** (`hash % number of buckets`).
3. It stores the entry in that bucket. Two different keys landing in the same bucket is a **collision**; they're chained together and told apart with **`Equals`**.
4. Lookup repeats steps 1–2 and checks only that bucket's few entries → **O(1) on average**.
5. When it gets too full, it **resizes** (more buckets) and re-places every entry.

**Rules for keys:**
- `GetHashCode` and `Equals` must agree: equal keys **must** produce the same hash code.
- **Never mutate a key** after adding it; its hash changes and the entry becomes unfindable.
- For custom key types, use a `record` or implement `IEquatable<T>` + `GetHashCode`.
- Case-insensitive keys: `new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)`.

> **Real life:** A library where the first letter of the author's surname tells you exactly which shelf to walk to (the hash → bucket). You only search that one shelf, not the whole library.

> Remember: Dictionary = O(1) lookup by key via hash codes and buckets; use `TryGetValue`; keys must have consistent `Equals`/`GetHashCode` and never change.

## HashSet<T>
**In plain words:** A collection of **unique** items with O(1) "is it in here?" checks. It's a dictionary with keys only.

```csharp
var seenCoupons = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
if (!seenCoupons.Add(code))                   // Add returns false if it was already there
    throw new InvalidOperationException("Coupon already used in this order.");

var vegItems = new HashSet<int> { 1, 4, 7 };
var inCart = new HashSet<int> { 4, 5 };
vegItems.IntersectWith(inCart);               // {4}: set operations
// also: UnionWith, ExceptWith, IsSubsetOf, Overlaps
```

> Remember: HashSet for uniqueness and fast membership tests.

## Queue, Stack and LinkedList
```csharp
// Queue<T>: first in, first out — orders waiting for the kitchen
var kitchen = new Queue<Order>();
kitchen.Enqueue(order1);
kitchen.Enqueue(order2);
var next = kitchen.Dequeue();            // order1
kitchen.TryPeek(out var upcoming);       // look without removing

// Stack<T>: last in, first out — undo history
var undo = new Stack<CartChange>();
undo.Push(new CartChange("Added Naan"));
undo.Push(new CartChange("Removed Raita"));
var last = undo.Pop();                   // "Removed Raita"

// LinkedList<T>: nodes linked both ways
var playlist = new LinkedList<string>();
var node = playlist.AddLast("Song A");
playlist.AddAfter(node, "Song B");       // O(1) once you have the node
playlist.Remove(node);                   // O(1)
```

**List vs LinkedList:**

| Operation | `List<T>` | `LinkedList<T>` |
|---|---|---|
| Access by index | **O(1)** | O(n) (no indexer at all) |
| Add/remove at end | O(1) amortised | O(1) |
| Insert/remove in the middle | O(n) (shifting) | **O(1) if you already have the node** (O(n) to find it) |
| Memory | Compact array, CPU-cache friendly | An extra object per item + two pointers |

In practice `List<T>` wins almost always, because CPU caches love contiguous arrays. `LinkedList<T>` is useful for things like an LRU cache (paired with a dictionary pointing to nodes).

## PriorityQueue, SortedDictionary and SortedSet
```csharp
// PriorityQueue<TElement, TPriority> (.NET 6): lowest priority value comes out first
var dispatch = new PriorityQueue<string, int>();
dispatch.Enqueue("Normal order", 3);
dispatch.Enqueue("Gold member order", 1);
dispatch.Enqueue("Late order", 2);
Console.WriteLine(dispatch.Dequeue());     // "Gold member order"
// For max-first, use a reversed comparer: new PriorityQueue<string, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)))

// SortedDictionary: keys always in sorted order
var slots = new SortedDictionary<TimeOnly, int>
{
    [new TimeOnly(20, 0)] = 5,
    [new TimeOnly(19, 0)] = 2
};
foreach (var (time, free) in slots) Console.WriteLine($"{time}: {free}");   // 19:00 first

// SortedSet: unique and sorted, with range queries
var prices = new SortedSet<decimal> { 249, 40, 60, 180 };
Console.WriteLine(prices.Min);                          // 40
var midRange = prices.GetViewBetween(50m, 200m);        // 60, 180
```

`PriorityQueue` is a binary heap (see the *Heap* lesson in DSA). It doesn't support "update priority"; the usual trick is to enqueue again and skip stale entries.

## The collection interfaces
**In plain words:** Collections implement a **ladder of interfaces**, each adding abilities. Methods should ask for the **smallest** one they need.

```text
IEnumerable<T>          can be looped over (foreach, LINQ)
   └─ ICollection<T>    + Count, Add, Remove, Contains, Clear
        └─ IList<T>     + this[index], Insert, RemoveAt, IndexOf
IReadOnlyCollection<T>  Count + loop (no changes)
   └─ IReadOnlyList<T>  + this[index] (read-only)
```

```csharp
// Accepts anything loopable: List, array, HashSet, LINQ query…
decimal Total(IEnumerable<OrderLine> lines) => lines.Sum(l => l.Price * l.Qty);

// Returns a read-only view: callers can read and index, but not modify your internal list
public IReadOnlyList<OrderLine> Lines => _lines;
```

> **Watch out:** a method that takes `IEnumerable<T>` and loops over it **twice** may run an expensive query twice (see deferred execution in *LINQ*). Materialise with `.ToList()` once if you need multiple passes.

## IEnumerable vs IQueryable
**In plain words:**
- **`IEnumerable<T>`** runs your LINQ **in memory**, in C#, item by item.
- **`IQueryable<T>`** **translates** your LINQ into another language (usually **SQL**) and runs it **at the data source**.

> **Real life:** **IEnumerable:** you ask the library for every book, carry them all home, then pick out the three you want. **IQueryable:** you give the librarian your criteria; they bring back only the three books.

```csharp
// IQueryable: EF Core turns this into SQL; only matching rows come back
var expensive = await db.MenuItems                 // DbSet<MenuItem> is IQueryable<MenuItem>
    .Where(m => m.Price > 300)
    .OrderBy(m => m.Name)
    .Take(10)
    .ToListAsync();
// SQL: SELECT TOP(10) ... FROM MenuItems WHERE Price > 300 ORDER BY Name

// ❌ Accidentally switching to IEnumerable too early
IEnumerable<MenuItem> all = db.MenuItems;          // typed as IEnumerable now
var top = all.Where(m => m.Price > 300).Take(10).ToList();
// SQL: SELECT * FROM MenuItems  ← loads the WHOLE table, then filters in C# memory
```

| | `IEnumerable<T>` | `IQueryable<T>` |
|---|---|---|
| Where it runs | In memory (C#) | At the data source (SQL, etc.) |
| Lambdas become | Compiled delegates (`Func<T,bool>`) | **Expression trees** (`Expression<Func<T,bool>>`) that a provider translates |
| Can use any C# method | Yes | Only what the provider can translate |
| Use for | Lists, arrays, results already loaded | EF Core queries before execution |

> Remember: keep queries `IQueryable` until you've filtered, sorted and paged, so the **database** does the work; then call `ToListAsync()`.

> **In real projects:** the most common EF Core performance bug is calling `.ToList()` or `.AsEnumerable()` too early (or a repository returning `IEnumerable`), which pulls whole tables into memory.

## Immutable, frozen and concurrent collections
**Immutable collections** (`System.Collections.Immutable`) can't be changed; "modifying" returns a new collection that shares most of its structure. They're safe to share between threads without locks.

```csharp
ImmutableList<string> cuisines = ImmutableList.Create("Indian", "Chinese");
var more = cuisines.Add("Italian");      // new list; 'cuisines' still has 2 items
```

**Frozen collections** (.NET 8: `FrozenDictionary`, `FrozenSet`) are built once and optimised for **very fast reads**: perfect for lookup tables loaded at startup.

```csharp
FrozenDictionary<string, decimal> gstRates = new Dictionary<string, decimal>
{
    ["food"] = 0.05m, ["beverages"] = 0.18m
}.ToFrozenDictionary();
```

**Concurrent collections** (`System.Collections.Concurrent`) are designed for **many threads at once**:

```csharp
var activeRiders = new ConcurrentDictionary<string, RiderLocation>();
activeRiders.AddOrUpdate(riderId, location, (_, _) => location);     // atomic add-or-update
var ordersPerCity = new ConcurrentDictionary<string, int>();
ordersPerCity.AddOrUpdate("Pune", 1, (_, n) => n + 1);              // atomic increment-or-insert
var loc = activeRiders.GetOrAdd(riderId, _ => RiderLocation.Unknown);   // atomic get-or-create

var work = new ConcurrentQueue<Order>();     // thread-safe FIFO; see also BlockingCollection and Channel<T>
```

> **Watch out:** a normal `Dictionary` or `List` used by several threads at once (e.g. a static field in a web app) can **corrupt** itself or throw. Use concurrent collections or a lock.

> Remember: immutable = never changes (share freely); frozen = build once, read super fast; concurrent = many threads writing.

## Interview answers
**How does Dictionary work internally?**
It's a hash table. On insert it calls the key's `GetHashCode`, maps the hash to a bucket, and stores the entry there; keys that land in the same bucket are chained and told apart with `Equals`. Lookups hash the key, go straight to its bucket and compare only the few entries there, so add, remove and find are O(1) on average. When the load gets too high it resizes and rehashes all entries. Keys need consistent `Equals` and `GetHashCode` and must not change while stored.

**IEnumerable vs IQueryable?**
`IEnumerable<T>` executes queries in memory with compiled delegates, item by item. `IQueryable<T>` builds expression trees that a provider such as EF Core translates into another query language like SQL, so filtering, sorting and paging happen in the database and only the needed rows are returned. Converting to `IEnumerable` too early makes the database return everything and the filtering happen in the application.

**List vs LinkedList?**
`List<T>` is backed by a resizable array: O(1) index access and amortised O(1) appends, but O(n) inserts and removals in the middle because elements shift. `LinkedList<T>` has O(1) insertion and removal when you already hold the node, but no index access, O(n) search, and more memory per item with worse cache locality. `List<T>` is the right choice in the vast majority of cases.

**When would you use a HashSet instead of a List?**
When you need uniqueness or fast membership checks. `HashSet<T>.Contains` and `Add` are O(1) on average versus O(n) for `List<T>.Contains`, and `Add` reports whether the item was new. It also offers set operations like intersection and union. It doesn't keep insertion order or allow index access.

**Which collections are thread-safe?**
The `System.Collections.Concurrent` types (`ConcurrentDictionary`, `ConcurrentQueue`, `ConcurrentStack`, `ConcurrentBag`, `BlockingCollection`) and `Channel<T>` support concurrent readers and writers. Immutable and frozen collections are safe to read from many threads because they never change. Regular `List<T>` and `Dictionary<TKey,TValue>` are safe only for concurrent reads; any concurrent writes need a lock.
