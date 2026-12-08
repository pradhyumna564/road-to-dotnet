## List, Dictionary, HashSet
```csharp
var list = new List<int> { 3, 1 };   list.Add(2);            // ordered, index access O(1)
var map = new Dictionary<string, int> { ["a"] = 1 };
map.TryGetValue("a", out var v);                                // O(1) lookup
var seen = new HashSet<int>();  bool added = seen.Add(5);       // unique items, O(1) Contains
```

> **In real projects:** Dictionary for product lookups by SKU, HashSet to de-duplicate email addresses before a campaign.

## Queue, Stack, LinkedList
```csharp
var q = new Queue<int>(); q.Enqueue(1); q.Dequeue();   // FIFO (BFS)
var st = new Stack<int>(); st.Push(1); st.Pop();       // LIFO (DFS, brackets)
var ll = new LinkedList<int>(); ll.AddFirst(1);         // O(1) insert/remove at a known node
```

> **In real projects:** A Queue of print jobs or background tasks; a Stack for undo in an editor.

## PriorityQueue, SortedDictionary, SortedSet
```csharp
var pq = new PriorityQueue<string, int>();
pq.Enqueue("low", 5); pq.Enqueue("urgent", 1);
Console.WriteLine(pq.Dequeue());    // "urgent" (smallest priority first)
var sorted = new SortedDictionary<string, int>();   // keys kept in order, O(log n)
```

> **In real projects:** Scheduling jobs by priority, or keeping a leaderboard always sorted.

## IEnumerable, ICollection, IList
- `IEnumerable<T>`: can be looped over (foreach).
- `ICollection<T>`: + Count, Add, Remove.
- `IList<T>`: + index access.
Accept the smallest interface you need as a parameter.

> **In real projects:** Public APIs accept IEnumerable<T> so callers can pass a list, an array or a query.

## IEnumerable vs IQueryable
`IEnumerable` runs LINQ in memory. `IQueryable` builds an expression tree that EF Core turns into SQL.

```csharp
db.Orders.Where(o => o.Total > 100).ToList();            // filter runs in SQL
db.Orders.AsEnumerable().Where(o => o.Total > 100);       // loads ALL orders, filters in memory
```

> **In real projects:** Calling `.ToList()` too early on an IQueryable downloads the whole table and filters in memory — a classic slow-API bug.

## Immutable and concurrent collections
`ImmutableList<T>` can't change after creation. `ConcurrentDictionary<K,V>` and `ConcurrentQueue<T>` are safe for many threads at once.

> **In real projects:** A ConcurrentDictionary caches exchange rates that many requests read and update at once.

## Interview answers
- **How does Dictionary work?** It hashes the key (`GetHashCode`) to pick a bucket, then uses `Equals` to find the exact key. Average O(1); many collisions make it slower.
- **IEnumerable vs IQueryable?** IEnumerable executes in memory; IQueryable translates the query (e.g. to SQL) and runs it at the data source.
- **List vs LinkedList?** List: contiguous array, fast index and cache-friendly. LinkedList: O(1) insert/remove at a node you already hold, but no indexing. List wins almost always.
