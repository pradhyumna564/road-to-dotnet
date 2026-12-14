## Why architecture matters
**In plain words:** **Architecture** is how you **organise code into parts**, and which parts are **allowed to depend on which**. In a small app anything works. As the app and the team grow, a clear structure decides whether adding a feature takes a day or a week, and whether a change in the database code breaks the pricing rules.

> **Real life:** A small food stall can have one person doing everything. A big restaurant needs a layout: kitchen, counter, storeroom, accounts. Each has its own job, and the recipes don't change when you switch vegetable suppliers.

Goals of a good architecture:

| Goal | Meaning |
|---|---|
| Separation of concerns | HTTP code, business rules and database code live in different places |
| Testability | Business rules can be tested without a web server or database |
| Replaceability | Swap SQL Server for PostgreSQL, or SMTP for SendGrid, without touching the rules |
| Understandability | A new developer can find where things are |

> Remember: architecture = which code goes where, and the direction of dependencies.

## Layered (N-tier) vs clean architecture
**In plain words:**
- **Layered architecture** stacks layers: Presentation → Business → Data. Each layer calls the one below. It's simple, but the business layer **depends on the data layer**, so your rules end up tied to EF Core or SQL.
- **Clean architecture** (also called onion or hexagonal) **flips that dependency**. The **business rules sit in the centre and depend on nothing**. Outer layers (database, web, email) depend **inward** and plug in through **interfaces** that the inner layers define.

```text
 Layered (traditional)                 Clean architecture
 ─────────────────────                 ──────────────────
   Presentation (API)                  ┌───────────────────────────────────┐
         │ depends on                  │  Api / Infrastructure (outer)     │
         ▼                             │   ┌───────────────────────────┐   │
   Business logic                      │   │  Application (use cases)  │   │
         │ depends on                  │   │   ┌───────────────────┐   │   │
         ▼                             │   │   │ Domain (entities, │   │   │
   Data access (EF Core, SQL)          │   │   │ rules) no deps    │   │   │
                                       │   │   └───────────────────┘   │   │
 Business depends on the database      │   └───────────────────────────┘   │
                                       └───────────────────────────────────┘
                                       All arrows point INWARD; the centre knows nothing about EF, HTTP or email
```

The trick that makes clean architecture work is **dependency inversion**: the Application layer declares `IOrderRepository` and `IEmailSender`; Infrastructure implements them; DI connects them at startup.

> Remember: layered = top-down dependencies down to the database; clean = everything depends inward on the domain, with interfaces at the edges.

## Domain, Application, Infrastructure, Api
**In plain words:** A clean-architecture .NET solution usually has four projects:

| Project | Contains | Depends on | QuickBite examples |
|---|---|---|---|
| **Domain** | Entities, value objects, business rules, domain events | Nothing | `Order`, `Money`, `Order.Cancel()` rule "only before Preparing" |
| **Application** | Use cases, interfaces for external things, DTOs, validation | Domain | `PlaceOrderHandler`, `IOrderRepository`, `IPaymentGateway` |
| **Infrastructure** | EF Core DbContext, repositories, email, payment, file storage | Application (+ Domain) | `QuickBiteDb`, `EfOrderRepository`, `RazorpayGateway` |
| **Api** (Presentation) | Endpoints/controllers, middleware, DI wiring, Program.cs | Application, Infrastructure (for wiring only) | `POST /orders` → calls `PlaceOrderHandler` |

```csharp
// Domain: pure business rules, no EF Core, no HTTP
public class Order
{
    public int Id { get; private set; }
    public OrderStatus Status { get; private set; } = OrderStatus.Placed;
    private readonly List<OrderLine> _lines = [];
    public IReadOnlyList<OrderLine> Lines => _lines;
    public decimal Total => _lines.Sum(l => l.Price * l.Qty);

    public void AddLine(string dish, decimal price, int qty)
    {
        if (qty is < 1 or > 20) throw new DomainException("Quantity must be 1–20");
        _lines.Add(new OrderLine(dish, price, qty));
    }

    public void Cancel()
    {
        if (Status is not (OrderStatus.Placed or OrderStatus.Accepted))
            throw new DomainException("Too late to cancel: the food is already being prepared");
        Status = OrderStatus.Cancelled;
    }
}

// Application: a use case + the interfaces it needs
public interface IOrderRepository { Task<Order?> GetAsync(int id, CancellationToken ct); Task SaveChangesAsync(CancellationToken ct); }

public class CancelOrderHandler(IOrderRepository orders)
{
    public async Task<bool> HandleAsync(int orderId, CancellationToken ct)
    {
        var order = await orders.GetAsync(orderId, ct);
        if (order is null) return false;
        order.Cancel();                                  // the rule lives in the domain
        await orders.SaveChangesAsync(ct);
        return true;
    }
}

// Infrastructure: implements the interface with EF Core
public class EfOrderRepository(QuickBiteDb db) : IOrderRepository
{
    public Task<Order?> GetAsync(int id, CancellationToken ct) => db.Orders.Include(o => o.Lines).SingleOrDefaultAsync(o => o.Id == id, ct);
    public Task SaveChangesAsync(CancellationToken ct) => db.SaveChangesAsync(ct);
}

// Api: thin endpoint + DI wiring
builder.Services.AddScoped<IOrderRepository, EfOrderRepository>();
builder.Services.AddScoped<CancelOrderHandler>();
app.MapPost("/orders/{id:int}/cancel", async (int id, CancelOrderHandler h, CancellationToken ct) =>
    await h.HandleAsync(id, ct) ? Results.NoContent() : Results.NotFound());
```

