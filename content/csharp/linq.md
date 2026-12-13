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

### Run it: the complete program

`Main` answers the same question ("totals of delivered Pune orders, biggest first") with a loop and with LINQ. Every LINQ program in this lesson uses the same `Data` class: 6 orders and 4 restaurants.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);

public record Order(int Id, string Customer, string City, string Restaurant, string Status, DateTime PlacedAt, List<OrderLine> Lines)
{
    public decimal Total => Lines.Sum(l => l.Price * l.Qty);
}

public record Restaurant(string Name, string Cuisine, double Rating);

public static class Data                                   // the same sample data in every program
{
    public static readonly List<Restaurant> Restaurants =
    [
        new("Spice Garden", "North Indian", 4.5), new("Dosa Plaza", "South Indian", 4.2),
        new("Green Leaf", "Veg", 4.7), new("Wok Express", "Chinese", 3.9),
    ];

    public static readonly List<Order> Orders =
    [
        new(1, "Priya", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 1, 12, 30, 0), [new("Biryani", 249m, 2), new("Naan", 40m, 2)]),
        new(2, "Rahul", "Mumbai", "Dosa Plaza",   "Delivered", new(2026, 12, 1, 13, 10, 0), [new("Masala Dosa", 120m, 2)]),
        new(3, "Priya", "Pune",   "Green Leaf",   "Cancelled", new(2026, 12, 1, 19, 45, 0), [new("Paneer Wrap", 180m, 1)]),
        new(4, "Anita", "Pune",   "Wok Express",  "Delivered", new(2026, 12, 1, 20, 5, 0),  [new("Hakka Noodles", 210m, 1), new("Spring Roll", 150m, 1)]),
        new(5, "Rahul", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 2, 12, 0, 0),  [new("Biryani", 249m, 3)]),
        new(6, "Meera", "Delhi",  "Pizza Hub",    "Delivered", new(2026, 12, 2, 21, 0, 0),  [new("Margherita", 399m, 1)]),
    ];
}

public static class Program
{
    public static void Main()
    {
        var orders = Data.Orders;

        var result = new List<decimal>();                     // without LINQ
        foreach (var o in orders)
            if (o.City == "Pune" && o.Status == "Delivered")
                result.Add(o.Total);
        result.Sort();
        result.Reverse();

        var totals = orders                                   // with LINQ
            .Where(o => o.City == "Pune" && o.Status == "Delivered")
            .OrderByDescending(o => o.Total)
            .Select(o => o.Total)
            .ToList();

        Console.WriteLine($"loop: {string.Join(", ", result)}");
        Console.WriteLine($"LINQ: {string.Join(", ", totals)}");
    }
}
```

**Output**

```text
loop: 747, 578, 360
LINQ: 747, 578, 360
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

### Run it: the complete program

`Main` runs the same query in both syntaxes and checks that they return the same results.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);

public record Order(int Id, string Customer, string City, string Restaurant, string Status, DateTime PlacedAt, List<OrderLine> Lines)
{
    public decimal Total => Lines.Sum(l => l.Price * l.Qty);
}

public record Restaurant(string Name, string Cuisine, double Rating);

public static class Data                                   // the same sample data in every program
{
    public static readonly List<Restaurant> Restaurants =
    [
        new("Spice Garden", "North Indian", 4.5), new("Dosa Plaza", "South Indian", 4.2),
        new("Green Leaf", "Veg", 4.7), new("Wok Express", "Chinese", 3.9),
    ];

    public static readonly List<Order> Orders =
    [
        new(1, "Priya", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 1, 12, 30, 0), [new("Biryani", 249m, 2), new("Naan", 40m, 2)]),
        new(2, "Rahul", "Mumbai", "Dosa Plaza",   "Delivered", new(2026, 12, 1, 13, 10, 0), [new("Masala Dosa", 120m, 2)]),
        new(3, "Priya", "Pune",   "Green Leaf",   "Cancelled", new(2026, 12, 1, 19, 45, 0), [new("Paneer Wrap", 180m, 1)]),
        new(4, "Anita", "Pune",   "Wok Express",  "Delivered", new(2026, 12, 1, 20, 5, 0),  [new("Hakka Noodles", 210m, 1), new("Spring Roll", 150m, 1)]),
        new(5, "Rahul", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 2, 12, 0, 0),  [new("Biryani", 249m, 3)]),
        new(6, "Meera", "Delhi",  "Pizza Hub",    "Delivered", new(2026, 12, 2, 21, 0, 0),  [new("Margherita", 399m, 1)]),
    ];
}

