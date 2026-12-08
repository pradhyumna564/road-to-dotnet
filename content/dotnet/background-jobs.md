## IHostedService and BackgroundService
```csharp
public class CleanupWorker(IServiceScopeFactory scopes, ILogger<CleanupWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1));
        while (await timer.WaitForNextTickAsync(ct))
        {
            using var scope = scopes.CreateScope();               // scoped services need a scope
            var db = scope.ServiceProvider.GetRequiredService<ShopDb>();
            var removed = await db.Carts.Where(c => c.UpdatedAt < DateTime.UtcNow.AddDays(-7)).ExecuteDeleteAsync(ct);
            log.LogInformation("Removed {Count} stale carts", removed);
        }
    }
}
builder.Services.AddHostedService<CleanupWorker>();
```

> **In real projects:** Cleaning expired carts every hour, or consuming a queue, inside the API process.

## Worker services
`dotnet new worker` creates a console host with no web server — for queue consumers and scheduled jobs, deployed as a container, Windows service or systemd unit.

> **In real projects:** A separate service that processes uploaded invoices or sends emails, scaled independently from the API.

## Hangfire / Quartz
- **Hangfire**: persistent background jobs with retries and a dashboard — `RecurringJob.AddOrUpdate("report", () => SendReport(), Cron.Daily)`.
- **Quartz.NET**: full scheduler with cron triggers and clustering.

> **In real projects:** Scheduled jobs with a dashboard: nightly reports, monthly billing, retries of failed jobs.

## Queues for long work
For long or important work, the API puts a message on a queue (Service Bus, RabbitMQ) and returns 202 Accepted; a worker processes it with retries. Survives restarts and scales separately.

> **In real projects:** "Generate PDF report" returns 202 Accepted immediately while a worker builds it and notifies the user.

## Interview answers
- **Run a job every night?** A BackgroundService with `PeriodicTimer` (simple, but in-memory and runs on every instance), Hangfire/Quartz recurring jobs (persistent, single execution), or an Azure Function with a timer trigger.
