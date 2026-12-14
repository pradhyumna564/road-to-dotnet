## Relationships: one-to-many, many-to-many, one-to-one
**In plain words:** Tables relate to each other, and EF Core models those relationships with **navigation properties**: a reference (`order.Customer`) or a collection (`customer.Orders`).

| Relationship | QuickBite example | How it's stored |
|---|---|---|
| One-to-many | One restaurant has many menu items | `RestaurantId` foreign key in MenuItems |
| Many-to-many | A restaurant has many cuisines; a cuisine has many restaurants | A join table `RestaurantCuisine (RestaurantId, CuisineId)` |
| One-to-one | A restaurant has one bank-details record | Foreign key with a unique index |

```csharp
public class Restaurant
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public List<MenuItem> Menu { get; set; } = [];        // one-to-many
    public List<Cuisine> Cuisines { get; set; } = [];     // many-to-many (join table created automatically)
    public BankDetails? Bank { get; set; }                // one-to-one
}

public class Cuisine
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public List<Restaurant> Restaurants { get; set; } = [];
}

public class BankDetails
{
    public int Id { get; set; }
    public string Ifsc { get; set; } = "";
    public int RestaurantId { get; set; }                 // FK + unique index → one-to-one
}

// Using a many-to-many: just add to the collections
var dhaba = await db.Restaurants.Include(r => r.Cuisines).SingleAsync(r => r.Id == 7);
dhaba.Cuisines.Add(await db.Cuisines.SingleAsync(c => c.Name == "North Indian"));
await db.SaveChangesAsync();                              // INSERT INTO RestaurantCuisine ...
```

If the join table needs **its own data** (for example `OrderLine` has Qty and Price between Order and MenuItem), model it as a **real entity** with two one-to-many relationships.

> Remember: navigations describe relationships; collections on both sides = many-to-many with an automatic join table; a join with extra columns = its own entity.

## Loading related data: eager, explicit, lazy
**In plain words:** When you load an order, EF Core does **not** load its customer and lines automatically. You choose **how** related data is loaded:
- **Eager**: load it in the same query with `Include`.
- **Explicit**: load it later, on purpose.
- **Lazy**: load it automatically the moment you touch the property (an extra query each time).

```csharp
// Eager loading: one query with JOINs
var order = await db.Orders
    .Include(o => o.Customer)
    .Include(o => o.Lines).ThenInclude(l => l.MenuItem)
    .SingleAsync(o => o.Id == 1042);

// Explicit loading: decide later
var o2 = await db.Orders.SingleAsync(o => o.Id == 1042);
if (needLines) await db.Entry(o2).Collection(o => o.Lines).LoadAsync();

// Lazy loading: requires UseLazyLoadingProxies() + virtual navigation properties
//   var name = order.Customer.Name;   // ← silently runs a SELECT right here

// Usually best for read endpoints: projection, which loads exactly the columns needed
var dto = await db.Orders.Where(o => o.Id == 1042)
    .Select(o => new { o.Id, Customer = o.Customer.Name, Lines = o.Lines.Select(l => new { l.MenuItem.Name, l.Qty }) })
    .SingleAsync();
```

