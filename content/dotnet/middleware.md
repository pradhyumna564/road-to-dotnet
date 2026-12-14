## What middleware is
**In plain words:** **Middleware** is a small piece of code that every request passes through on its way **in**, and every response passes through on its way **out**. The middleware pieces are lined up in a chain called the **pipeline**. Each one can look at the request, do something (log it, check a token, catch errors), then either **pass it to the next one** or **answer immediately** and stop the chain.

> **Real life:** Airport security. Every passenger goes through the same checkpoints in order: ID check, bag scan, body scan, boarding-pass check at the gate. Any checkpoint can stop you (short-circuit). On the way back (arrivals), you pass through customs: the return trip goes through checkpoints too.

```text
 Request ──▶ [ Logging ] ──▶ [ Exception handler ] ──▶ [ Auth ] ──▶ [ Endpoint ]
                 │                   │                    │              │
 Response ◀── [ Logging ] ◀── [ Exception handler ] ◀── [ Auth ] ◀──────┘
            (logs the time)   (turns errors into 500)  (may return 401 and never call the next one)
```

Each middleware has the same shape: **do something before → call `next` → do something after**.

> Remember: middleware = a chain of steps every request goes through, in the order you register them; each step can pass the request on or answer immediately.

> **In real projects:** HTTPS redirection, CORS, authentication, authorization, rate limiting, response compression, request logging and global error handling are all middleware.

## Use, Run and Map
**In plain words:** There are three basic ways to add middleware:
- **`app.Use(...)`** adds a step that **can call the next** one.
- **`app.Run(...)`** adds a **final** step that **never** calls next (the end of the chain).
- **`app.Map("/path", ...)`** **branches** the pipeline, so requests starting with a path get their own mini-pipeline.

```csharp
var app = builder.Build();

// Use: before → next → after
app.Use(async (context, next) =>
{
    var started = Stopwatch.GetTimestamp();
    await next(context);                                         // run the rest of the pipeline
    var ms = Stopwatch.GetElapsedTime(started).TotalMilliseconds;
    app.Logger.LogInformation("{Method} {Path} → {Status} in {Ms:0} ms",
        context.Request.Method, context.Request.Path, context.Response.StatusCode, ms);
});

// Map: a separate branch for /health
app.Map("/health", health => health.Run(async ctx => await ctx.Response.WriteAsync("OK")));

app.MapGet("/menu/{id:int}", (int id) => new { id, items = new[] { "Dosa", "Idli" } });

// Run: terminal; only reached if nothing earlier handled the request
app.Run(async ctx =>
{
    ctx.Response.StatusCode = 404;
    await ctx.Response.WriteAsync("Nothing here");
});
```

```text
GET /menu/7   → timing logs "GET /menu/7 → 200 in 3 ms"
GET /health   → "OK"   (the /health branch)
GET /unknown  → 404 "Nothing here"
```

| Method | Calls next? | Use for |
|---|---|---|
| `Use` | Yes (usually) | Logging, headers, timing, checks |
| `Run` | Never | The end of a branch |
| `Map` / `MapWhen` | Branches | Separate pipeline for a path or condition |
| `UseWhen` | Branches, then rejoins | Extra steps only for some requests |

> **Watch out:** Don't write to the response body *after* calling `next` if the response has already started being sent. Headers can't be changed once the body begins. Use `context.Response.OnStarting(...)` to add headers safely.

> Remember: Use = step that continues; Run = final step; Map = branch by path.

## Why order matters
**In plain words:** Middleware runs **in the exact order you register it**. A step can only affect what comes **after** it. If authentication runs *after* the endpoint, the endpoint has no idea who the user is. If the exception handler is registered *last*, it can't catch errors from earlier steps.

The recommended order for an API:

```csharp
app.UseExceptionHandler();        // 1. first: wraps everything below, so it can catch any error
app.UseHsts();                    //    (production) tell browsers to always use HTTPS
app.UseHttpsRedirection();        // 2. redirect http:// → https://
app.UseStaticFiles();             // 3. serve files early and cheaply (skips auth for public files)
app.UseRouting();                 // 4. decide WHICH endpoint (added automatically if you skip it)
app.UseCors();                    // 5. CORS needs the endpoint, and must run before auth
app.UseAuthentication();          // 6. WHO is the user?
app.UseAuthorization();           // 7. ARE they allowed? (needs auth results + the chosen endpoint)
app.UseRateLimiter();             // 8. throttle per user/endpoint
app.UseOutputCache();             // 9. cache responses
app.MapControllers();             // 10. the endpoints themselves
```

| If you put... | ...in the wrong place | What breaks |
|---|---|---|
| `UseAuthorization` | before `UseAuthentication` | Every protected endpoint returns 401: the user is unknown when the check runs |
| `UseExceptionHandler` | at the end | Exceptions from earlier middleware aren't handled |
| `UseCors` | after auth | Browser preflight (`OPTIONS`) requests get 401 and the frontend breaks |
| `UseStaticFiles` | after auth | Every image and CSS file pays the authentication cost |

> Remember: errors first, then HTTPS, static files, routing, CORS, authentication, authorization, then endpoints.

> **In real projects:** "Works locally but 401 in production" and "CORS error in the browser" are very often middleware order problems.

## Writing custom middleware
**In plain words:** For anything beyond a few lines, write a **middleware class**. It gets the next step (`RequestDelegate next`) in its constructor and has an `InvokeAsync(HttpContext)` method. Then add it with `app.UseMiddleware<T>()`, or a neat extension method.

