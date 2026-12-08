## One-to-many, many-to-many
```csharp
public class Customer { public int Id { get; set; } public List<Order> Orders { get; } = []; }
public class Order { public int Id { get; set; } public int CustomerId { get; set; } public Customer Customer { get; set; } = null!; }
public class Student { public int Id { get; set; } public List<Course> Courses { get; } = []; }  // EF creates the join table
public class Course  { public int Id { get; set; } public List<Student> Students { get; } = []; }
```

> **In real projects:** Customers → Orders and Students ↔ Courses configured once and queried with navigation properties.

## Eager, lazy, explicit loading
```csharp
var c = await db.Customers.Include(x => x.Orders).FirstAsync(x => x.Id == 1);        // eager (JOIN)
await db.Entry(customer).Collection(x => x.Orders).LoadAsync();                       // explicit
// lazy: proxies load on first access — convenient, but a common source of N+1
```

> **In real projects:** An order-details API eagerly loads lines and products in one query instead of lazy loading each.

## Change tracking and AsNoTracking
Read-only queries don't need tracking — faster and less memory.

```csharp
var list = await db.Products.AsNoTracking().Where(p => p.Price < 1000).ToListAsync();
```

> **In real projects:** Read-only listing endpoints use AsNoTracking to cut memory and CPU.

## N+1 problem
```csharp
foreach (var o in await db.Orders.ToListAsync())
    Console.WriteLine(o.Customer.Name);     // lazy loading → one query per order!
```
Fix: `Include`, or project only what you need:

```csharp
var rows = await db.Orders.Select(o => new { o.Id, CustomerName = o.Customer.Name }).ToListAsync();
```

> **In real projects:** A list page that took 3 seconds dropped to 80 ms after adding `.Include()`.

## Raw SQL and Dapper
```csharp
var cheap = await db.Products.FromSql($"SELECT * FROM Products WHERE Price < {max}").ToListAsync();  // parameterised
using var conn = new SqlConnection(cs);
var top = await conn.QueryAsync<ProductDto>("SELECT TOP 10 Id, Name FROM Products ORDER BY Price DESC");  // Dapper
```

> **In real projects:** Heavy reporting queries often use Dapper or `FromSql` while EF Core handles normal CRUD.

## Concurrency tokens
```csharp
public class Product { public int Id { get; set; } [Timestamp] public byte[] RowVersion { get; set; } = []; }
// SaveChanges throws DbUpdateConcurrencyException if someone changed the row since you read it
```

> **In real projects:** Two admins editing the same product: the second save gets a DbUpdateConcurrencyException instead of overwriting.

## Compiled queries
`EF.CompileAsyncQuery` caches the translation of a hot query, skipping LINQ-to-SQL work on each call.

> **In real projects:** Hot paths like "get product by id" run thousands of times a second and benefit from compiled queries.

## Interview answers
- **Fix an N+1 problem?** Load related data in the same query — `Include`/`ThenInclude`, or a `Select` projection — and turn off lazy loading. Watch the logged SQL.
- **Dapper over EF Core?** For hot read paths, complex hand-tuned SQL, or stored procedures, where you want raw speed and control. Many teams use EF Core for writes and Dapper for heavy reads.
