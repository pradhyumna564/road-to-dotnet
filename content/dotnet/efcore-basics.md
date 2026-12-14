## What EF Core is
**In plain words:** **Entity Framework Core (EF Core)** is an **ORM** (Object-Relational Mapper). It lets you work with database tables as ordinary **C# classes**. You write LINQ like `db.Orders.Where(o => o.City == "Pune")`, and EF Core **translates it into SQL**, runs it, and turns the rows back into objects. When you change objects and call `SaveChanges()`, it writes the right `INSERT`/`UPDATE`/`DELETE` statements for you.

> **Real life:** A translator between you and a librarian who only speaks SQL. You say "give me all Pune orders, newest first" in C#; the translator says the exact SQL to the librarian and hands you back neat C# objects.

```text
 C# (your code)                                  SQL (what EF Core sends)
 ──────────────                                  ────────────────────────
 db.Orders                                       SELECT o.Id, o.City, o.Total
   .Where(o => o.City == "Pune")       ──▶       FROM Orders AS o
   .OrderByDescending(o => o.PlacedAt)           WHERE o.City = @p0
   .Take(10)                                     ORDER BY o.PlacedAt DESC
   .ToListAsync()                                OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY   -- SQL Server
```

| EF Core supports | Package |
|---|---|
| SQL Server / Azure SQL | `Microsoft.EntityFrameworkCore.SqlServer` |
| PostgreSQL | `Npgsql.EntityFrameworkCore.PostgreSQL` |
| SQLite | `Microsoft.EntityFrameworkCore.Sqlite` |
| MySQL | `Pomelo.EntityFrameworkCore.MySql` |
| Cosmos DB | `Microsoft.EntityFrameworkCore.Cosmos` |
| In-memory (tests only, with caveats) | `Microsoft.EntityFrameworkCore.InMemory` |

> Remember: EF Core maps classes ↔ tables, LINQ ↔ SQL, and tracks changes so SaveChanges writes them for you.

> **In real projects:** EF Core is the default data-access choice in .NET jobs, often with Dapper alongside for a few hand-tuned, read-heavy queries.

## DbContext and DbSet
**In plain words:** A **`DbContext`** represents **one working session with the database**: it holds the connection, runs queries and remembers which objects you've loaded or changed. Each **`DbSet<T>`** property inside it represents **one table** you can query and add to. Your C# classes are called **entities**.

```csharp
public class Restaurant
{
    public int Id { get; set; }                             // "Id" → primary key by convention
    public string Name { get; set; } = "";
    public string City { get; set; } = "";
    public List<MenuItem> Menu { get; set; } = [];          // one restaurant has many menu items
}

public class MenuItem
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int RestaurantId { get; set; }                   // foreign key by convention
    public Restaurant Restaurant { get; set; } = null!;     // navigation back to the parent
}

public class QuickBiteDb(DbContextOptions<QuickBiteDb> options) : DbContext(options)
{
    public DbSet<Restaurant> Restaurants => Set<Restaurant>();
    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
}

// Program.cs: register it (as scoped: one per request)
builder.Services.AddDbContext<QuickBiteDb>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Db")));
```

**Conventions** mean you write very little configuration: a property named `Id` or `<Class>Id` is the primary key, `RestaurantId` + a `Restaurant` navigation property is a foreign key, `string` maps to `nvarchar(max)`, and so on.

> **Watch out:** A `DbContext` is **not thread-safe** and is meant to be **short-lived**: one per request or per unit of work. Never store it in a singleton or run two queries on it at the same time (`Task.WhenAll` with one context throws).

> Remember: DbContext = one unit of work with the database (scoped, short-lived); DbSet<T> = a table; entities = plain classes.

## Code-first migrations
**In plain words:** In **code-first**, your C# classes are the source of truth. When you change them (add a property, a new entity), you create a **migration**: a generated C# file describing how to change the database schema from the old shape to the new one. Applying migrations updates the database step by step, and each migration is stored in source control like code.

```text
dotnet tool install --global dotnet-ef

dotnet ef migrations add InitialCreate        # generates Migrations/2026..._InitialCreate.cs
dotnet ef database update                     # applies pending migrations to the database

# later: you add  public bool IsVeg { get; set; }  to MenuItem
dotnet ef migrations add AddIsVegToMenuItem   # Up(): ALTER TABLE MenuItems ADD IsVeg bit NOT NULL DEFAULT 0
dotnet ef database update

dotnet ef migrations script --idempotent -o deploy.sql   # SQL file for production deployments
dotnet ef migrations remove                   # undo the LAST migration (if not yet applied)
```

```csharp
// What a generated migration looks like
public partial class AddIsVegToMenuItem : Migration
{
    protected override void Up(MigrationBuilder mb) =>
        mb.AddColumn<bool>(name: "IsVeg", table: "MenuItems", nullable: false, defaultValue: false);

    protected override void Down(MigrationBuilder mb) =>               // how to roll back
        mb.DropColumn(name: "IsVeg", table: "MenuItems");
}
```

