## What dependency injection is
**In plain words:** A class's **dependencies** are the other objects it needs to do its job. `OrderService` needs a repository to save orders and an email sender to send receipts. With **dependency injection (DI)**, the class doesn't create those objects with `new`. It **asks for them in its constructor**, and something else (the **DI container**) creates and passes them in.

> **Real life:** A chef doesn't grow vegetables or build the stove. They say "I need tomatoes and a stove", and the restaurant provides them. Swap the supplier and the chef's recipe doesn't change. DI is the restaurant handing each worker what they asked for.

```csharp
// ❌ Without DI: the class builds its own dependencies, so it's welded to them
public class OrderService
{
    private readonly SqlOrderRepository _repo = new("Server=prod;...");   // can't swap, can't test
    private readonly SmtpEmailSender _email = new("smtp.quickbite.com");
}

// ✅ With DI: the class just declares what it needs
public class OrderService(IOrderRepository repo, IEmailSender email)
{
    public async Task PlaceAsync(Order order)
    {
        await repo.SaveAsync(order);
        await email.SendReceiptAsync(order);
    }
}
```

Why it's worth it:

| Benefit | Example |
|---|---|
| Swap implementations | Change `SmtpEmailSender` to `SendGridEmailSender` with one line in Program.cs |
| Easy testing | Pass a fake repository in a unit test, so the test needs no database |
| Shared lifetimes | One `HttpClient` handler pool for the app, one `DbContext` per request, managed for you |
| Clear dependencies | The constructor lists everything a class needs |

> Remember: classes ask for what they need (constructor parameters); the container creates and supplies it.

> **In real projects:** In ASP.NET Core nearly everything is wired through DI: controllers, services, DbContext, loggers, options and HttpClients.

## Registering and resolving services
**In plain words:** In `Program.cs` you **register** services, which tells the container "when someone asks for `IOrderRepository`, give them an `EfOrderRepository`". When ASP.NET Core needs to create an endpoint or controller, it **resolves** it: it looks at the constructor, finds each parameter type in the registrations, creates those (and *their* dependencies), and passes them in.

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddScoped<IOrderRepository, EfOrderRepository>();    // interface → implementation
builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
builder.Services.AddScoped<OrderService>();                          // a concrete class can be registered too
builder.Services.AddSingleton(TimeProvider.System);                  // register an existing instance

var app = builder.Build();

// Endpoint parameters are resolved from DI automatically
app.MapPost("/orders", async (CreateOrderRequest req, OrderService orders) =>
{
    var order = Order.From(req);
    await orders.PlaceAsync(order);
    return Results.Created($"/orders/{order.Id}", order);
});
```

```text
 Request needs OrderService
   └─ OrderService(IOrderRepository, IEmailSender)
        ├─ IOrderRepository → EfOrderRepository(QuickBiteDb)
        │                         └─ QuickBiteDb(DbContextOptions) → created per request
        └─ IEmailSender → SmtpEmailSender(IOptions<SmtpSettings>)
 The container builds this whole tree for you.
```

> **Watch out:** If you forget a registration, you get an error at startup or on the first request: *"Unable to resolve service for type 'IEmailSender' while attempting to activate 'OrderService'."* Read the message: it names exactly what's missing.

> Remember: register in Program.cs (`builder.Services.AddX<Interface, Impl>()`), then just ask for the interface in constructors or endpoint parameters.

> **In real projects:** Group registrations per feature into extension methods (`services.AddOrdering()`), so Program.cs stays readable.

## The three lifetimes: transient, scoped, singleton
**In plain words:** The **lifetime** says *how long* one created object is reused.
- **Transient:** a **new** object **every time** someone asks.
- **Scoped:** **one per request.** Everyone handling the same HTTP request shares it; the next request gets a new one.
- **Singleton:** **one for the whole app**, created once and shared by everyone until the app stops.

> **Real life:** In a restaurant, napkins are transient (a fresh one every time), a table's water jug is scoped (shared by everyone at that table during their meal, replaced for the next guests), and the kitchen's big oven is a singleton (one for the whole restaurant, all day).

```csharp
builder.Services.AddTransient<IPriceCalculator, PriceCalculator>();   // cheap, stateless helpers
builder.Services.AddScoped<IOrderRepository, EfOrderRepository>();    // anything using DbContext
builder.Services.AddSingleton<IMenuCache, MenuCache>();               // shared, thread-safe state
```

```text
                      Request 1                      Request 2
                ┌──────────────────────┐      ┌──────────────────────┐
 Transient      │  A1   A2   A3        │      │  A4   A5             │   new every time
 Scoped         │  B1   B1   B1        │      │  B2   B2             │   one per request
 Singleton      │  C1   C1   C1        │      │  C1   C1             │   one for the app
                └──────────────────────┘      └──────────────────────┘
