## Strategy
Swap algorithms behind one interface.

```csharp
public interface IShippingCost { decimal For(Order o); }
public class Express : IShippingCost { public decimal For(Order o) => 150; }
public class Standard : IShippingCost { public decimal For(Order o) => o.Total > 999 ? 0 : 50; }
```

## Observer
Subscribers get notified of changes — C# events, `IObservable<T>`, domain events, SignalR.

## Command
Wrap a request as an object, so it can be queued, logged or undone. MediatR requests are commands.

## Mediator
Objects talk through a mediator instead of to each other directly (MediatR's `ISender`).

## Chain of responsibility
Pass a request along a chain of handlers, each handling or forwarding it.

```csharp
app.Use(async (ctx, next) => { /* auth check */ await next(ctx); });   // every middleware is a link
```

## State
An object changes behaviour when its state changes: an `Order` in Pending / Paid / Shipped, each state allowing different actions.

## Template method
A base class defines the steps; subclasses fill some in (`BackgroundService.ExecuteAsync`, `ControllerBase`).

## Interview answers
- **Where does ASP.NET Core use chain of responsibility?** The middleware pipeline (each middleware calls `next` or short-circuits), `DelegatingHandler`s on HttpClient, and MVC filters.