public static class Program
{
    public static void Main()
    {
        var orders = Data.Orders;

        var bigPuneOrders = orders
            .Where(o => o.City == "Pune" && o.Total > 500)
            .OrderBy(o => o.PlacedAt)
            .Select(o => new { o.Id, o.Customer, o.Total });

        var bigPuneOrders2 =
            from o in orders
            where o.City == "Pune" && o.Total > 500
            orderby o.PlacedAt
            select new { o.Id, o.Customer, o.Total };

        foreach (var o in bigPuneOrders) Console.WriteLine(o);
        Console.WriteLine($"same results? {bigPuneOrders.SequenceEqual(bigPuneOrders2)}");
    }
}
```

**Output**

```text
{ Id = 1, Customer = Priya, Total = 578 }
{ Id = 5, Customer = Rahul, Total = 747 }
same results? True
```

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

### Run it: the complete program

`Main` runs `Where`, the three forms of `Select`, and `SelectMany` on the sample data. Watch the count change when `SelectMany` flattens the lists.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);

public record Order(int Id, string Customer, string City, string Restaurant, string Status, DateTime PlacedAt, List<OrderLine> Lines)
{
    public decimal Total => Lines.Sum(l => l.Price * l.Qty);
}

public record Restaurant(string Name, string Cuisine, double Rating);

public static class Data                                   // the same sample data in every program
{
    public static readonly List<Restaurant> Restaurants =
    [
        new("Spice Garden", "North Indian", 4.5), new("Dosa Plaza", "South Indian", 4.2),
        new("Green Leaf", "Veg", 4.7), new("Wok Express", "Chinese", 3.9),
    ];

    public static readonly List<Order> Orders =
    [
        new(1, "Priya", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 1, 12, 30, 0), [new("Biryani", 249m, 2), new("Naan", 40m, 2)]),
        new(2, "Rahul", "Mumbai", "Dosa Plaza",   "Delivered", new(2026, 12, 1, 13, 10, 0), [new("Masala Dosa", 120m, 2)]),
        new(3, "Priya", "Pune",   "Green Leaf",   "Cancelled", new(2026, 12, 1, 19, 45, 0), [new("Paneer Wrap", 180m, 1)]),
        new(4, "Anita", "Pune",   "Wok Express",  "Delivered", new(2026, 12, 1, 20, 5, 0),  [new("Hakka Noodles", 210m, 1), new("Spring Roll", 150m, 1)]),
        new(5, "Rahul", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 2, 12, 0, 0),  [new("Biryani", 249m, 3)]),
        new(6, "Meera", "Delhi",  "Pizza Hub",    "Delivered", new(2026, 12, 2, 21, 0, 0),  [new("Margherita", 399m, 1)]),
    ];
}

public static class Program
{
    public static void Main()
    {
        var orders = Data.Orders;
        var restaurants = Data.Restaurants;

        Console.WriteLine($"Where veg: {string.Join(", ", restaurants.Where(r => r.Cuisine == "Veg").Select(r => r.Name))}");
        Console.WriteLine($"Select names: {string.Join(", ", restaurants.Select(r => r.Name))}");
        var cards = restaurants.Select(r => new { r.Name, Stars = Math.Round(r.Rating, MidpointRounding.AwayFromZero) });
        Console.WriteLine($"Select anonymous: {cards.First()}");
        Console.WriteLine($"Select with index: {string.Join(" | ", restaurants.Select((r, index) => $"{index + 1}. {r.Name}"))}");

        IEnumerable<List<OrderLine>> nested = orders.Select(o => o.Lines);
        IEnumerable<OrderLine> allLines = orders.SelectMany(o => o.Lines);
        Console.WriteLine($"Select gives {nested.Count()} lists; SelectMany gives {allLines.Count()} lines");

        var dishesSold = orders.SelectMany(o => o.Lines).Select(l => l.Dish).Distinct();
        Console.WriteLine($"dishes sold: {string.Join(", ", dishesSold)}");
    }
}
```

