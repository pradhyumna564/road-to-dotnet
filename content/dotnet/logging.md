## Why observability matters
**In plain words:** In production you can't attach a debugger or watch the console. **Observability** means your app tells you what it's doing, so you can answer "is it healthy?", "why was this order slow?" and "what broke at 2 a.m.?" It has three main signals:

| Signal | Answers | Example |
|---|---|---|
| **Logs** | What happened, in detail? | "Payment for order 1042 declined: insufficient funds" |
| **Metrics** | How much / how often / how fast, over time? | 120 orders/min, p95 latency 340 ms, 0.5% errors |
| **Traces** | Where did the time go in one request across services? | API 20 ms → Payment service 900 ms → DB 15 ms |

Plus **health checks**: "is this instance able to serve traffic right now?"

> **Real life:** A hospital patient. Logs are the nurse's notes ("10:15 gave medicine"), metrics are the heart-rate monitor graph, traces follow one patient's journey through reception, X-ray and the doctor, and the health check is "is the patient conscious and breathing?"

> Remember: logs (events), metrics (numbers over time), traces (one request's path), health checks (alive and ready?).

## ILogger and log levels
**In plain words:** **`ILogger<T>`** is .NET's built-in logging interface. You inject it and write messages with a **level** that says how important they are. Configuration decides which levels are actually written, so you can be detailed in development and quiet in production.

```csharp
public class OrderService(ILogger<OrderService> logger, QuickBiteDb db)
{
    public async Task<int> PlaceAsync(CreateOrderRequest req)
    {
        logger.LogInformation("Placing order for restaurant {RestaurantId} with {ItemCount} items",
            req.RestaurantId, req.Items.Count);
        try
        {
            var id = await SaveAsync(req);
            logger.LogInformation("Order {OrderId} placed, total {Total}", id, 640m);
            return id;
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Saving order for restaurant {RestaurantId} failed", req.RestaurantId);
            throw;
        }
    }
    private Task<int> SaveAsync(CreateOrderRequest req) => Task.FromResult(1042);
}
```

| Level | Use for | Production? |
|---|---|---|
| `Trace` | Very detailed internals (every step, values) | No |
| `Debug` | Developer diagnostics | Usually no |
| `Information` | Normal business events: order placed, user signed up | Yes |
| `Warning` | Something unusual but handled: retry succeeded, slow query, fallback used | Yes |
| `Error` | An operation failed: payment call threw, couldn't save | Yes, alert on spikes |
| `Critical` | The app or a key dependency is down: database unreachable | Yes, page someone |

```json
// appsettings.json: minimum level per category (namespace)
"Logging": {
  "LogLevel": {
    "Default": "Information",
    "Microsoft.AspNetCore": "Warning",
    "Microsoft.EntityFrameworkCore.Database.Command": "Warning"
  }
}
```

> **Watch out:** Never log passwords, tokens, full card numbers or personal data. Logs are copied to many systems and kept for a long time.

> Remember: inject `ILogger<T>`; pick the level honestly; configure minimum levels per namespace in appsettings.

## Structured logging (and why the template matters)
**In plain words:** **Structured logging** stores each log entry as **data with named fields**, not just a sentence. The message template `"Order {OrderId} placed"` keeps `OrderId = 1042` as a separate, searchable field. Then you can ask "show me every log for order 1042" or "count payment failures per restaurant", instead of grepping through text.

```csharp
// ✅ Structured: the template stays constant; values are separate fields
logger.LogInformation("Order {OrderId} placed by {CustomerId}, total {Total}", order.Id, customerId, total);

// ❌ String interpolation: the values are baked into the text, so nothing is searchable,
//    and the string is built even when this level is switched off
logger.LogInformation($"Order {order.Id} placed by {customerId}, total {total}");
```

```json
// What a log platform stores for the structured version
{
  "Timestamp": "2026-12-14T12:00:03Z",
  "Level": "Information",
  "MessageTemplate": "Order {OrderId} placed by {CustomerId}, total {Total}",
  "OrderId": 1042, "CustomerId": 42, "Total": 640.00,
  "TraceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "CorrelationId": "8f2a...", "Application": "QuickBite.Api", "Environment": "Production"
}
```

**Scopes** attach fields to *every* log written inside a block, for example all logs during one checkout:

```csharp
using (logger.BeginScope(new Dictionary<string, object> { ["OrderId"] = order.Id, ["CustomerId"] = customerId }))
{
    logger.LogInformation("Charging payment");      // both lines automatically include OrderId and CustomerId
    logger.LogInformation("Payment captured");
}
```

**High-performance logging** with the source generator, for hot paths:

```csharp
public static partial class Log
{
    [LoggerMessage(Level = LogLevel.Warning, Message = "Order {OrderId} delayed by {Minutes} min")]
    public static partial void OrderDelayed(ILogger logger, int orderId, int minutes);
}
Log.OrderDelayed(logger, 1042, 12);                   // no boxing, template parsed at compile time
```

> Remember: use message templates with {Named} placeholders, never $"" interpolation; scopes add context to many lines at once.

## Serilog
**In plain words:** **Serilog** is the most popular logging library for .NET. It plugs into `ILogger` (your code doesn't change) and adds **sinks** (where logs go: console, files, Seq, Elasticsearch, Datadog...), **enrichers** (extra fields on every entry) and JSON formatting.

```csharp
// dotnet add package Serilog.AspNetCore
builder.Host.UseSerilog((ctx, services, cfg) => cfg
    .ReadFrom.Configuration(ctx.Configuration)          // levels and sinks from appsettings
    .Enrich.FromLogContext()                              // include scope fields
    .Enrich.WithProperty("Application", "QuickBite.Api")
    .WriteTo.Console(new Serilog.Formatting.Compact.CompactJsonFormatter())
    .WriteTo.Seq("http://seq:5341"));

var app = builder.Build();
app.UseSerilogRequestLogging();    // ONE tidy line per request: "HTTP GET /api/orders/1042 responded 200 in 23 ms"
```

| Where logs go | Typical tool |
|---|---|
| Console (as JSON) | Containers: the platform collects stdout (Kubernetes, App Service) |
| Seq | Easy self-hosted log search for small teams |
| Elasticsearch + Kibana, Grafana Loki | Self-hosted at scale |
| Azure Application Insights, Datadog, New Relic | Hosted platforms with alerts and dashboards |

> Remember: Serilog = ILogger + many sinks + enrichers; log JSON to the console in containers and let the platform ship it.

## Health checks
**In plain words:** A **health check** is an endpoint that answers "**is this instance OK?**" Load balancers and Kubernetes call it every few seconds and stop sending traffic to unhealthy instances, or restart them. There are usually two kinds:
- **Liveness** ("am I alive?"): the process is running and not stuck. If it fails, the instance is restarted.
- **Readiness** ("can I take traffic?"): dependencies like the database are reachable. If it fails, traffic is paused but the instance isn't restarted.

```csharp
builder.Services.AddHealthChecks()
    .AddCheck("self", () => HealthCheckResult.Healthy(), tags: ["live"])
    .AddDbContextCheck<QuickBiteDb>(tags: ["ready"])                    // can we reach the database?
    .AddCheck<PaymentGatewayHealthCheck>("payments", tags: ["ready"]);

var app = builder.Build();
app.MapHealthChecks("/health/live",  new() { Predicate = c => c.Tags.Contains("live") });
app.MapHealthChecks("/health/ready", new() { Predicate = c => c.Tags.Contains("ready") });

public class PaymentGatewayHealthCheck(IHttpClientFactory http) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext ctx, CancellationToken ct = default)
    {
        var res = await http.CreateClient("payments").GetAsync("/status", ct);
        return res.IsSuccessStatusCode ? HealthCheckResult.Healthy() : HealthCheckResult.Degraded("Payment gateway slow or down");
    }
}
```

```text
GET /health/live  → 200 Healthy
GET /health/ready → 503 Unhealthy   (database unreachable: the load balancer stops sending traffic here)
```

> **Watch out:** Don't put database checks in the **liveness** probe. If the database blips, Kubernetes would restart *every* instance at once, turning a small problem into an outage.

> Remember: liveness = restart me if I'm stuck; readiness = don't send me traffic until my dependencies are OK.

## OpenTelemetry: traces and metrics
**In plain words:** **OpenTelemetry (OTel)** is the vendor-neutral standard for collecting **traces, metrics and logs**. You instrument once and can send the data to any backend (Azure Monitor, Jaeger, Grafana, Datadog). A **trace** follows **one request across every service** it touches: each step is a **span** with a start time and a duration, all sharing the same **trace id**.

```text
 Trace 4bf92f35...  POST /api/orders                         total 1,240 ms
 ├─ QuickBite.Api: validate request                             5 ms
 ├─ SQL: SELECT restaurant                                       12 ms
 ├─ HTTP POST payments-service /charge                       1,150 ms   ← the slow part
 │   └─ payments-service: call bank API                      1,120 ms
 └─ SQL: INSERT order                                            18 ms
```

```csharp
// dotnet add package OpenTelemetry.Extensions.Hosting + instrumentation + exporter packages
builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("QuickBite.Api"))
    .WithTracing(t => t
        .AddAspNetCoreInstrumentation()            // incoming requests
        .AddHttpClientInstrumentation()            // outgoing HTTP calls (trace id passed along automatically)
        .AddSqlClientInstrumentation()             // database calls
        .AddSource("QuickBite.Orders")             // your own spans
        .AddOtlpExporter())                        // send to a collector / backend
    .WithMetrics(m => m
        .AddAspNetCoreInstrumentation()            // request rate, duration, errors
        .AddRuntimeInstrumentation()               // GC, thread pool, memory
        .AddMeter("QuickBite.Orders")
        .AddOtlpExporter());

// Custom span and metric in your own code
public class CheckoutService
{
    private static readonly ActivitySource Source = new("QuickBite.Orders");
    private static readonly Meter Meter = new("QuickBite.Orders");
    private static readonly Counter<int> OrdersPlaced = Meter.CreateCounter<int>("orders_placed");

    public async Task CheckoutAsync(int orderId, string city)
    {
        using var span = Source.StartActivity("Checkout");         // appears in the trace
        span?.SetTag("order.id", orderId);
        await Task.Delay(10);                                       // ... real work ...
        OrdersPlaced.Add(1, new KeyValuePair<string, object?>("city", city));   // a metric with a dimension
    }
}
```

The **golden signals** to watch for any API: **latency** (p50/p95/p99), **traffic** (requests per second), **errors** (error rate) and **saturation** (CPU, memory, thread pool, database connections).

> Remember: OpenTelemetry = one standard for traces (one request across services), metrics (numbers over time) and logs; the trace id ties them together.

> **In real projects:** Logs include the `TraceId`, so from a slow trace you can jump straight to that request's logs. .NET Aspire's dashboard shows all of this locally during development.

## Interview answers
**Why structured logging?**
Structured logging records events as named properties plus a constant message template, rather than formatted strings. Log platforms can then index, filter, group and aggregate by fields like OrderId, CustomerId or StatusCode: "all errors for order 1042", or "failures per restaurant in the last hour". It enables dashboards and alerts, correlates entries through trace and correlation ids, and avoids wasted string formatting when a level is disabled. In .NET that means message templates with `{Placeholders}` (not interpolation), with Serilog or OpenTelemetry exporting JSON.

**Liveness vs readiness checks?**
Liveness tells the orchestrator whether the process is alive or stuck, and a failing liveness check triggers a restart, so it should check only the app itself. Readiness tells it whether the instance can serve traffic right now, including dependencies like the database. A failing readiness check removes the instance from load balancing without restarting it.

**What's the difference between logs, metrics and traces?**
Logs are detailed, timestamped records of individual events. Metrics are numeric measurements aggregated over time (request rate, latency percentiles, error rate), which are cheap to store and good for dashboards and alerts. Traces record the path and timing of a single request across services as spans sharing a trace id, which shows where time went or where a failure occurred.