EF Core records applied migrations in a table called `__EFMigrationsHistory`, so it knows which ones are still pending.

| | Code-first | Database-first |
|---|---|---|
| Source of truth | C# classes | The existing database |
| How schema changes | Migrations generated from your classes | DBAs change the database; you re-scaffold |
| Command | `dotnet ef migrations add` | `dotnet ef dbcontext scaffold "<conn>" Microsoft.EntityFrameworkCore.SqlServer` |
| Best for | New projects owned by developers | Legacy or DBA-owned databases |

> **Watch out:** Always **read the generated migration** before applying it. Renaming a property can come out as "drop column + add column", which **deletes data**. Fix it to use `RenameColumn`.

> Remember: change classes → `migrations add` → review → `database update` (or generate an idempotent SQL script for production).

> **In real projects:** Production databases are usually migrated by the CI/CD pipeline using a generated SQL script or a migration bundle (`dotnet ef migrations bundle`), not by the app calling `Migrate()` at startup when several instances start at once.

## CRUD: create, read, update, delete
**In plain words:** The four basic operations. EF Core **tracks** the entities it loads; you change them like normal objects, and **`SaveChangesAsync()`** works out the SQL.

```csharp
// CREATE
var dosaPoint = new Restaurant { Name = "Dosa Point", City = "Pune" };
dosaPoint.Menu.Add(new MenuItem { Name = "Masala Dosa", Price = 120m });
db.Restaurants.Add(dosaPoint);
await db.SaveChangesAsync();                 // INSERT restaurant, then INSERT menu item; dosaPoint.Id is now set

// READ
var one   = await db.Restaurants.FindAsync(7);                                    // by primary key (checks memory first)
var pune  = await db.Restaurants.Where(r => r.City == "Pune").OrderBy(r => r.Name).ToListAsync();
var cheap = await db.MenuItems.AnyAsync(m => m.Price < 50);                        // SELECT CASE WHEN EXISTS(...)
var names = await db.Restaurants.Select(r => new { r.Id, r.Name }).ToListAsync();  // only 2 columns read

// UPDATE: load, change, save → UPDATE only the changed columns
var item = await db.MenuItems.SingleAsync(m => m.Id == 42);
item.Price = 135m;
await db.SaveChangesAsync();                 // UPDATE MenuItems SET Price = @p0 WHERE Id = @p1

// DELETE
db.MenuItems.Remove(item);
await db.SaveChangesAsync();

// BULK update/delete without loading rows (EF Core 7+): one SQL statement
await db.MenuItems.Where(m => m.RestaurantId == 7).ExecuteUpdateAsync(s => s.SetProperty(m => m.Price, m => m.Price * 1.05m));
await db.MenuItems.Where(m => m.Name.StartsWith("Test")).ExecuteDeleteAsync();
```

| Method | Returns | If nothing matches | If many match |
|---|---|---|---|
| `FirstOrDefaultAsync` | First match | `null` | Takes the first |
| `SingleOrDefaultAsync` | The only match | `null` | **Throws** |
| `FirstAsync` / `SingleAsync` | Match | **Throws** | First / **throws** |
| `FindAsync(id)` | By key, checks tracked entities first | `null` | n/a |

> **Watch out:** Nothing runs in the database until you **execute** the query: `ToListAsync`, `FirstAsync`, `CountAsync`, `foreach`... Writing `.Where(...)` alone just builds the query (see deferred execution in the LINQ lesson).

> Remember: Add/Remove/change properties → SaveChangesAsync writes it all; ExecuteUpdate/ExecuteDelete for bulk changes without loading.

## What SaveChanges does
**In plain words:** `SaveChanges` looks at every entity the context is **tracking**, compares each one with the values it had when it was loaded (**change tracking**), and generates the needed SQL. It runs all of it **in one transaction**: either everything is saved or nothing is.

```text
 Tracked entities                 State        SQL generated
 ────────────────                 ─────        ─────────────
 new Restaurant "Dosa Point"      Added    →   INSERT INTO Restaurants ...
 MenuItem 42 (Price 120 → 135)    Modified →   UPDATE MenuItems SET Price = 135 WHERE Id = 42
 MenuItem 43                      Deleted  →   DELETE FROM MenuItems WHERE Id = 43
 MenuItem 44 (not changed)        Unchanged→   (nothing)
                                               ── all inside BEGIN TRANSACTION ... COMMIT
```

```csharp
var entry = db.Entry(item);
Console.WriteLine(entry.State);                        // Modified
Console.WriteLine(entry.Property(m => m.Price).OriginalValue);   // 120
```

Steps it performs: detect changes → order the statements (parents before children) → run them in a transaction, batched → read back generated values (identity ids, concurrency tokens) → mark everything **Unchanged**.

