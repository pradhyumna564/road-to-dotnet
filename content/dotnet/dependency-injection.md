## Built-in DI container
Register services in `Program.cs`; ASP.NET Core creates them and injects them into constructors.

```csharp
builder.Services.AddScoped<IOrderService, OrderService>();

public class OrdersController(IOrderService orders) : ControllerBase { }
```

> **In real projects:** Every controller gets its DbContext, logger and services injected — no `new` scattered through the code.

## Transient, scoped, singleton
| Lifetime | One instance per… | Good for |
|---|---|---|
| Transient | every injection | light, stateless helpers |
| Scoped | HTTP request | DbContext, unit of work, per-request services |
| Singleton | whole app | caches, config, HttpClient handlers |

> **In real projects:** DbContext is scoped (one per request); HttpClient handlers and caches are singletons.

## Captive dependency problem
A singleton that depends on a scoped service "captures" it forever — e.g. one DbContext shared by all requests and threads. ASP.NET Core throws at startup in Development (scope validation). Fix: make the consumer scoped, or create a scope with `IServiceScopeFactory`.

> **In real projects:** A singleton holding a scoped DbContext leads to stale data and threading bugs in production.

## Options pattern
```csharp
builder.Services.Configure<SmtpOptions>(builder.Configuration.GetSection("Smtp"));
public class Mailer(IOptions<SmtpOptions> opt) { /* opt.Value.Host */ }
```

> **In real projects:** Strongly typed `SmtpOptions` injected wherever emails are sent, validated at startup.

## Keyed services
```csharp
builder.Services.AddKeyedSingleton<IPayment, UpiPayment>("upi");
builder.Services.AddKeyedSingleton<IPayment, CardPayment>("card");
public class Checkout([FromKeyedServices("upi")] IPayment pay) { }
```

> **In real projects:** Choosing between "stripe" and "razorpay" payment implementations by key at runtime.

## Interview answers
- **Three lifetimes?** Transient: new every time. Scoped: one per request. Singleton: one for the app's lifetime.
- **Singleton depending on scoped?** The scoped instance gets captured and lives forever — shared across requests, stale data, thread-safety bugs (DbContext isn't thread-safe). ASP.NET Core's scope validation throws for this in development.
