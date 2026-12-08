## Strategy
Swap algorithms behind one interface.

```csharp
public interface IShippingCost { decimal For(Order o); }
public class Express : IShippingCost { public decimal For(Order o) => 150; }
public class Standard : IShippingCost { public decimal For(Order o) => o.Total > 999 ? 0 : 50; }
```

> **In real projects:** Pluggable shipping-cost or discount calculators chosen per country or campaign.

## Observer
Subscribers get notified of changes — C# events, `IObservable<T>`, domain events, SignalR.

> **In real projects:** Domain events: OrderPlaced notifies email, analytics and loyalty points independently.

## Command
Wrap a request as an object, so it can be queued, logged or undone. MediatR requests are commands.

> **In real projects:** Queued jobs and undo/redo — each action is an object you can store, retry or reverse.

## Mediator
Objects talk through a mediator instead of to each other directly (MediatR's `ISender`).

> **In real projects:** MediatR sends each request to its handler so controllers stay thin.

## Chain of responsibility
Pass a request along a chain of handlers, each handling or forwarding it.

```csharp
app.Use(async (ctx, next) => { /* auth check */ await next(ctx); });   // every middleware is a link
```

> **In real projects:** ASP.NET Core middleware and validation pipelines pass a request along a chain.

## State
An object changes behaviour when its state changes: an `Order` in Pending / Paid / Shipped, each state allowing different actions.

> **In real projects:** An order moves Pending → Paid → Shipped → Delivered, and each state allows different actions.

## Template method
A base class defines the steps; subclasses fill some in (`BackgroundService.ExecuteAsync`, `ControllerBase`).

> **In real projects:** A base report exporter defines the steps; CSV and PDF exporters fill in formatting.

## Interview answers
- **Where does ASP.NET Core use chain of responsibility?** The middleware pipeline (each middleware calls `next` or short-circuits), `DelegatingHandler`s on HttpClient, and MVC filters.
