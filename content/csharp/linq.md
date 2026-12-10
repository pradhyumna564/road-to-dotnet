## What LINQ is
**In plain words:** **LINQ** (Language Integrated Query) lets you **filter, sort, group and transform** any collection with short, readable expressions, instead of writing loops by hand. The same syntax works on lists in memory, on databases (EF Core turns it into SQL), on XML and more.

> **Real life:** Instead of telling an assistant every step ("take the first order, check if it's from Pune, if yes write down the total, take the next one…"), you just say **what** you want: "the totals of all Pune orders, biggest first". LINQ is that kind of instruction.

```csharp
// Without LINQ: a loop, a temporary list, a manual sort
var result = new List<decimal>();
foreach (var o in orders)
    if (o.City == "Pune" && o.Status == "Delivered")
        result.Add(o.Total);
result.Sort();
result.Reverse();

// With LINQ: say what you want
var totals = orders
    .Where(o => o.City == "Pune" && o.Status == "Delivered")
    .OrderByDescending(o => o.Total)
    .Select(o => o.Total)
    .ToList();
```

**The sample data used in this lesson:**

```csharp
public record Order(int Id, string Customer, string City, string Restaurant, decimal Total, DateTime PlacedAt, List<OrderLine> Lines);
public record OrderLine(string Dish, decimal Price, int Qty);
public record Restaurant(string Name, string Cuisine, double Rating);
```

> Remember: LINQ = describe **what** you want from a collection; it works on memory and databases alike.

## Method syntax vs query syntax
LINQ has two ways to write the same query. **Method syntax** (chained methods with lambdas) is far more common in real code; **query syntax** (SQL-like keywords) reads nicely for joins and grouping.

```csharp
// Method syntax
var bigPuneOrders = orders
    .Where(o => o.City == "Pune" && o.Total > 500)
    .OrderBy(o => o.PlacedAt)
    .Select(o => new { o.Id, o.Customer, o.Total });

// Query syntax: the compiler converts it into the method calls above
var bigPuneOrders2 =
    from o in orders
    where o.City == "Pune" && o.Total > 500
    orderby o.PlacedAt
    select new { o.Id, o.Customer, o.Total };
```

Some operators (`Count`, `First`, `Take`, `Distinct`, `ToList`) exist only as methods, so you often mix: `(from o in orders where ... select o).Count()`.

> Remember: method syntax is the default; query syntax is optional sugar, handy for joins and `let`.

## Filtering and projecting: Where, Select, SelectMany
```csharp
// Where: keep items that match
var vegRestaurants = restaurants.Where(r => r.Cuisine == "Veg");

// Select: transform each item into something else (projection)
var names = restaurants.Select(r => r.Name);                              // IEnumerable<string>
var cards = restaurants.Select(r => new { r.Name, Stars = Math.Round(r.Rating) });   // anonymous type
var numbered = restaurants.Select((r, index) => $"{index + 1}. {r.Name}");          // with index

// SelectMany: flatten "a list of lists" into one list
IEnumerable<List<OrderLine>> nested = orders.Select(o => o.Lines);        // list of lists
IEnumerable<OrderLine> allLines = orders.SelectMany(o => o.Lines);        // one flat list of every line

var dishesSold = orders
    .SelectMany(o => o.Lines)
    .Select(l => l.Dish)
    .Distinct();
```

> **Real life (SelectMany):** you have 3 shopping bags, each with several items. `Select` gives you "3 bags". `SelectMany` tips all the bags onto the table: one pile of items.

> Remember: Where filters, Select transforms one-to-one, SelectMany transforms one-to-many and flattens.

## Sorting, grouping and joining
```csharp
// Sorting: OrderBy / OrderByDescending, then ThenBy for tie-breakers
var ranked = restaurants
    .OrderByDescending(r => r.Rating)
    .ThenBy(r => r.Name);

// GroupBy: bucket items by a key; each group has .Key and its items
var revenueByCity = orders
    .GroupBy(o => o.City)
    .Select(g => new { City = g.Key, Orders = g.Count(), Revenue = g.Sum(o => o.Total) })
    .OrderByDescending(x => x.Revenue);

foreach (var c in revenueByCity)
    Console.WriteLine($"{c.City}: {c.Orders} orders, ₹{c.Revenue:N0}");

// Group by two keys with an anonymous type (or tuple)
var byCityAndRestaurant = orders.GroupBy(o => new { o.City, o.Restaurant });

// CountBy / AggregateBy (.NET 9): shortcuts for common grouping
var ordersPerCity = orders.CountBy(o => o.City);          // IEnumerable<KeyValuePair<string,int>>

// Join: match items from two sequences by a key (like SQL INNER JOIN)
var withCuisine = orders.Join(
    restaurants,
    o => o.Restaurant,              // key from orders
    r => r.Name,                    // key from restaurants
    (o, r) => new { o.Id, o.Total, r.Cuisine });

// Same join in query syntax (often easier to read)
var withCuisine2 =
    from o in orders
    join r in restaurants on o.Restaurant equals r.Name
    select new { o.Id, o.Total, r.Cuisine };

// Left join (all orders, even if the restaurant is missing): GroupJoin + DefaultIfEmpty,
// or LeftJoin in .NET 10
var leftJoined =
    from o in orders
    join r in restaurants on o.Restaurant equals r.Name into matches
    from r in matches.DefaultIfEmpty()
    select new { o.Id, Cuisine = r?.Cuisine ?? "Unknown" };

// ToDictionary / ToLookup: build fast lookups
Dictionary<string, Restaurant> byName = restaurants.ToDictionary(r => r.Name);
ILookup<string, Order> ordersByCustomer = orders.ToLookup(o => o.Customer);   // one key → many orders
var priyasOrders = ordersByCustomer["Priya"];                                 // empty if none (no exception)
```

