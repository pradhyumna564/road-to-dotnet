## What background jobs are
**In plain words:** Some work shouldn't happen **while the user waits** for an HTTP response: sending emails, generating invoices as PDFs, resizing photos, nightly reports, cleaning up abandoned carts. A **background job** does that work **separately**, after the request has returned, or on a schedule.

> **Real life:** At a restaurant, the waiter takes your order and immediately says "Got it!" (fast response). The cooking, packing and billing happen in the back (background work). Cleaning the kitchen happens every night at closing time (a scheduled job).

```text
 ❌ All in the request (user waits 8 s)          ✅ Respond fast, work in the background (user waits 120 ms)
 POST /orders                                    POST /orders
   save order          100 ms                      save order + add "send receipt" job to a queue   120 ms
   generate PDF invoice 3 s                        → 202/201 returned to the user
   send email          2 s                       Background worker (separately):
   notify restaurant   3 s                         generate PDF, send email, notify restaurant
```

| Kind | Example | Tool |
|---|---|---|
| Fire-and-forget after a request | Send the receipt email | Queue + `BackgroundService`, Hangfire |
| Scheduled / recurring | Nightly settlement report at 2 a.m. | `BackgroundService` + timer, Quartz.NET, Hangfire |
| Continuous processing | Consume order events from a queue | Worker service + message broker |
| Long-running operations | Export 1 million orders to CSV | Queue + worker + "job status" endpoint |

> Remember: keep requests fast; move slow, retryable or scheduled work to background jobs.

## IHostedService and BackgroundService
**In plain words:** The .NET **host** can run **long-running services** alongside your web app. Implement **`IHostedService`** (with `StartAsync`/`StopAsync`), or more simply inherit **`BackgroundService`** and put a loop in **`ExecuteAsync`**. It starts with the app, and its `stoppingToken` fires when the app shuts down.

```csharp
// Every 5 minutes, cancel orders that were never paid
public class AbandonedOrderCleaner(IServiceScopeFactory scopes, ILogger<AbandonedOrderCleaner> log, TimeProvider clock)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(5));
        do
        {
            try
            {
                using var scope = scopes.CreateScope();                        // BackgroundService is a SINGLETON:
                var db = scope.ServiceProvider.GetRequiredService<QuickBiteDb>();   // get a scoped DbContext per run
                var cutoff = clock.GetUtcNow().AddMinutes(-30);
                var cancelled = await db.Orders
                    .Where(o => o.Status == "AwaitingPayment" && o.PlacedAt < cutoff)
                    .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, "Cancelled"), stoppingToken);
                log.LogInformation("Cancelled {Count} unpaid orders", cancelled);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                log.LogError(ex, "Cleanup run failed");                       // never let one failure kill the loop
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }
}

builder.Services.AddHostedService<AbandonedOrderCleaner>();
```

> **Watch out:** An **unhandled exception** in `ExecuteAsync` stops the service, and since .NET 6 it **stops the whole app** by default. Wrap each iteration in try/catch, and always pass `stoppingToken` so shutdown is quick.

> **Watch out:** In-process jobs run in **every instance**. With 3 instances, the cleaner above runs 3 times every 5 minutes. Make the work safe to repeat (idempotent), use a distributed lock, or use a scheduler that coordinates (Hangfire/Quartz with a database).

> Remember: BackgroundService = a long-running loop in the host; create a scope per run for DbContext; catch errors; honour the stopping token.

## Queues: hand work from requests to workers
**In plain words:** The common pattern: the **request puts a message on a queue** and returns immediately; a **background worker takes messages off** and does the work. Inside one app you can use an in-memory **`Channel<T>`**. For durable work that must survive restarts, or must be shared between apps, use a real **message broker** (Azure Service Bus, RabbitMQ, Amazon SQS).

```csharp
// In-process queue with Channel<T>
public record SendReceipt(int OrderId, string Email);

builder.Services.AddSingleton(Channel.CreateBounded<SendReceipt>(new BoundedChannelOptions(1000)
{
    FullMode = BoundedChannelFullMode.Wait                    // back-pressure if the worker falls behind
}));
builder.Services.AddHostedService<ReceiptWorker>();

// Producer: the endpoint
app.MapPost("/orders", async (CreateOrderRequest req, Channel<SendReceipt> queue, OrderService orders) =>
{
    var order = await orders.PlaceAsync(req);
    await queue.Writer.WriteAsync(new SendReceipt(order.Id, req.Email));    // instant
    return Results.Created($"/orders/{order.Id}", order);
});

// Consumer: the worker
public class ReceiptWorker(Channel<SendReceipt> queue, IServiceScopeFactory scopes, ILogger<ReceiptWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        await foreach (var job in queue.Reader.ReadAllAsync(ct))
        {
            try
            {
                using var scope = scopes.CreateScope();
                await scope.ServiceProvider.GetRequiredService<IEmailSender>().SendReceiptAsync(job.OrderId, job.Email, ct);
            }
            catch (Exception ex) { log.LogError(ex, "Receipt for order {OrderId} failed", job.OrderId); }
        }
    }
}
```

| | `Channel<T>` (in memory) | Message broker (Service Bus, RabbitMQ) |
|---|---|---|
| Survives app crash/restart | ❌ messages lost | ✅ durable |
| Shared across instances/services | ❌ | ✅ |
| Retries, dead-letter queue | You build it | Built in |
| Setup | None | Infrastructure to run or pay for |
| Good for | Non-critical, best-effort work | Orders, payments, anything that must not be lost |

For long operations, return **202 Accepted** with a link to check progress:

```text
 POST /exports            → 202 Accepted   Location: /exports/8f2a
 GET  /exports/8f2a       → 200 { "status": "Running", "progress": 40 }
 GET  /exports/8f2a       → 200 { "status": "Done", "downloadUrl": "https://..." }
```

> **Watch out:** Saving an order **and** publishing a message are two separate operations: if the app crashes between them, the message is lost. The **outbox pattern** saves the message in the same database transaction as the order, then a worker publishes it (see the System Design messaging lesson).

> Remember: request enqueues, worker processes; Channel<T> for in-process best-effort, a broker for durable work; 202 + status endpoint for long jobs.

## Worker services
**In plain words:** A **worker service** is a .NET app with **no web server**: just the host and your `BackgroundService` classes. It's used for things like queue consumers and schedulers that should be **deployed and scaled separately** from the API.

```csharp
// dotnet new worker -n QuickBite.Notifications
var builder = Host.CreateApplicationBuilder(args);       // same config, logging and DI as a web app
builder.Services.AddHostedService<OrderEventsConsumer>();
builder.Services.AddSingleton(new ServiceBusClient(builder.Configuration.GetConnectionString("ServiceBus")));
builder.Build().Run();

public class OrderEventsConsumer(ServiceBusClient bus, ILogger<OrderEventsConsumer> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var processor = bus.CreateProcessor("order-placed");
        processor.ProcessMessageAsync += async args =>
        {
            log.LogInformation("Notify restaurant about {Body}", args.Message.Body.ToString());
            await args.CompleteMessageAsync(args.Message, ct);     // done → remove from the queue
        };
        processor.ProcessErrorAsync += args => { log.LogError(args.Exception, "Bus error"); return Task.CompletedTask; };
        await processor.StartProcessingAsync(ct);
        await Task.Delay(Timeout.Infinite, ct);                     // keep running until shutdown
    }
}
```

| Run background work... | When |
|---|---|
| Inside the API (`AddHostedService`) | Small, light jobs; simple deployments |
| In a separate worker service | Heavy or continuous work; scale independently; API restarts shouldn't interrupt it |
| Serverless (Azure Functions timer/queue triggers) | Bursty or occasional work; pay per run |

> Remember: worker service = host without a web server, for consumers and schedulers deployed on their own.

## Scheduled jobs: Hangfire and Quartz.NET
**In plain words:** For "run every night at 2 a.m." with **persistence, retries, and running only once across many instances**, use a scheduling library that stores its jobs in a database.
- **Hangfire**: simple API, a built-in **dashboard**, retries, fire-and-forget, delayed and recurring jobs.
- **Quartz.NET**: a powerful scheduler with **cron expressions** and clustering.

```csharp
// Hangfire
builder.Services.AddHangfire(c => c.UseSqlServerStorage(builder.Configuration.GetConnectionString("Db")));
builder.Services.AddHangfireServer();
var app = builder.Build();
app.UseHangfireDashboard("/jobs");                                   // protect this in production!

// Recurring: every night at 02:00 India time
RecurringJob.AddOrUpdate<SettlementService>("nightly-settlement",
    s => s.SettleYesterdayAsync(), "0 2 * * *",
    new RecurringJobOptions { TimeZone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Kolkata") });

// Fire-and-forget and delayed
BackgroundJob.Enqueue<IEmailSender>(e => e.SendReceiptAsync(1042, "priya@example.com", CancellationToken.None));
BackgroundJob.Schedule<FeedbackService>(f => f.AskForRatingAsync(1042), TimeSpan.FromHours(1));
```

```text
 Cron:  ┌ minute (0-59)
        │ ┌ hour (0-23)
        │ │ ┌ day of month
        │ │ │ ┌ month
        │ │ │ │ ┌ day of week (0 = Sunday)
        0 2 * * *        every day at 02:00
        */15 * * * *     every 15 minutes
        0 9 * * 1        Mondays at 09:00
```

| | `BackgroundService` + timer | Hangfire | Quartz.NET |
|---|---|---|---|
| Persistence (survives restarts) | ❌ | ✅ | ✅ (with a job store) |
| Runs once across many instances | ❌ (you coordinate) | ✅ | ✅ (clustering) |
| Automatic retries | You build them | ✅ | Configurable |
| Dashboard | ❌ | ✅ | Third-party |
| Best for | Simple in-process loops | Most business jobs | Complex schedules |

> Remember: simple loops → BackgroundService; persistent, retried, single-run-per-cluster schedules → Hangfire or Quartz.

## Interview answers
**How do you run a job every night in ASP.NET Core?**
For a simple case, a `BackgroundService` with a `PeriodicTimer`, or one that calculates the delay until 02:00, registered with `AddHostedService`. It creates a DI scope for each run to get scoped services like `DbContext`, catches exceptions so the loop survives, and honours the stopping token. With multiple instances that would run on every instance, and nothing persists if the app is down at 2 a.m. So in production I'd usually use Hangfire or Quartz.NET with a database-backed store and a cron expression with a time zone: it runs once across the cluster, retries failures, and has monitoring. Alternatives are an Azure Functions timer trigger or a Kubernetes CronJob. Either way the job should be idempotent.

**IHostedService vs BackgroundService?**
`IHostedService` is the basic interface with `StartAsync` and `StopAsync`, called by the host at startup and shutdown. `BackgroundService` is an abstract base class that implements it and gives you one `ExecuteAsync(CancellationToken)` method for a long-running loop, handling start and stop for you. Use `BackgroundService` for most background loops.

**How do you avoid making the user wait for slow work?**
Save what's essential, put a message describing the remaining work on a queue (a `Channel<T>` in-process for best-effort work, or a durable broker with the outbox pattern for important work), and return immediately. Return 202 Accepted with a status URL for long operations. Background workers then process the queue with retries and a dead-letter queue.
