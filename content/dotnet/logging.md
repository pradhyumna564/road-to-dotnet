## ILogger and log levels
```csharp
public class OrderService(ILogger<OrderService> log)
{
    public void Place(int id) => log.LogInformation("Order {OrderId} placed", id);
}
```
Levels: Trace < Debug < Information < Warning < Error < Critical. Configure the minimum level per category in appsettings.

> **In real projects:** Information for business events, Warning for retries, Error for failures — and Debug off in production.

## Structured logging with Serilog
Log **properties**, not just text, so you can query `OrderId = 42` later.

```csharp
builder.Host.UseSerilog((ctx, cfg) => cfg.ReadFrom.Configuration(ctx.Configuration).WriteTo.Console().WriteTo.Seq("http://localhost:5341"));
log.LogInformation("Payment {PaymentId} failed for {Amount}", pid, amt);   // ✔ template
log.LogInformation($"Payment {pid} failed");                               // ✘ interpolation loses structure
```

> **In real projects:** Searching logs for `OrderId = 1234` across all services in Seq, Elastic or Application Insights.

## Health checks
```csharp
builder.Services.AddHealthChecks().AddSqlServer(cs);
app.MapHealthChecks("/health");
```
Load balancers and Kubernetes call these to know whether to route traffic.

> **In real projects:** Kubernetes and App Service restart an instance when `/health` reports the database is unreachable.

## OpenTelemetry traces and metrics
OpenTelemetry is the vendor-neutral standard for **traces** (a request's path across services), **metrics** (counters, latencies) and logs. Export to Application Insights, Jaeger, Grafana or the .NET Aspire dashboard.

> **In real projects:** Following one slow request across API → queue → worker → database to find the bottleneck.

## Interview answers
- **Why structured logging?** Each log is an event with named fields, so you can filter, aggregate and alert ("all errors for OrderId 42", "p95 payment time") instead of grepping text.