**Output**

```text
Where veg: Green Leaf
Select names: Spice Garden, Dosa Plaza, Green Leaf, Wok Express
Select anonymous: { Name = Spice Garden, Stars = 5 }
Select with index: 1. Spice Garden | 2. Dosa Plaza | 3. Green Leaf | 4. Wok Express
Select gives 6 lists; SelectMany gives 8 lines
dishes sold: Biryani, Naan, Masala Dosa, Paneer Wrap, Hakka Noodles, Spring Roll, Margherita
```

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

### Run it: the complete program

`Main` builds a small report: restaurants ranked, revenue per city, orders joined with their cuisine (inner and left join; order 6 is from a restaurant that isn't in the list), and fast lookups.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);

public record Order(int Id, string Customer, string City, string Restaurant, string Status, DateTime PlacedAt, List<OrderLine> Lines)
{
    public decimal Total => Lines.Sum(l => l.Price * l.Qty);
}

public record Restaurant(string Name, string Cuisine, double Rating);

public static class Data                                   // the same sample data in every program
{
    public static readonly List<Restaurant> Restaurants =
    [
        new("Spice Garden", "North Indian", 4.5), new("Dosa Plaza", "South Indian", 4.2),
        new("Green Leaf", "Veg", 4.7), new("Wok Express", "Chinese", 3.9),
    ];

    public static readonly List<Order> Orders =
    [
        new(1, "Priya", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 1, 12, 30, 0), [new("Biryani", 249m, 2), new("Naan", 40m, 2)]),
        new(2, "Rahul", "Mumbai", "Dosa Plaza",   "Delivered", new(2026, 12, 1, 13, 10, 0), [new("Masala Dosa", 120m, 2)]),
        new(3, "Priya", "Pune",   "Green Leaf",   "Cancelled", new(2026, 12, 1, 19, 45, 0), [new("Paneer Wrap", 180m, 1)]),
        new(4, "Anita", "Pune",   "Wok Express",  "Delivered", new(2026, 12, 1, 20, 5, 0),  [new("Hakka Noodles", 210m, 1), new("Spring Roll", 150m, 1)]),
        new(5, "Rahul", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 2, 12, 0, 0),  [new("Biryani", 249m, 3)]),
        new(6, "Meera", "Delhi",  "Pizza Hub",    "Delivered", new(2026, 12, 2, 21, 0, 0),  [new("Margherita", 399m, 1)]),
    ];
}

public static class Program
{
    public static void Main()
    {
        var orders = Data.Orders;
        var restaurants = Data.Restaurants;

        var ranked = restaurants.OrderByDescending(r => r.Rating).ThenBy(r => r.Name);
        Console.WriteLine($"ranked: {string.Join(", ", ranked.Select(r => $"{r.Name} {r.Rating}"))}");

        var revenueByCity = orders
            .GroupBy(o => o.City)
            .Select(g => new { City = g.Key, Orders = g.Count(), Revenue = g.Sum(o => o.Total) })
            .OrderByDescending(x => x.Revenue);
        foreach (var c in revenueByCity) Console.WriteLine($"  {c.City}: {c.Orders} orders, Rs. {c.Revenue:N0}");

        var byCityAndRestaurant = orders.GroupBy(o => new { o.City, o.Restaurant });
        Console.WriteLine($"city+restaurant groups: {byCityAndRestaurant.Count()}, biggest: {byCityAndRestaurant.MaxBy(g => g.Count())!.Key}");
        Console.WriteLine($"CountBy city: {string.Join(", ", orders.CountBy(o => o.City).Select(kv => $"{kv.Key}={kv.Value}"))}");

        var withCuisine =
            from o in orders
            join r in restaurants on o.Restaurant equals r.Name
            select new { o.Id, r.Cuisine };
        Console.WriteLine($"inner join: {string.Join(", ", withCuisine.Select(x => $"{x.Id} {x.Cuisine}"))}");

        var leftJoined =
            from o in orders
            join r in restaurants on o.Restaurant equals r.Name into matches
            from r in matches.DefaultIfEmpty()
            select new { o.Id, Cuisine = r?.Cuisine ?? "Unknown" };
        Console.WriteLine($"left join last row: {leftJoined.Last()}");

        Dictionary<string, Restaurant> byName = restaurants.ToDictionary(r => r.Name);
        ILookup<string, Order> ordersByCustomer = orders.ToLookup(o => o.Customer);
        Console.WriteLine($"byName[\"Dosa Plaza\"].Rating = {byName["Dosa Plaza"].Rating}; Priya's orders: {string.Join(", ", ordersByCustomer["Priya"].Select(o => o.Id))}; Zoya's: {ordersByCustomer["Zoya"].Count()}");
    }
}
```

**Output**

```text
ranked: Green Leaf 4.7, Spice Garden 4.5, Dosa Plaza 4.2, Wok Express 3.9
  Pune: 4 orders, Rs. 1,865
  Delhi: 1 orders, Rs. 399
  Mumbai: 1 orders, Rs. 240