> **Watch out:** for joins **in memory**, `Join` uses a hash table internally, so it's fast. Writing `orders.Select(o => restaurants.First(r => r.Name == o.Restaurant))` is O(n × m); use `Join` or a dictionary instead.

> Remember: OrderBy + ThenBy for multi-level sorts; GroupBy then Select to summarise each group; Join or ToDictionary to combine sequences efficiently.

## Quantifiers and element operators: Any, All, First, Single
```csharp
bool anyLate     = orders.Any(o => o.PlacedAt < DateTime.Today);    // at least one? (stops at the first match)
bool hasOrders   = orders.Any();                                     // not empty? (faster than Count() > 0)
bool allPaid     = orders.All(o => o.Total > 0);                     // every one?
bool hasBiryani  = dishes.Contains("Biryani");

Order first      = orders.First(o => o.City == "Pune");              // throws if none
Order? firstOrNo = orders.FirstOrDefault(o => o.City == "Goa");      // null if none
Order only       = orders.Single(o => o.Id == 42);                   // throws if none OR more than one
Order? onlyOrNo  = orders.SingleOrDefault(o => o.Id == 99);          // null if none; throws if more than one
Order last       = orders.Last();
Order third      = orders.ElementAt(2);

Order cheapest   = orders.MinBy(o => o.Total)!;                      // the item, not just the value (.NET 6)
decimal maxTotal = orders.Max(o => o.Total);                         // just the value
```

| Method | 0 matches | 1 match | 2+ matches | Use when |
|---|---|---|---|---|
| `First` | **Throws** | Returns it | Returns the first | There must be at least one |
| `FirstOrDefault` | `null`/default | Returns it | Returns the first | There may be none |
| `Single` | **Throws** | Returns it | **Throws** | Exactly one must exist (e.g. by primary key) |
| `SingleOrDefault` | `null`/default | Returns it | **Throws** | Zero or one allowed; more is a bug |

> **Watch out:** `Single` must check that there isn't a second match, so it scans further (in SQL it fetches `TOP 2`). Use it when "more than one" would be a data bug you want to catch; otherwise `First`/`FirstOrDefault` is cheaper.

> Remember: Any for "is there?", First when order matters or one is enough, Single when duplicates would be a bug.

## Deferred vs immediate execution
**In plain words:** Most LINQ operators **don't run when you write them**. They build a **recipe** (a query) that runs only when you **iterate** it (`foreach`, `ToList()`, `Count()`, `First()`…). And it runs **again** every time you iterate.

> **Real life:** Writing a shopping list isn't shopping. Nothing happens until you go to the shop (iterate). And if you go twice, you shop twice, and you'll see whatever is on the shelves at that moment.

```csharp
var dishes = new List<string> { "Biryani", "Naan" };

var query = dishes.Where(d => d.StartsWith("B"));   // NOTHING runs yet: just a recipe

dishes.Add("Butter Chicken");                        // change the source

foreach (var d in query) Console.WriteLine(d);      // runs NOW: Biryani, Butter Chicken (sees the new item)

var snapshot = query.ToList();                       // runs immediately and stores the results
dishes.Add("Bhel");
Console.WriteLine(snapshot.Count);                   // 2 — the snapshot doesn't change
```

| Deferred (lazy): returns a query | Immediate: runs now, returns a result |
|---|---|
| `Where`, `Select`, `SelectMany`, `OrderBy`, `GroupBy`, `Join`, `Skip`, `Take`, `Distinct`, `Concat` | `ToList`, `ToArray`, `ToDictionary`, `ToHashSet`, `Count`, `Sum`, `Average`, `Min`, `Max`, `First`, `Single`, `Any`, `All`, `Contains`, `Aggregate` |

**The two classic bugs:**

```csharp
// 1. Multiple enumeration: an expensive query runs several times
IEnumerable<Order> late = orders.Where(o => IsLate(o));      // IsLate is slow, or this is a DB query
if (late.Any())                                               // runs the query
    Console.WriteLine(late.Count());                          // runs it AGAIN
foreach (var o in late) Notify(o);                            // and AGAIN
// Fix: materialise once
var lateList = orders.Where(o => IsLate(o)).ToList();

// 2. Disposed source: the query runs after the DbContext is gone
IEnumerable<Order> GetOrders()
{
    using var db = new AppDbContext();
    return db.Orders.Where(o => o.Total > 100);    // not executed yet…
}                                                   // …db disposed here
foreach (var o in GetOrders()) { }                  // 💥 ObjectDisposedException
// Fix: return db.Orders.Where(...).ToList();  (or await ToListAsync())
```