```csharp
// Adds a correlation id to every request so all logs for one request can be found together
public class CorrelationIdMiddleware(RequestDelegate next, ILogger<CorrelationIdMiddleware> logger)
{
    private const string Header = "X-Correlation-Id";

    public async Task InvokeAsync(HttpContext context)
    {
        // before: read or create the id
        var id = context.Request.Headers.TryGetValue(Header, out var value) && !string.IsNullOrWhiteSpace(value)
            ? value.ToString()
            : Guid.NewGuid().ToString("N");

        context.Response.OnStarting(() =>
        {
            context.Response.Headers[Header] = id;                // add to the response safely
            return Task.CompletedTask;
        });

        using (logger.BeginScope(new Dictionary<string, object> { ["CorrelationId"] = id }))
        {
            await next(context);                                  // the rest of the pipeline
        }
        // after: nothing else needed here
    }
}

public static class CorrelationIdExtensions
{
    public static IApplicationBuilder UseCorrelationId(this IApplicationBuilder app) =>
        app.UseMiddleware<CorrelationIdMiddleware>();
}

// Program.cs
app.UseCorrelationId();
```

> **Watch out:** Middleware classes are created **once** (effectively singletons). Don't inject **scoped** services (like `DbContext`) into the constructor. Take them as extra parameters of `InvokeAsync` instead: `public async Task InvokeAsync(HttpContext ctx, QuickBiteDb db)`.

> Remember: custom middleware = class with `RequestDelegate next` + `InvokeAsync(HttpContext)`; scoped services go in InvokeAsync's parameters.

> **In real projects:** Correlation ids, tenant resolution (which customer company is this request for?), request/response logging and custom security headers are classic custom middleware.

## Short-circuiting
**In plain words:** A middleware **short-circuits** when it writes the response itself and **doesn't call `next`**, so nothing after it runs. That's how rejecting a request early works: it's cheap and safe.

```csharp
// Maintenance mode: answer every request with 503 without touching the endpoints or database
app.Use(async (context, next) =>
{
    var maintenance = context.RequestServices.GetRequiredService<IConfiguration>().GetValue<bool>("MaintenanceMode");
    if (maintenance && !context.Request.Path.StartsWithSegments("/health"))
    {
        context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        context.Response.Headers.RetryAfter = "600";
        await context.Response.WriteAsJsonAsync(new { error = "QuickBite is being upgraded, back in 10 minutes" });
        return;                                                 // short-circuit: next is never called
    }
    await next(context);
});
```

Built-in examples: static files (a found file is returned right away), authorization (401/403), rate limiting (429), CORS preflight responses, and output caching (a cached response is returned without running the endpoint).

> Remember: not calling next = short-circuit; the request stops there and the response goes back.

## Middleware vs filters
**In plain words:** Both run code "around" your endpoints, but at different levels.
- **Middleware** sees **every request** (even ones that match no endpoint) and only knows about raw HTTP.
- **Filters** run **inside the MVC/endpoint layer**, only for the chosen controller action or endpoint, and they know about MVC details: the action's arguments, model validation results and the result object.

```text
 Request → [Middleware 1] → [Middleware 2] → Routing → Endpoint ┐
                                                                 │  ┌─ Authorization filter
                                                                 │  ├─ Resource filter
                                                                 └─▶├─ Action filter  ─▶ your action
                                                                    ├─ Exception filter
                                                                    └─ Result filter
```

| | Middleware | Filters (MVC) / endpoint filters |
|---|---|---|
| Runs for | Every request in the pipeline | Only matched controller actions / endpoints |
| Knows about | `HttpContext` only | Action arguments, `ModelState`, `IActionResult` |
| Scope | Global (or a branch) | Global, per controller, or per action |
| Good for | Logging, CORS, auth, compression, global errors | Validation, auditing an action, transforming results |

```csharp
// An endpoint filter for minimal APIs: reject requests with too many items
app.MapPost("/orders", (CreateOrderRequest req) => Results.Ok())
   .AddEndpointFilter(async (ctx, next) =>
   {
       var req = ctx.GetArgument<CreateOrderRequest>(0);       // filters can see the bound arguments
       if (req.Items.Count > 50) return Results.BadRequest("Too many items");
       return await next(ctx);
   });
```

> Remember: middleware = HTTP level, every request; filters = endpoint level, know the action and its arguments.

## Interview answers
**Middleware vs filters?**
Middleware is part of the HTTP pipeline and runs for every request in registration order, working only with `HttpContext`. It's ideal for cross-cutting HTTP concerns such as logging, CORS, authentication, compression and global exception handling. Filters run inside the MVC or endpoint layer after routing has selected an action, so they can access action arguments, model state and results, and can be applied globally, per controller or per action. Use them for validation, auditing or result shaping tied to specific endpoints.

**Why does order matter?**
Middleware executes in the order it's registered on the way in and in reverse on the way out, and each component can only affect what comes after it. So the exception handler must come first to catch everything. Authentication must come before authorization, because authorization needs the user. CORS must come before auth so preflight requests aren't rejected. Static files should come early so they skip unnecessary work. Wrong order causes symptoms like every request returning 401, unhandled exceptions or CORS failures.

**How do you write custom middleware?**
Write a class with a constructor taking `RequestDelegate next`, plus an `InvokeAsync(HttpContext context)` method that does work before and after `await next(context)`, then register it with `app.UseMiddleware<T>()`. Because middleware instances are long-lived, scoped services are injected as `InvokeAsync` parameters rather than through the constructor.