city+restaurant groups: 5, biggest: { City = Pune, Restaurant = Spice Garden }
CountBy city: Pune=4, Mumbai=1, Delhi=1
inner join: 1 North Indian, 2 South Indian, 3 Veg, 4 Chinese, 5 North Indian
left join last row: { Id = 6, Cuisine = Unknown }
byName["Dosa Plaza"].Rating = 4.2; Priya's orders: 1, 3; Zoya's: 0
```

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

### Run it: the complete program

`Main` asks yes/no questions with `Any`/`All`, picks single items, and triggers the two exceptions you'll meet most: no match for `First`, and more than one match for `Single`.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);

public record Order(int Id, string Customer, string City, string Restaurant, string Status, DateTime PlacedAt, List<OrderLine> Lines)
{
    public decimal Total => Lines.Sum(l => l.Price * l.Qty);
}

public record Restaurant(string Name, string Cuisine, double Rating);

public static class Data                                   // the same sample data in every program
{
    public static readonly List<Restaurant> Restaurants =
    [
        new("Spice Garden", "North Indian", 4.5), new("Dosa Plaza", "South Indian", 4.2),
        new("Green Leaf", "Veg", 4.7), new("Wok Express", "Chinese", 3.9),
    ];

    public static readonly List<Order> Orders =
    [
        new(1, "Priya", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 1, 12, 30, 0), [new("Biryani", 249m, 2), new("Naan", 40m, 2)]),
        new(2, "Rahul", "Mumbai", "Dosa Plaza",   "Delivered", new(2026, 12, 1, 13, 10, 0), [new("Masala Dosa", 120m, 2)]),
        new(3, "Priya", "Pune",   "Green Leaf",   "Cancelled", new(2026, 12, 1, 19, 45, 0), [new("Paneer Wrap", 180m, 1)]),
        new(4, "Anita", "Pune",   "Wok Express",  "Delivered", new(2026, 12, 1, 20, 5, 0),  [new("Hakka Noodles", 210m, 1), new("Spring Roll", 150m, 1)]),
        new(5, "Rahul", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 2, 12, 0, 0),  [new("Biryani", 249m, 3)]),
        new(6, "Meera", "Delhi",  "Pizza Hub",    "Delivered", new(2026, 12, 2, 21, 0, 0),  [new("Margherita", 399m, 1)]),
    ];
}

public static class Program
{
    public static void Main()
    {
        var orders = Data.Orders;
        var dishes = orders.SelectMany(o => o.Lines).Select(l => l.Dish).ToList();

        Console.WriteLine($"Any cancelled? {orders.Any(o => o.Status == "Cancelled")} | Any at all? {orders.Any()} | All paid? {orders.All(o => o.Total > 0)} | Contains Biryani? {dishes.Contains("Biryani")}");
        Console.WriteLine($"First Pune: #{orders.First(o => o.City == "Pune").Id} | FirstOrDefault Goa: {orders.FirstOrDefault(o => o.City == "Goa")?.Id.ToString() ?? "null"}");
        Console.WriteLine($"Single Id 4: {orders.Single(o => o.Id == 4).Customer} | SingleOrDefault Id 99: {orders.SingleOrDefault(o => o.Id == 99)?.Customer ?? "null"}");
        Console.WriteLine($"Last: #{orders.Last().Id} | ElementAt(2): #{orders.ElementAt(2).Id} | MinBy total: #{orders.MinBy(o => o.Total)!.Id} | Max total: {orders.Max(o => o.Total)}");

        try { orders.First(o => o.City == "Goa"); }
        catch (InvalidOperationException e) { Console.WriteLine($"First(Goa): {e.Message}"); }
        try { orders.Single(o => o.City == "Pune"); }
        catch (InvalidOperationException e) { Console.WriteLine($"Single(Pune): {e.Message}"); }
    }
}
```

