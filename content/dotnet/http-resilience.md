## IHttpClientFactory
```csharp
builder.Services.AddHttpClient("github", c => c.BaseAddress = new Uri("https://api.github.com/"));
```
The factory pools and recycles handlers, avoiding socket exhaustion and stale DNS.

> **In real projects:** Every call to a payment or shipping API goes through managed HttpClients with pooled connections.

## Typed clients
```csharp
public class WeatherClient(HttpClient http)
{
    public Task<Forecast?> GetAsync(string city) => http.GetFromJsonAsync<Forecast>($"forecast?city={city}");
}
builder.Services.AddHttpClient<WeatherClient>(c => c.BaseAddress = new Uri("https://weather.example.com/"));
```

> **In real projects:** A `ShippingClient` class wraps the partner API so the rest of the code never builds URLs by hand.

## Retries, timeouts, circuit breakers (Polly)
```csharp
builder.Services.AddHttpClient<WeatherClient>().AddStandardResilienceHandler();  // retry + timeout + circuit breaker
```
- **Retry** with exponential backoff and jitter for transient failures (5xx, timeouts).
- **Timeout** so one slow call can't hang everything.
- **Circuit breaker**: after repeated failures, stop calling for a while and fail fast.

> **In real projects:** A flaky SMS provider fails for 30 seconds; retries and a breaker keep your checkout working.

## Socket exhaustion problem
`new HttpClient()` per request leaves sockets in TIME_WAIT after disposal; under load you run out of ports. A single static HttpClient fixes that but ignores DNS changes — `IHttpClientFactory` solves both.

> **In real projects:** `new HttpClient()` per request ran out of sockets under load — a famous production outage cause.

## Interview answers
- **Why not new HttpClient() per request?** Each instance opens its own connections, and disposed sockets linger, exhausting ports under load. Use IHttpClientFactory (or a long-lived client with `PooledConnectionLifetime`).
