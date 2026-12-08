## Single responsibility
A class should have one reason to change.

```csharp
// ✘ OrderService saves orders AND sends emails AND builds PDFs
// ✔ OrderService saves orders; EmailSender sends; InvoicePdf builds
```

> **In real projects:** Splitting a 2,000-line OrderService into pricing, payment and notification classes makes changes safer.

## Open/closed
Open for extension, closed for modification — add new behaviour by adding new classes.

```csharp
public interface IDiscount { decimal Apply(decimal total); }
public class FestiveDiscount : IDiscount { public decimal Apply(decimal t) => t * 0.9m; }
// Add new discounts without editing the checkout code.
```

> **In real projects:** Adding a new payment method by adding a class, not by editing a giant switch.

## Liskov substitution
A subclass must work anywhere its base class is expected. The classic violation: `Square : Rectangle`, where setting Width also changes Height and breaks callers.

> **In real projects:** A `ReadOnlyRepository` that throws on Save breaks callers expecting a normal repository.

## Interface segregation
Many small interfaces beat one huge one.

```csharp
public interface IReader { Order Get(int id); }
public interface IWriter { void Save(Order o); }
```

> **In real projects:** Small interfaces (`IReadOrders`, `IWriteOrders`) make mocking in unit tests easy.

## Dependency inversion
Depend on abstractions, not concrete classes; let DI inject them.

```csharp
public class Checkout(IPaymentGateway gateway)   // not "new StripeGateway()"
{
    public void Pay(decimal amt) => gateway.Charge(amt);
}
```

> **In real projects:** Controllers depend on `IOrderService`, so tests can inject a fake and production can inject the real one.

## DRY, KISS, YAGNI
- **DRY**: don't repeat the same knowledge in two places.
- **KISS**: the simplest thing that works.
- **YAGNI**: don't build it until you need it.

> **In real projects:** Not building a "generic rule engine" before there are three real rules.

## Interview answers
- **Explain SOLID** — S: one reason to change. O: extend without editing. L: subtypes must be substitutable. I: small focused interfaces. D: depend on abstractions.
- **DI vs dependency inversion?** Dependency inversion is the principle (depend on abstractions). Dependency injection is a technique that implements it (the container passes the abstraction's implementation into the constructor).
