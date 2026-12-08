## Triggers and bindings
A **trigger** starts the function (HTTP, timer, queue, Service Bus, Blob, Cosmos DB change feed). **Bindings** connect input/output data without client code.

```csharp
public class Nightly(ILogger<Nightly> log)
{
    [Function("CleanupCarts")]
    public void Run([TimerTrigger("0 0 2 * * *")] TimerInfo t) => log.LogInformation("Runs at 02:00 every day");

    [Function("OnOrder")]
    public void OnOrder([ServiceBusTrigger("orders", Connection = "Sb")] string message) => log.LogInformation(message);
}
```

> **In real projects:** Resize an image when it lands in Blob Storage, or process a Service Bus message, with almost no plumbing.

## Isolated worker model
.NET Functions run in a separate worker process (the isolated model) — your own .NET version, normal DI and middleware. The old in-process model is retired.

> **In real projects:** Functions run on the latest .NET with normal DI and middleware.

## Durable Functions
Stateful workflows in code: function chaining, fan-out/fan-in, human approval with timeouts, long-running orchestrations that survive restarts.

> **In real projects:** Multi-step workflows such as order approval with human sign-off and timeouts.

## Consumption vs premium plans
- **Consumption / Flex Consumption**: pay per execution, scale to zero, cold starts.
- **Premium**: pre-warmed instances, VNet integration, longer runs.
- **Dedicated**: runs on an App Service plan.

> **In real projects:** Pay-per-run for spiky workloads; Premium avoids cold starts for user-facing APIs.

## Interview answers
- **Functions vs App Service?** Functions for event-driven, short, bursty work (queue processing, timers, webhooks) with pay-per-use. App Service for always-on web apps/APIs with steady traffic and full control over the hosting process.
