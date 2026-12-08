## DbContext and DbSet
```csharp
public class ShopDb(DbContextOptions<ShopDb> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
}
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("Db")));
```

> **In real projects:** The DbContext is your unit of work per request: query, change, SaveChanges.

## Code-first migrations
```bash
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate
dotnet ef database update
```
Each migration is C# code describing a schema change; it's checked in with your code.

> **In real projects:** Schema changes are versioned in Git and applied in the release pipeline.

## CRUD
```csharp
db.Products.Add(new Product { Name = "Mouse", Price = 499 });
await db.SaveChangesAsync();                                   // INSERT

var p = await db.Products.FindAsync(1);                        // SELECT by key
p!.Price = 549; await db.SaveChangesAsync();                   // UPDATE (change tracking)

await db.Products.Where(x => x.Price == 0).ExecuteDeleteAsync(); // bulk DELETE, no tracking
```

> **In real projects:** Most admin screens are plain create/read/update/delete over EF Core.

## Fluent API vs data annotations
```csharp
protected override void OnModelCreating(ModelBuilder b)
{
    b.Entity<Product>(e =>
    {
        e.Property(p => p.Name).HasMaxLength(100).IsRequired();
        e.Property(p => p.Price).HasPrecision(10, 2);
        e.HasIndex(p => p.Sku).IsUnique();
    });
}
```
Annotations (`[MaxLength(100)]`) are quick; the Fluent API is more powerful and keeps entities clean.

> **In real projects:** Fluent API keeps domain classes clean and configures indexes, keys and decimal precision.

## Seeding
`modelBuilder.Entity<Category>().HasData(...)` for fixed lookup data, or `UseSeeding`/a startup script for dev data.

> **In real projects:** Lookup data (countries, order statuses) and demo users created automatically in new environments.

## Interview answers
- **Code-first vs database-first?** Code-first: write C# entities, generate the schema with migrations. Database-first: an existing database, scaffold entities from it (`dotnet ef dbcontext scaffold`).
- **What does SaveChanges do?** It detects changes on tracked entities, generates INSERT/UPDATE/DELETE statements and runs them in a single transaction.