```

| Lifetime | Created | Use for | Must be thread-safe? |
|---|---|---|---|
| Transient | Every resolve | Lightweight, stateless services | No (not shared) |
| Scoped | Once per request (scope) | `DbContext`, repositories, unit of work, per-request user info | No (one request at a time) |
| Singleton | Once per app | Caches, configuration readers, `HttpClient` factories, clients for Redis or Service Bus | **Yes** (all requests share it) |

> **Watch out:** A singleton is shared by many requests **at the same time**, so any mutable state in it (a `Dictionary`, a counter) must be thread-safe (`ConcurrentDictionary`, `Interlocked`, `lock`).

> Remember: Transient = new each time. Scoped = one per request. Singleton = one forever (thread-safe!).

> **In real projects:** `AddDbContext` registers `DbContext` as **scoped**, so every service in one request shares the same database connection and change tracker, and one `SaveChanges` commits everything together.

## The captive dependency problem
**In plain words:** A **captive dependency** happens when a **longer-lived** service holds onto a **shorter-lived** one. The classic case is a **singleton that depends on a scoped service**. The singleton is created once, so it captures the scoped object from the first request and keeps using it **forever**, across all requests and threads. For a `DbContext`, that means stale data, memory growth, and crashes because `DbContext` isn't thread-safe.

```csharp
// ❌ Singleton captures a scoped DbContext
builder.Services.AddScoped<QuickBiteDb>();
builder.Services.AddSingleton<MenuCache>();

public class MenuCache(QuickBiteDb db)            // db from the FIRST request, kept forever
{
    public Task<List<MenuItem>> LoadAsync(int id) => db.MenuItems.Where(m => m.RestaurantId == id).ToListAsync();
}
```

ASP.NET Core catches this in **Development** ("scope validation"): *"Cannot consume scoped service 'QuickBiteDb' from singleton 'MenuCache'."*

The fix: inject **`IServiceScopeFactory`** (a singleton itself), and create a short-lived scope each time you need the scoped service.

```csharp
// ✅ Create a scope when needed
public class MenuCache(IServiceScopeFactory scopes)
{
    public async Task<List<MenuItem>> LoadAsync(int id)
    {
        using var scope = scopes.CreateScope();                       // like a mini "request"
        var db = scope.ServiceProvider.GetRequiredService<QuickBiteDb>();
        return await db.MenuItems.Where(m => m.RestaurantId == id).ToListAsync();
    }                                                                 // scope disposed → DbContext disposed
}
```

| Depends on → | Transient | Scoped | Singleton |
|---|---|---|---|
| **Transient** | ✅ | ✅ | ✅ |
| **Scoped** | ✅ | ✅ | ✅ |
| **Singleton** | ⚠ (becomes a singleton too) | ❌ captive | ✅ |

> Remember: a service may only depend on services that live **as long or longer**. Singletons that need scoped services create a scope with IServiceScopeFactory.

> **In real projects:** Background services (`BackgroundService` is a singleton) hit this constantly; they always use `IServiceScopeFactory` to get a `DbContext` per job.

## The options pattern
**In plain words:** Instead of reading settings as loose strings everywhere (`config["Smtp:Host"]`), you create a small **class** that matches a section of `appsettings.json`, **bind** it once, and inject it as **`IOptions<T>`**. Your code gets typed, validated settings.

```json
// appsettings.json
{
  "Delivery": {
    "FreeDeliveryAbove": 500,
    "BaseFee": 40,
    "MaxDistanceKm": 12
  }
}
```

```csharp
public class DeliveryOptions
{
    public const string Section = "Delivery";
    [Range(0, 5000)] public decimal FreeDeliveryAbove { get; set; }
    [Range(0, 500)]  public decimal BaseFee { get; set; }
    [Range(1, 50)]   public int MaxDistanceKm { get; set; }
}

