## Calling other services
**In plain words:** Real apps constantly call **other HTTP services**: QuickBite.Api calls a payment gateway, an SMS provider, a maps API for distances, and its own internal services. In .NET you do this with **`HttpClient`**. But networks are unreliable (slow responses, timeouts, brief outages), so calls need to be made **correctly** (no socket leaks) and **resiliently** (retries, timeouts, circuit breakers).

> **Real life:** Phoning a supplier. Keep a phone line open instead of buying a new phone for every call (connection reuse). If the line is busy, wait a moment and try again (retry). Don't stay on hold forever (timeout). If they haven't answered all morning, stop calling for a while and use the backup supplier (circuit breaker + fallback).

> Remember: reuse connections, and assume every remote call can be slow or fail.

## The socket exhaustion problem
**In plain words:** Creating `new HttpClient()` for every request looks harmless, but each one opens **new TCP connections**. When it's disposed, the operating system keeps each closed socket in a **`TIME_WAIT`** state for up to a few minutes. Under load you run out of sockets, and calls start failing with *"Only one usage of each socket address is normally permitted"*.

```csharp
// ❌ A new client (and new connections) on every request
app.MapGet("/eta/{orderId:int}", async (int orderId) =>
{
    using var http = new HttpClient();                       // opens new sockets every time
    return await http.GetStringAsync($"https://maps.example.com/eta?order={orderId}");
});
```

The opposite mistake, **one static `HttpClient` forever**, reuses connections but **never notices DNS changes**. If the maps service moves to a new IP address (a failover or a new deployment), your app keeps talking to the old one.

| Approach | Sockets | DNS changes | Verdict |
|---|---|---|---|
| `new HttpClient()` per request | Exhausted under load | Seen | ❌ |
| One static `HttpClient` forever | Reused | **Missed** | ⚠ (OK only with `PooledConnectionLifetime` set) |
| `IHttpClientFactory` | Reused (pooled handlers) | Handlers recycled every 2 min by default | ✅ |

> Remember: don't new-up HttpClient per call; don't keep one forever without a connection lifetime; use IHttpClientFactory.

## IHttpClientFactory
**In plain words:** **`IHttpClientFactory`** creates `HttpClient` objects for you while **pooling and recycling** the expensive part underneath (the **message handler** with its connections). Clients are cheap to create; connections are reused; handlers are refreshed periodically so DNS changes are picked up. It also gives one central place to configure base URLs, headers, logging and resilience.

```csharp
// Named client: configuration in one place
builder.Services.AddHttpClient("maps", c =>
{
    c.BaseAddress = new Uri("https://maps.example.com/");
    c.DefaultRequestHeaders.Add("X-Api-Key", builder.Configuration["Maps:ApiKey"]);
    c.Timeout = TimeSpan.FromSeconds(10);
});

app.MapGet("/eta/{orderId:int}", async (int orderId, IHttpClientFactory factory) =>
{
    var http = factory.CreateClient("maps");                 // cheap; reuses pooled connections
    return await http.GetFromJsonAsync<EtaDto>($"eta?order={orderId}");
});
```

```text
 factory.CreateClient("maps")  ─▶  new HttpClient (cheap wrapper)
                                         │ uses
                                         ▼
                         pooled HttpMessageHandler (connections)   ← recycled every 2 min (HandlerLifetime)
```

> Remember: IHttpClientFactory = cheap clients over pooled, periodically recycled handlers, configured centrally.

## Typed clients
**In plain words:** A **typed client** is your own class that wraps an `HttpClient` for **one external API**, with nicely named methods (`GetEtaAsync`, `ChargeAsync`). The rest of your code calls those methods and never sees URLs or JSON. It's the cleanest way to use `IHttpClientFactory`.

```csharp
public record EtaDto(int Minutes, double DistanceKm);

public class MapsClient(HttpClient http)                      // HttpClient injected and configured by the factory
{
    public async Task<EtaDto> GetEtaAsync(int orderId, CancellationToken ct = default)
    {
        var response = await http.GetAsync($"eta?order={orderId}", ct);
        response.EnsureSuccessStatusCode();                    // throws on 4xx/5xx
        return (await response.Content.ReadFromJsonAsync<EtaDto>(ct))!;
    }
}

builder.Services.AddHttpClient<MapsClient>(c => c.BaseAddress = new Uri("https://maps.example.com/"));

// Anywhere else: just inject MapsClient
public class TrackingService(MapsClient maps)
{
    public async Task<string> StatusAsync(int orderId) => $"Arriving in {(await maps.GetEtaAsync(orderId)).Minutes} min";
}
```

**DelegatingHandlers** add behaviour to every call of a client, like middleware for outgoing requests:

```csharp
public class CorrelationHandler(IHttpContextAccessor ctx) : DelegatingHandler
{
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage req, CancellationToken ct)
    {
        if (ctx.HttpContext?.Request.Headers["X-Correlation-Id"] is { Count: > 0 } id)
            req.Headers.Add("X-Correlation-Id", id.ToString());   // pass the id along to the next service
        return base.SendAsync(req, ct);
    }
}
builder.Services.AddHttpContextAccessor();
builder.Services.AddTransient<CorrelationHandler>();
builder.Services.AddHttpClient<MapsClient>(c => c.BaseAddress = new Uri("https://maps.example.com/"))
    .AddHttpMessageHandler<CorrelationHandler>();
```