> **Watch out:** Don't over-engineer. Four projects, interfaces for everything and mappers between every layer is a lot of ceremony for a 10-endpoint CRUD service. Start simple and add structure when complexity appears.

> Remember: Domain (rules, no dependencies) ← Application (use cases, interfaces) ← Infrastructure (implementations) / Api (HTTP + wiring).

## Repository and unit of work
**In plain words:** A **repository** hides data access behind a collection-like interface (`GetAsync`, `Add`). A **unit of work** groups changes so they're saved together in one transaction. **EF Core already implements both**: `DbSet<T>` is a repository and `DbContext` is a unit of work. Whether to add your own on top is a common debate.

| Add your own repository when... | Use DbContext directly when... |
|---|---|
| You follow strict clean architecture/DDD, and Application must not reference EF Core | The app is small or CRUD-heavy |
| You want aggregate-focused methods (`GetOrderWithLines`) and to hide query details | You'd only be wrapping every DbSet method one-to-one (a "generic repository" adds nothing) |
| You might swap persistence or need simple fakes in unit tests | You test with a real database (Testcontainers) anyway |

```csharp
// ❌ Generic repository: just re-exposes EF Core, and loses Include, projections, AsNoTracking...
public interface IRepository<T> { Task<T?> GetById(int id); Task<List<T>> GetAll(); void Add(T e); }

// ✅ Specific repository per aggregate, with meaningful methods
public interface IOrderRepository
{
    Task<Order?> GetWithLinesAsync(int id, CancellationToken ct);
    void Add(Order order);
    Task SaveChangesAsync(CancellationToken ct);       // the unit of work commit
}
```

> Remember: EF Core is already a repository + unit of work; add your own only as specific, aggregate-focused interfaces, never as a generic wrapper.

## CQRS and MediatR
**In plain words:** **CQRS** (Command Query Responsibility Segregation) means handling **writes (commands)** and **reads (queries)** with **separate models and code paths**. Commands go through the domain model and its rules; queries can skip it and read straight into DTOs (even with Dapper, or from a read-optimised copy of the data).

```text
 Commands (change state)                    Queries (read only)
 PlaceOrder, CancelOrder                    GetOrderSummary, ListRestaurantOrders
   → validation                               → straight projection to DTO
   → load aggregate, apply domain rules       → AsNoTracking / Dapper / read replica
   → SaveChanges, publish events              → can be cached
```

**MediatR** is a library that sends each command or query object to its **single handler**, with **pipeline behaviours** for cross-cutting work like validation, logging and transactions:

```csharp
// Command + handler
public record CancelOrderCommand(int OrderId) : IRequest<bool>;

public class CancelOrderCommandHandler(IOrderRepository orders) : IRequestHandler<CancelOrderCommand, bool>
{
    public async Task<bool> Handle(CancelOrderCommand cmd, CancellationToken ct)
    {
        var order = await orders.GetWithLinesAsync(cmd.OrderId, ct);
        if (order is null) return false;
        order.Cancel();
        await orders.SaveChangesAsync(ct);
        return true;
    }
}

// Query + handler: reads directly, no domain model needed
public record GetOrderSummaryQuery(int OrderId) : IRequest<OrderSummaryDto?>;

public class GetOrderSummaryHandler(QuickBiteDb db) : IRequestHandler<GetOrderSummaryQuery, OrderSummaryDto?>
{
    public Task<OrderSummaryDto?> Handle(GetOrderSummaryQuery q, CancellationToken ct) =>
        db.Orders.AsNoTracking().Where(o => o.Id == q.OrderId)
          .Select(o => new OrderSummaryDto(o.Id, o.Status.ToString(), o.Lines.Sum(l => l.Price * l.Qty)))
          .SingleOrDefaultAsync(ct);
}

// Endpoint: just sends
app.MapPost("/orders/{id:int}/cancel", async (int id, ISender sender) =>
    await sender.Send(new CancelOrderCommand(id)) ? Results.NoContent() : Results.NotFound());
```