**Why deferred execution is useful:** you can build a query in steps (add filters conditionally) and nothing runs until the end, which is exactly how EF Core builds one SQL statement from several `Where` calls.

```csharp
IQueryable<Order> q = db.Orders;
if (city is not null)     q = q.Where(o => o.City == city);
if (minTotal is not null) q = q.Where(o => o.Total >= minTotal);
var page = await q.OrderByDescending(o => o.PlacedAt).Skip(skip).Take(20).ToListAsync();   // ONE SQL query
```

> Remember: LINQ queries are recipes; they run when iterated, and every time they're iterated. Call `ToList()` to run once and keep the results.

## Aggregate, Zip, Chunk, DistinctBy and friends
```csharp
// Sum / Average / Min / Max / Count
decimal revenue = orders.Sum(o => o.Total);
double avgRating = restaurants.Average(r => r.Rating);

// Aggregate: your own fold (reduce)
string menuLine = dishes.Aggregate((acc, d) => acc + ", " + d);          // "Biryani, Naan, …"
decimal withCompounding = Enumerable.Range(1, 3).Aggregate(1000m, (amt, _) => amt * 1.1m);   // seed + fold

// Zip: pair up two sequences by position
var labelled = dishes.Zip(prices, (d, p) => $"{d}: ₹{p}");

// Chunk (.NET 6): split into batches — great for bulk API calls or inserts
foreach (int[] batch in customerIds.Chunk(500))
    await notifications.SendBulkAsync(batch);

// DistinctBy / MaxBy / MinBy / UnionBy / ExceptBy (.NET 6)
var onePerRestaurant = orders.DistinctBy(o => o.Restaurant);
var bestRated = restaurants.MaxBy(r => r.Rating);

// Paging
var page3 = orders.OrderBy(o => o.Id).Skip(40).Take(20);

// Index (.NET 9): items with their position
foreach (var (i, dish) in dishes.Index()) Console.WriteLine($"{i + 1}. {dish}");

// Generators
var hours = Enumerable.Range(9, 14);          // 9..22
var zeros = Enumerable.Repeat(0, 7);
var none  = Enumerable.Empty<Order>();
```

## LINQ with EF Core: things to know
- Keep the query `IQueryable` until the end (filter, sort, page in SQL), then `ToListAsync()` (see *Collections → IEnumerable vs IQueryable*).
- **Project with `Select`** to fetch only the columns you need: `db.Orders.Select(o => new OrderSummary(o.Id, o.Total))`.
- Not every C# method can be translated to SQL; EF Core throws a clear "could not be translated" error. Rewrite the expression or switch to in-memory **after** filtering.
- Use `AsNoTracking()` for read-only queries.
- Watch for **N+1 queries**: looping over orders and touching `order.Customer` each time can issue one query per order. Use `Include` or a projection.

## Interview answers
**What is deferred execution?**
Most LINQ operators don't execute when called; they return a query object describing the work, which runs only when it's enumerated by `foreach`, `ToList`, `Count`, `First` and similar, and it runs again on every enumeration, seeing the source's current contents. This allows composing queries in steps (EF Core turns the whole chain into one SQL statement) but can cause repeated expensive work or errors if the source, such as a `DbContext`, is disposed first. Calling `ToList()` materialises the results once.

**First vs FirstOrDefault vs Single?**
`First` returns the first matching element and throws if there are none. `FirstOrDefault` returns the default value (null for reference types) instead of throwing. `Single` and `SingleOrDefault` additionally require that there's no more than one match and throw if there are several, which makes them right for lookups that must be unique, such as by primary key, at the cost of checking for a second match.

**Select vs SelectMany?**
`Select` maps each element to exactly one result, so a sequence of orders becomes a sequence of totals, or of line lists. `SelectMany` maps each element to a sequence and flattens all those sequences into one, so orders become one flat sequence of all their order lines. It's the equivalent of a nested loop or a SQL join between a parent and its children.

**Any() vs Count() > 0?**
`Any()` stops as soon as it finds one element (or one match), and in EF Core it translates to `EXISTS`, while `Count()` may enumerate the whole sequence or run a full `COUNT` in SQL. For "is there at least one?" `Any()` is clearer and usually faster; `Count()` is only needed when you need the actual number.

**How does GroupBy work, and how do you summarise groups?**
`GroupBy` buckets elements by a key and returns groupings, each with a `Key` and the elements in that bucket. You usually follow it with `Select` to compute per-group values such as `g.Count()`, `g.Sum(...)` or `g.Max(...)`, like revenue per city. In EF Core a GroupBy followed by aggregates translates to SQL `GROUP BY`; .NET 9 adds `CountBy` and `AggregateBy` shortcuts.