**Output**

```text
Any cancelled? True | Any at all? True | All paid? True | Contains Biryani? True
First Pune: #1 | FirstOrDefault Goa: null
Single Id 4: Anita | SingleOrDefault Id 99: null
Last: #6 | ElementAt(2): #3 | MinBy total: #3 | Max total: 747
First(Goa): Sequence contains no matching element
Single(Pune): Sequence contains more than one matching element
```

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

### Run it: the complete program

`Main` proves that a query is only a recipe: it sees items added later, a slow filter runs again on every enumeration until you call `ToList`, and a query over a disposed source fails only when it's finally run.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public class FakeDb : IDisposable                          // stands in for a DbContext
{
    private bool _disposed;
    public IEnumerable<int> OrderTotals
    {
        get
        {
            foreach (var t in new[] { 80, 150, 420 })
            {
                ObjectDisposedException.ThrowIf(_disposed, this);
                yield return t;
            }
        }
    }
    public void Dispose() => _disposed = true;
}

public static class Program
{
    static int checks;
    static bool IsLate(int orderId) { checks++; return orderId > 2; }   // pretend this is slow

    static IEnumerable<int> GetBigOrders()
    {
        using var db = new FakeDb();
        return db.OrderTotals.Where(t => t > 100);          // not executed yet...
    }                                                        // ...db disposed here

    static IEnumerable<int> GetBigOrdersFixed()
    {
        using var db = new FakeDb();
        return db.OrderTotals.Where(t => t > 100).ToList(); // executed while db is alive
    }

    public static void Main()
    {
        var dishes = new List<string> { "Biryani", "Naan" };
        var query = dishes.Where(d => d.StartsWith("B"));    // nothing runs yet
        dishes.Add("Butter Chicken");
        Console.WriteLine($"query sees the new item: {string.Join(", ", query)}");
        var snapshot = query.ToList();                       // runs now, results stored
        dishes.Add("Bhel");
        Console.WriteLine($"snapshot count {snapshot.Count}, query count now {query.Count()}");

        int[] orderIds = { 1, 2, 3, 4, 5 };
        IEnumerable<int> late = orderIds.Where(IsLate);
        if (late.Any()) { _ = late.Count(); foreach (var o in late) { } }
        Console.WriteLine($"without ToList: IsLate called {checks} times");
        checks = 0;
        var lateList = orderIds.Where(IsLate).ToList();
        if (lateList.Count > 0) { _ = lateList.Count; foreach (var o in lateList) { } }
        Console.WriteLine($"with ToList: IsLate called {checks} times");

        try { foreach (var t in GetBigOrders()) { } }
        catch (ObjectDisposedException) { Console.WriteLine("deferred query over a disposed db -> ObjectDisposedException"); }
        Console.WriteLine($"fixed with ToList: {string.Join(", ", GetBigOrdersFixed())}");
    }
}
```

**Output**

```text
query sees the new item: Biryani, Butter Chicken
snapshot count 2, query count now 3
without ToList: IsLate called 13 times
with ToList: IsLate called 5 times
deferred query over a disposed db -> ObjectDisposedException
fixed with ToList: 150, 420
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
### Run it: the complete program

`Main` runs the "and friends" operators on the sample data, plus `Chunk` sending 1,200 customer ids in batches of 500.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record OrderLine(string Dish, decimal Price, int Qty);

public record Order(int Id, string Customer, string City, string Restaurant, string Status, DateTime PlacedAt, List<OrderLine> Lines)
{
    public decimal Total => Lines.Sum(l => l.Price * l.Qty);
}

public record Restaurant(string Name, string Cuisine, double Rating);

