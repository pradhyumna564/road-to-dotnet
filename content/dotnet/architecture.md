## Layered vs clean architecture
Layered: UI → Business → Data, with business logic depending on the data layer. **Clean architecture** flips it: the **domain** sits in the centre with no dependencies; outer layers (infrastructure, web) depend inward.

```
Api → Application → Domain
Infrastructure → Application (implements its interfaces)
```

> **In real projects:** Large enterprise apps keep business rules independent of EF Core and ASP.NET so either can be swapped.

## Domain, application, infrastructure
- **Domain**: entities, value objects, business rules. No EF, no HTTP.
- **Application**: use cases (PlaceOrder), interfaces (`IOrderRepository`, `IEmailSender`), DTOs, validation.
- **Infrastructure**: EF Core, email, payment gateways, file storage — implementations of those interfaces.
- **Api**: controllers/endpoints, DI wiring.

> **In real projects:** Pricing rules live in the domain, use cases in application, SQL and email in infrastructure.

## Repository and unit of work
Repository = collection-like access to aggregates (`IOrderRepository.GetAsync(id)`). Unit of work = commit all changes together (`SaveChangesAsync`). In EF Core, `DbSet` is already a repository and `DbContext` a unit of work.

> **In real projects:** Hiding data access behind interfaces makes business logic unit-testable with fakes.

## CQRS and MediatR
Separate **commands** (change state) from **queries** (read state); each gets its own handler and model.

```csharp
public record PlaceOrder(int CustomerId, List<int> ProductIds) : IRequest<int>;
public class PlaceOrderHandler(ShopDb db) : IRequestHandler<PlaceOrder, int>
{
    public async Task<int> Handle(PlaceOrder cmd, CancellationToken ct) { /* ... */ return 1; }
}
app.MapPost("/orders", (PlaceOrder cmd, ISender sender) => sender.Send(cmd));
```

> **In real projects:** Separate read models for fast dashboards, and command handlers for complex writes.

## Vertical slice architecture
Organise by **feature** (`Features/Orders/PlaceOrder.cs` holding endpoint, handler, validator, DTO) instead of by technical layer. Fewer jumps between folders, easy to change one feature.

> **In real projects:** Each feature folder (PlaceOrder, CancelOrder) holds everything it needs — easy to find and change.

## Domain-driven design basics
Ubiquitous language, **entities** (identity), **value objects** (equality by value — Money, Address), **aggregates** (consistency boundaries with one root), **domain events**, bounded contexts.

> **In real projects:** Banking and insurance systems model "Policy", "Claim" and their rules in the language the business uses.

## Interview answers
- **Explain clean architecture.** Dependencies point inward to the domain. The core business rules know nothing about databases or frameworks; infrastructure implements interfaces defined by the application layer. That keeps the core testable and swappable.
- **Repository pattern with EF Core?** Often unnecessary — DbContext already is a unit of work and DbSet a repository. Add one only for aggregate-focused domains or to hide complex queries; avoid generic `IRepository<T>` wrappers that leak IQueryable.