builder.Services.AddOptions<DeliveryOptions>()
    .BindConfiguration(DeliveryOptions.Section)
    .ValidateDataAnnotations()                      // check the [Range] rules
    .ValidateOnStart();                             // fail at startup, not on the first request

public class DeliveryFeeService(IOptions<DeliveryOptions> options)
{
    private readonly DeliveryOptions _o = options.Value;
    public decimal FeeFor(decimal orderTotal) => orderTotal >= _o.FreeDeliveryAbove ? 0 : _o.BaseFee;
}
```

> Remember: settings section → class → `AddOptions<T>().BindConfiguration(...).ValidateOnStart()` → inject `IOptions<T>`. (More in the Configuration lesson.)

> **In real projects:** Every external integration (payment gateway, SMTP, storage) gets its own options class, validated at startup, so a missing setting stops the deployment immediately instead of failing at 2 a.m.

## Keyed services
**In plain words:** Sometimes you have **several implementations of the same interface** and need a specific one: for example, a Razorpay and a Stripe payment gateway. **Keyed services** (.NET 8+) let you register each with a **key** and ask for the one you want by that key.

```csharp
builder.Services.AddKeyedScoped<IPaymentGateway, RazorpayGateway>("razorpay");
builder.Services.AddKeyedScoped<IPaymentGateway, StripeGateway>("stripe");

// Ask for a specific one
public class IndiaCheckout([FromKeyedServices("razorpay")] IPaymentGateway gateway) { /* ... */ }

// Or pick at run time
app.MapPost("/pay/{provider}", async (string provider, PayRequest req, IServiceProvider sp) =>
{
    var gateway = sp.GetRequiredKeyedService<IPaymentGateway>(provider);
    return await gateway.ChargeAsync(req.Amount, req.CustomerId);
});
```

If you register several implementations *without* keys, asking for `IPaymentGateway` gives you the **last** one registered, and asking for `IEnumerable<IPaymentGateway>` gives you **all** of them (useful for "run every validator" or "notify on every channel").

> Remember: same interface, several implementations → keyed services pick one by name; `IEnumerable<T>` gets them all.

> **In real projects:** Payment providers per country, storage per tenant (Azure Blob vs S3), and notification channels (SMS, email, push) are typical keyed or `IEnumerable<T>` cases.

## Common mistakes
| Mistake | What goes wrong | Fix |
|---|---|---|
| `new`-ing dependencies inside classes | Can't swap or test | Ask for them in the constructor |
| Singleton depends on scoped | Captive dependency, thread bugs | `IServiceScopeFactory`, or make the outer service scoped |
| Mutable state in a singleton without locking | Random corruption under load | Concurrent collections / `lock`, or don't share state |
| Service locator everywhere (`sp.GetService<T>()` in business code) | Hidden dependencies | Constructor injection; resolve manually only in infrastructure code |
| Huge constructors (10+ parameters) | The class does too much | Split the class (Single Responsibility) |
| Disposing injected services yourself | Container also disposes it → errors | Let the container own what it created |

## Interview answers
**Explain the three lifetimes.**
Transient services are created every time they're requested, so they suit lightweight stateless helpers. Scoped services are created once per scope, and in ASP.NET Core a scope is one HTTP request, so everything in that request shares the instance; `DbContext` and repositories are scoped. Singleton services are created once and shared by the whole application for its lifetime, so they must be thread-safe; caches, configuration readers and clients that manage connection pools are typical singletons.

**What happens if a singleton depends on a scoped service?**
It becomes a captive dependency. The singleton is created once and holds onto the scoped instance from the first scope forever, so the scoped service effectively becomes a singleton. For a `DbContext` that means stale tracked data, growing memory, and concurrency exceptions because `DbContext` isn't thread-safe. ASP.NET Core's scope validation throws an error in Development. The fix is to make the consumer scoped, or inject `IServiceScopeFactory` and create a scope each time the scoped service is needed.

**Why use dependency injection at all?**
It removes hard-coded dependencies: classes depend on abstractions and receive implementations from outside. That makes code easy to test with fakes, lets you swap implementations through configuration, centralises lifetime management, and makes each class's dependencies explicit in its constructor.