public static class Data                                   // the same sample data in every program
{
    public static readonly List<Restaurant> Restaurants =
    [
        new("Spice Garden", "North Indian", 4.5), new("Dosa Plaza", "South Indian", 4.2),
        new("Green Leaf", "Veg", 4.7), new("Wok Express", "Chinese", 3.9),
    ];

    public static readonly List<Order> Orders =
    [
        new(1, "Priya", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 1, 12, 30, 0), [new("Biryani", 249m, 2), new("Naan", 40m, 2)]),
        new(2, "Rahul", "Mumbai", "Dosa Plaza",   "Delivered", new(2026, 12, 1, 13, 10, 0), [new("Masala Dosa", 120m, 2)]),
        new(3, "Priya", "Pune",   "Green Leaf",   "Cancelled", new(2026, 12, 1, 19, 45, 0), [new("Paneer Wrap", 180m, 1)]),
        new(4, "Anita", "Pune",   "Wok Express",  "Delivered", new(2026, 12, 1, 20, 5, 0),  [new("Hakka Noodles", 210m, 1), new("Spring Roll", 150m, 1)]),
        new(5, "Rahul", "Pune",   "Spice Garden", "Delivered", new(2026, 12, 2, 12, 0, 0),  [new("Biryani", 249m, 3)]),
        new(6, "Meera", "Delhi",  "Pizza Hub",    "Delivered", new(2026, 12, 2, 21, 0, 0),  [new("Margherita", 399m, 1)]),
    ];
}

public static class Program
{
    public static void Main()
    {
        var orders = Data.Orders;
        var restaurants = Data.Restaurants;
        string[] dishes = { "Biryani", "Naan", "Lassi" };
        decimal[] prices = { 249m, 40m, 60m };

        Console.WriteLine($"Sum {orders.Sum(o => o.Total)} | Average rating {restaurants.Average(r => r.Rating):0.0} | Count {orders.Count(o => o.City == "Pune")}");
        Console.WriteLine($"Aggregate: {dishes.Aggregate((acc, d) => acc + ", " + d)} | 3 years at 10%: {Enumerable.Range(1, 3).Aggregate(1000m, (amt, _) => amt * 1.1m):0.00}");
        Console.WriteLine($"Zip: {string.Join(", ", dishes.Zip(prices, (d, p) => $"{d}: Rs.{p}"))}");

        var customerIds = Enumerable.Range(1, 1200).ToArray();
        foreach (int[] batch in customerIds.Chunk(500))
            Console.WriteLine($"  Chunk: send batch of {batch.Length} (ids {batch[0]}-{batch[^1]})");

        Console.WriteLine($"DistinctBy restaurant: {string.Join(", ", orders.DistinctBy(o => o.Restaurant).Select(o => o.Id))} | MaxBy rating: {restaurants.MaxBy(r => r.Rating)!.Name}");
        Console.WriteLine($"page 2 (size 2): {string.Join(", ", orders.OrderBy(o => o.Id).Skip(2).Take(2).Select(o => o.Id))}");
        Console.WriteLine(string.Join("  ", dishes.Index().Select(x => $"{x.Index + 1}. {x.Item}")));
        var hours = Enumerable.Range(9, 14);
        Console.WriteLine($"Range(9, 14): {hours.First()}..{hours.Last()} | Repeat(0, 7): {Enumerable.Repeat(0, 7).Count()} zeros | Empty: {Enumerable.Empty<Order>().Count()}");
    }
}
```

**Output**

```text
Sum 2504 | Average rating 4.3 | Count 4
Aggregate: Biryani, Naan, Lassi | 3 years at 10%: 1331.00
Zip: Biryani: Rs.249, Naan: Rs.40, Lassi: Rs.60
  Chunk: send batch of 500 (ids 1-500)
  Chunk: send batch of 500 (ids 501-1000)
  Chunk: send batch of 200 (ids 1001-1200)
DistinctBy restaurant: 1, 2, 3, 4, 6 | MaxBy rating: Green Leaf
page 2 (size 2): 3, 4
1. Biryani  2. Naan  3. Lassi
Range(9, 14): 9..22 | Repeat(0, 7): 7 zeros | Empty: 0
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