> **Watch out:** Typed clients are registered as **transient**. Don't inject a typed client into a **singleton**: it would hold one handler forever and miss DNS changes. Inject it into scoped/transient services, or inject `IHttpClientFactory` into singletons.

> Remember: one typed client per external API; DelegatingHandlers for cross-cutting headers, auth and logging.

## Resilience: retries, timeouts and circuit breakers
**In plain words:** Remote calls fail in many small ways: a timeout, a 503 during a deployment, a dropped connection. **Resilience strategies** handle these automatically. In .NET, use **`Microsoft.Extensions.Http.Resilience`** (built on the **Polly** library).

| Strategy | What it does | QuickBite example |
|---|---|---|
| **Retry** (with exponential backoff + jitter) | Try again after a short, growing, randomised wait | Maps API returned 503 once → retry after 200 ms, 400 ms, 800 ms |
| **Timeout** | Give up after N seconds | Don't let an SMS call hold a request for 100 s |
| **Circuit breaker** | After many failures, **stop calling** for a while and fail fast | Payment gateway down → fail instantly for 30 s instead of every request waiting |
| **Fallback** | Return a default when the call fails | ETA unavailable → show "ETA updating..." |
| **Hedging** | Send a second request if the first is slow | Read from a second replica when the first is slow |
| **Rate limiter / bulkhead** | Cap concurrent calls | At most 20 calls in flight to a fragile partner API |

```csharp
// dotnet add package Microsoft.Extensions.Http.Resilience
// One line: retry + circuit breaker + timeouts with sensible defaults
builder.Services.AddHttpClient<MapsClient>(c => c.BaseAddress = new Uri("https://maps.example.com/"))
    .AddStandardResilienceHandler();

// Or customise the defaults
builder.Services.AddHttpClient<PaymentClient>(c => c.BaseAddress = new Uri("https://pay.example.com/"))
    .AddStandardResilienceHandler(o =>
    {
        o.Retry.MaxRetryAttempts = 2;
        o.Retry.BackoffType = DelayBackoffType.Exponential;           // 2s, 4s... with jitter
        o.AttemptTimeout.Timeout = TimeSpan.FromSeconds(5);           // each try
        o.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(15);     // all tries together
        o.CircuitBreaker.FailureRatio = 0.5;                          // open if 50% fail...
        o.CircuitBreaker.MinimumThroughput = 10;                      // ...out of at least 10 calls
        o.CircuitBreaker.BreakDuration = TimeSpan.FromSeconds(30);    // then fail fast for 30 s
    });
```

```text
 Circuit breaker states
   CLOSED  ── too many failures ──▶  OPEN  (calls fail immediately, no waiting)
     ▲                                  │ after 30 s
     └──── test call succeeds ──── HALF-OPEN (let one call through to test)
                                        │ test call fails → back to OPEN
```

What the standard handler stacks, from outside in: rate limiter → total timeout → retry → circuit breaker → per-attempt timeout.

> **Watch out:** **Only retry safe operations.** Retrying `GET` is fine; retrying `POST /payments` can **charge the customer twice** unless the API supports an **idempotency key** that you send with each attempt. Also never retry 400/401/404: they'll fail the same way every time.

> **Watch out:** Retries multiply load. If 3 layers each retry 3 times, one user action can become 27 calls to a struggling service. Retry at one layer, with backoff and jitter, plus a circuit breaker.

> Remember: timeouts always; retries with backoff + jitter only for transient errors on idempotent calls; circuit breakers to fail fast when a dependency is down.

> **In real projects:** `AddStandardResilienceHandler()` on every outgoing client is now the normal baseline; .NET Aspire service templates add it by default.

## Interview answers
**Why not `new HttpClient()` per request?**
Each `HttpClient` creates its own handler and TCP connections, and disposing it leaves sockets in `TIME_WAIT` for minutes. Under load that leads to socket exhaustion and failed requests, and it also wastes time on new TCP/TLS handshakes. On the other hand, a single static client kept forever ignores DNS changes. `IHttpClientFactory` solves both: it pools and reuses handlers and connections, and recycles them periodically so DNS updates are picked up. Through named or typed clients it centralises configuration, handlers and resilience policies. An alternative is a long-lived client with `SocketsHttpHandler.PooledConnectionLifetime` set.

**How do you make HTTP calls resilient?**
Use `Microsoft.Extensions.Http.Resilience` (Polly) on the typed client, typically `AddStandardResilienceHandler`. It sets per-attempt and total timeouts, retries transient failures (5xx, 408, 429, network errors) with exponential backoff and jitter, and adds a circuit breaker to fail fast when a dependency is unhealthy, optionally with a fallback. Retries are limited to idempotent operations or requests carrying idempotency keys.

**What is a circuit breaker?**
A circuit breaker watches the failures of calls to a dependency. When failures pass a threshold it "opens" and immediately rejects calls for a break period, which protects the struggling service and stops your threads waiting on timeouts. After the break it goes "half-open" and lets a trial call through: if that succeeds it closes, and if not it opens again.