> Remember: SaveChanges = detect changes on tracked entities → INSERT/UPDATE/DELETE in one transaction → refresh generated keys.

## Fluent API vs data annotations
**In plain words:** When conventions aren't enough (a max length, a unique index, decimal precision, a different table name), you configure the model in one of two ways: **attributes** on the class (**data annotations**), or code in `OnModelCreating` (the **Fluent API**). The Fluent API can do everything; annotations cover only the common cases.

```csharp
// Data annotations: on the entity itself
public class Customer
{
    public int Id { get; set; }
    [Required, MaxLength(100)] public string Name { get; set; } = "";
    [MaxLength(15)] public string Phone { get; set; } = "";
}

// Fluent API: in a separate configuration class (keeps entities clean)
public class MenuItemConfig : IEntityTypeConfiguration<MenuItem>
{
    public void Configure(EntityTypeBuilder<MenuItem> b)
    {
        b.ToTable("MenuItems");
        b.Property(m => m.Name).HasMaxLength(120).IsRequired();
        b.Property(m => m.Price).HasPrecision(10, 2);                     // decimal(10,2)
        b.HasIndex(m => new { m.RestaurantId, m.Name }).IsUnique();        // no duplicate dish names per restaurant
        b.HasOne(m => m.Restaurant).WithMany(r => r.Menu)
         .HasForeignKey(m => m.RestaurantId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class QuickBiteDb(DbContextOptions<QuickBiteDb> o) : DbContext(o)
{
    protected override void OnModelCreating(ModelBuilder mb) =>
        mb.ApplyConfigurationsFromAssembly(typeof(QuickBiteDb).Assembly);  // picks up every *Config class
}
```

| | Data annotations | Fluent API |
|---|---|---|
| Where | Attributes on entity properties | `OnModelCreating` / `IEntityTypeConfiguration<T>` |
| Covers | Common things (required, length, key, table name) | Everything (indexes, composite keys, relationships, conversions, filters) |
| Entities stay clean | No | Yes |
| Wins on conflict | | ✅ Fluent API |

> **Watch out:** Always set precision for `decimal` money columns. Without it EF Core warns, and the default `decimal(18,2)` might not match what you intended.

> Remember: conventions first, annotations for simple rules, Fluent API (one config class per entity) for everything else.

## Seeding data
**In plain words:** **Seeding** puts starting data into the database: lookup values (order statuses, cuisines), an admin user, or demo data for development.

```csharp
// 1. Model seed data: becomes part of migrations (good for fixed lookup values)
public class CuisineConfig : IEntityTypeConfiguration<Cuisine>
{
    public void Configure(EntityTypeBuilder<Cuisine> b) => b.HasData(
        new Cuisine { Id = 1, Name = "South Indian" },
        new Cuisine { Id = 2, Name = "North Indian" },
        new Cuisine { Id = 3, Name = "Chinese" });
}

// 2. Seeding at startup with UseSeeding (EF Core 9+): good for demo/test data
builder.Services.AddDbContext<QuickBiteDb>(o => o
    .UseSqlServer(conn)
    .UseAsyncSeeding(async (ctx, _, ct) =>
    {
        if (!await ctx.Set<Restaurant>().AnyAsync(ct))
        {
            ctx.Set<Restaurant>().Add(new Restaurant { Name = "Demo Dhaba", City = "Pune" });
            await ctx.SaveChangesAsync(ct);
        }
    }));
```

| Method | Stored in migrations? | Good for |
|---|---|---|
| `HasData` | Yes | Small, fixed reference data with known ids |
| `UseSeeding` / startup code | No | Demo, development or test data; data needing logic |

> Remember: HasData for fixed lookup rows (in migrations); UseSeeding or a startup seeder for sample data.

## Interview answers
**Code-first vs database-first?**
In code-first, the C# entity classes and their configuration are the source of truth, and EF Core migrations generate and evolve the database schema. It's version-controlled and suits new, developer-owned databases. In database-first, the database already exists or is owned by DBAs, and you scaffold entities and a DbContext from it with `dotnet ef dbcontext scaffold`, re-scaffolding when the schema changes. It suits legacy or shared databases.

**What does SaveChanges do?**
It runs change detection over every entity the DbContext is tracking, determines which are Added, Modified or Deleted, and generates the corresponding INSERT, UPDATE and DELETE statements, updating only changed columns. It runs them in a single transaction, ordered to respect foreign keys and batched for efficiency, then reads back database-generated values like identity keys and concurrency tokens and resets the tracked entities to Unchanged. It returns the number of rows affected.

**What is a DbContext and what lifetime should it have?**
A DbContext is a unit of work and session with the database: it manages the connection, translates LINQ to SQL, materialises entities and tracks changes. It isn't thread-safe and is designed to be short-lived, so in ASP.NET Core it's registered as scoped (one per request), and background code creates a scope or uses `IDbContextFactory` per operation.