| Strategy | When the query runs | Risk |
|---|---|---|
| Eager (`Include`) | Up front, with the main query | Loading too much; "cartesian explosion" with several collections |
| Explicit (`Entry().LoadAsync`) | When you call it | Extra round trips if done in a loop |
| Lazy (proxies) | Silently, on property access | **N+1 queries**, hidden database calls |
| Projection (`Select`) | Up front, only the needed columns | None for reads (data isn't tracked) |

**Cartesian explosion:** including two collections (`Lines` and `Payments`) in one query multiplies the rows (10 lines × 5 payments = 50 rows per order). Use **`AsSplitQuery()`** to load each collection in its own query instead.

> Remember: nothing related loads by default; Include for eager, Select for read DTOs, and avoid lazy loading in web APIs.

## The N+1 problem
**In plain words:** **N+1** means running **1 query** to get a list, then **one more query for each item** in it. With 100 orders that's 101 database round trips instead of 1 or 2. It's the most common EF Core performance bug, and it's usually caused by lazy loading or by queries inside a loop.

```csharp
// ❌ N+1: 1 query for orders + 1 query PER order for its customer
var orders = await db.Orders.Where(o => o.City == "Pune").ToListAsync();      // 1 query
foreach (var o in orders)
{
    var customer = await db.Customers.FindAsync(o.CustomerId);                 // +1 query each time
    Console.WriteLine($"{o.Id}: {customer!.Name}");
}

// ✅ Fix 1: Include → one query with a JOIN
var withCustomers = await db.Orders.Include(o => o.Customer).Where(o => o.City == "Pune").ToListAsync();

// ✅ Fix 2: projection → one query, only the columns needed
var rows = await db.Orders.Where(o => o.City == "Pune")
    .Select(o => new { o.Id, CustomerName = o.Customer.Name })
    .ToListAsync();

// ✅ Fix 3: batch-load the related data once, then look it up in memory
var ids = orders.Select(o => o.CustomerId).Distinct().ToList();
var customers = await db.Customers.Where(c => ids.Contains(c.Id)).ToDictionaryAsync(c => c.Id);   // WHERE Id IN (...)
```

**How to spot it:** turn on SQL logging in development and look for the same `SELECT` repeated many times:

```csharp
builder.Services.AddDbContext<QuickBiteDb>(o => o.UseSqlServer(conn)
    .LogTo(Console.WriteLine, LogLevel.Information)       // prints every SQL statement
    .EnableSensitiveDataLogging());                       // parameter values: development only!
```

> **Real life:** Going to the shop once with a full list vs driving back and forth for each item.

> Remember: N+1 = one query per row; fix with Include, a Select projection, or a single batched WHERE IN query.

## Change tracking and AsNoTracking
**In plain words:** By default EF Core **tracks** every entity it loads: it keeps a copy of the original values so it can detect changes for `SaveChanges`. That costs memory and CPU. For **read-only** queries (most GET endpoints) you don't need it, so turn it off with **`AsNoTracking()`**.

```csharp
// Read-only list: no tracking (faster, less memory)
var menu = await db.MenuItems.AsNoTracking()
    .Where(m => m.RestaurantId == 7).OrderBy(m => m.Name).ToListAsync();

// Whole context read-only by default (for query-heavy services)
builder.Services.AddDbContext<QuickBiteDb>(o => o.UseSqlServer(conn)
    .UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking));

// Updating an entity you didn't load in this context (e.g. from a DTO)
var item = new MenuItem { Id = 42, Name = "Masala Dosa", Price = 135m, RestaurantId = 7 };
db.Update(item);                       // marks ALL columns modified → UPDATE every column
await db.SaveChangesAsync();
```

| | Tracking (default) | `AsNoTracking()` |
|---|---|---|
| Changes saved by `SaveChanges` | ✅ | ❌ (must `Attach`/`Update`) |
| Speed and memory | Slower, more memory | Faster, less memory |
| Same row loaded twice | Same object instance (identity resolution) | Two separate objects (or use `AsNoTrackingWithIdentityResolution`) |
| Use for | Load → change → save | GET endpoints, reports, exports |

> **Watch out:** A long-lived context tracking thousands of entities slows down every `SaveChanges` and `DetectChanges`. Keep contexts short-lived, and call `ChangeTracker.Clear()` between batches in long-running jobs.

> Remember: tracking is for things you'll modify; reads use AsNoTracking (or Select projections, which are never tracked).

## Concurrency: two people editing the same row
**In plain words:** Two admins open the same menu item. Admin A sets the price to ₹130, Admin B sets it to ₹150, and whoever saves last silently overwrites the other: a **lost update**. A **concurrency token** (a row version) makes EF Core check "has this row changed since I read it?" while saving. If it has, it throws instead of overwriting (**optimistic concurrency**).

```csharp
public class MenuItem
{
    public int Id { get; set; }
    public decimal Price { get; set; }
    [Timestamp] public byte[] RowVersion { get; set; } = [];   // SQL Server rowversion: changes on every update
}

// UPDATE MenuItems SET Price = @p0 WHERE Id = @p1 AND RowVersion = @p2
// → 0 rows affected means someone else changed it first → DbUpdateConcurrencyException
try
{
    item.Price = 150m;
    await db.SaveChangesAsync();
}
catch (DbUpdateConcurrencyException ex)
{
    var entry = ex.Entries.Single();
    var current = await entry.GetDatabaseValuesAsync();          // what's in the database now
    // Options: tell the user "someone changed this, please reload" (409 Conflict),
    // or merge: entry.OriginalValues.SetValues(current!) and retry
    return Results.Conflict(new { error = "This item was changed by someone else. Reload and try again." });
}
```

| Approach | How | Good for |
|---|---|---|
| Optimistic (row version) | Check the version on update; fail on conflict | Most web apps: conflicts are rare |
| Pessimistic (locks) | Lock the row while editing (`SELECT ... WITH (UPDLOCK)`) | Short critical sections, such as decrementing stock |
| Atomic update | `ExecuteUpdate(s => s.SetProperty(x => x.Stock, x => x.Stock - 1))` with a `WHERE Stock > 0` | Counters and stock |

> Remember: add a [Timestamp] RowVersion → EF checks it on save → handle DbUpdateConcurrencyException (usually 409).

> **In real projects:** APIs send the row version to clients as an **ETag**, and clients send it back in an `If-Match` header when they update. That's the HTTP version of the same idea.

## Raw SQL and Dapper
**In plain words:** Sometimes LINQ isn't enough or isn't fast enough: complex reports, window functions, stored procedures, bulk reads. EF Core can run **raw SQL safely** (with parameters). **Dapper** is a tiny "micro-ORM": you write the SQL yourself and it just maps the rows onto objects, very fast.

```csharp
// EF Core raw SQL: interpolated strings become PARAMETERS (safe from SQL injection)
var city = "Pune";
var top = await db.Restaurants
    .FromSql($"SELECT * FROM Restaurants WHERE City = {city}")      // → WHERE City = @p0
    .OrderBy(r => r.Name).ToListAsync();                          // you can still add LINQ

// Map any SQL to a non-entity type (EF Core 8+)
var report = await db.Database.SqlQuery<DailySales>(
    $"SELECT CAST(PlacedAt AS date) AS Day, SUM(Total) AS Revenue FROM Orders WHERE City = {city} GROUP BY CAST(PlacedAt AS date)")
    .ToListAsync();

// Dapper: you write all the SQL; it maps the rows
using var conn = new SqlConnection(connString);
var rows = await conn.QueryAsync<DailySales>(
    "SELECT CAST(PlacedAt AS date) AS Day, SUM(Total) AS Revenue FROM Orders WHERE City = @City GROUP BY CAST(PlacedAt AS date)",
    new { City = city });                                         // parameters as an anonymous object

public record DailySales(DateTime Day, decimal Revenue);
```

| | EF Core | Dapper |
|---|---|---|
| You write | LINQ (SQL optional) | SQL |
| Change tracking, `SaveChanges` | ✅ | ❌ (you write INSERT/UPDATE) |
| Migrations | ✅ | ❌ |
| Raw read speed | Very good | Slightly faster, minimal overhead |
| Best for | Most CRUD and business logic | Hot read paths, complex reports, existing stored procedures |

> **Watch out:** Never build SQL by joining strings: `FromSqlRaw("... WHERE City = '" + city + "'")` allows SQL injection. Use `FromSql($"...")` (interpolation becomes parameters) or pass parameters explicitly.

> Remember: EF Core for most work; FromSql/SqlQuery or Dapper for hand-written SQL, always parameterised.

## Performance tips: compiled queries, pooling, indexes
**In plain words:** A few switches make EF Core noticeably faster in busy apps.

```csharp
// DbContext pooling: reuse context instances instead of creating new ones
builder.Services.AddDbContextPool<QuickBiteDb>(o => o.UseSqlServer(conn));

// Compiled query: LINQ → SQL translation done once, reused (for very hot queries)
private static readonly Func<QuickBiteDb, int, Task<MenuItem?>> GetItem =
    EF.CompileAsyncQuery((QuickBiteDb db, int id) => db.MenuItems.AsNoTracking().FirstOrDefault(m => m.Id == id));

var item = await GetItem(db, 42);
```

| Tip | Why it helps |
|---|---|
| `AsNoTracking` / `Select` projections for reads | Less memory, fewer columns |
| Avoid N+1 (Include, projection, batching) | Fewer round trips |
| `AddDbContextPool` | Cheaper context creation under load |
| Compiled queries | Skip translation for hot queries |
| `ExecuteUpdate` / `ExecuteDelete` | Bulk changes in one statement, no loading |
| Indexes on filtered/sorted columns (`HasIndex`) | The database finds rows without scanning |
| Paging with `Take` (never load whole tables) | Bounded memory and time |
| Check the generated SQL (`ToQueryString()`, logging) | Catch slow translations early |

> Remember: read less (no tracking, projection, paging), query less often (no N+1), and index what you filter on.

## Interview answers
**How do you fix an N+1 problem?**
First, detect it by logging SQL (`LogTo`) or using a profiler and looking for the same query repeated once per item. Then load the related data in the original query: eager loading with `Include`/`ThenInclude`, or better for reads, a `Select` projection to a DTO that fetches only the needed columns in one query. When related data has to be loaded separately, batch it into one `WHERE Id IN (...)` query and join in memory. Lazy loading should be disabled or avoided in APIs, and `AsSplitQuery` used when several collection includes would cause a cartesian explosion.

**When would you pick Dapper over EF Core?**
For read-heavy hot paths where maximum performance and full control over the SQL matter, such as complex reports, window functions, existing stored procedures, or queries LINQ translates poorly. Dapper just maps results to objects with minimal overhead. EF Core remains the better default for most CRUD and domain logic because of change tracking, migrations, LINQ and productivity. Many projects use both: EF Core for writes and most queries, Dapper or `SqlQuery` for a few performance-critical reads.

**What is optimistic concurrency?**
Each row carries a version (like a SQL Server `rowversion`). EF Core includes the original version in the `WHERE` clause of updates, and if no row matches because someone else changed it, it throws `DbUpdateConcurrencyException` instead of silently overwriting. The app then reloads or merges, or returns 409 Conflict. No locks are held while users edit.