> **Watch out:** CQRS doesn't require two databases, event sourcing or MediatR. The simplest form is just "separate command and query classes over the same database". MediatR adds indirection (harder "go to definition"), and newer versions need a commercial licence for larger companies, so plain handler classes injected directly are a fine alternative.

> Remember: CQRS = separate write path (domain rules) and read path (direct DTO queries); MediatR is optional plumbing.

## Vertical slice architecture
**In plain words:** Instead of organising by **technical layer** (all controllers together, all services together, all repositories together), **vertical slices** organise by **feature**. Everything for "Cancel order" (endpoint, request, handler, validation, query) lives together in one folder or file. Changing a feature means touching one place.

```text
 By layer (horizontal)             By feature (vertical slices)
 Controllers/OrdersController.cs   Features/Orders/PlaceOrder.cs       ← endpoint + request + validator + handler
 Services/OrderService.cs          Features/Orders/CancelOrder.cs
 Repositories/OrderRepository.cs   Features/Orders/GetOrderSummary.cs
 DTOs/OrderDto.cs                  Features/Menu/UpdateMenuItem.cs
 Validators/OrderValidator.cs      Domain/Order.cs                      ← shared domain stays shared
```

| | Clean architecture (layers) | Vertical slices |
|---|---|---|
| Organised by | Technical role | Feature / use case |
| Adding a feature | Touch many folders/projects | Add one slice |
| Shared abstractions | Many | Few: each slice picks what it needs |
| Good for | Rich domains, long-lived systems, large teams | Feature-heavy apps, CRUD plus some logic |

They combine well: a rich **Domain** project in the centre, with **features as slices** around it.

> Remember: vertical slices group code by feature, not by layer; less jumping around, fewer pointless abstractions.

## Domain-driven design basics
**In plain words:** **DDD** is a way of designing software around the **business domain**, using the **same language as the business experts**. Its building blocks help you put rules in the right place.

| Term | Meaning | QuickBite example |
|---|---|---|
| Ubiquitous language | Shared vocabulary used by developers and business | "Order is *accepted* by the restaurant, *picked up* by the rider" |
| Entity | Has an identity that persists over time | `Order` #1042, `Customer` #42 |
| Value object | Defined only by its values, immutable | `Money(640, "INR")`, `Address`, `GeoPoint` |
| Aggregate | A cluster of objects changed together through one **root** | `Order` (root) + its `OrderLines`; lines are only changed via `order.AddLine()` |
| Domain event | Something important that happened | `OrderPlaced`, `OrderCancelled` → notify the restaurant |
| Bounded context | A boundary where a model and its words have one meaning | "Order" in Ordering vs Delivery vs Billing |

```csharp
// Value object as a record: equality by value, immutable, validates itself
public record Money(decimal Amount, string Currency)
{
    public Money
    {
        if (Amount < 0) throw new DomainException("Money cannot be negative");
    }
    public Money Add(Money other) =>
        other.Currency == Currency ? this with { Amount = Amount + other.Amount }
                                   : throw new DomainException("Currency mismatch");
}
```

> **Watch out:** An **anaemic domain model** (entities with only getters and setters, all rules in services) loses most of DDD's benefit. Put rules inside the entities: `order.Cancel()`, not `order.Status = Cancelled`.

> Remember: model the business in its own language; entities with behaviour, value objects for concepts, aggregates as consistency boundaries.

## Interview answers
**Explain clean architecture.**
Clean architecture organises code in concentric layers with dependencies pointing inward. The Domain at the centre contains entities and business rules and depends on nothing. Application contains use cases and defines interfaces for what it needs from the outside world, like repositories, email and payment. Infrastructure implements those interfaces with EF Core and external services, and the Api/presentation layer handles HTTP and wires everything together with DI. Because of dependency inversion, business logic is independent of frameworks, databases and UI, so it's testable in isolation and infrastructure can change without touching the rules. The cost is extra projects and abstractions, so it should be sized to the system's complexity.

**Is the repository pattern needed with EF Core?**
Not necessarily. `DbContext` already implements unit of work and `DbSet<T>` already acts as a repository, so a generic repository wrapper mostly hides useful EF Core features (Include, projections, AsNoTracking) and adds code. In small or CRUD-focused apps I use DbContext directly, often per vertical slice, and test against a real database. In a DDD or clean-architecture codebase where the Application layer shouldn't depend on EF Core, I'd add specific, aggregate-oriented repositories (like `IOrderRepository.GetWithLinesAsync`) rather than a generic one.

**What is CQRS?**
Command Query Responsibility Segregation separates operations that change state (commands, which go through domain rules, validation and transactions) from operations that read state (queries, which project directly to DTOs and can use optimised paths such as Dapper, caching or read replicas). It can be as simple as separate handler classes on one database, and only optionally extends to separate read stores or event sourcing.
