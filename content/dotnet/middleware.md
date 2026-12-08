## Use, Run, Map
```csharp
app.Use(async (ctx, next) =>          // does something, then calls the next middleware
{
    var sw = Stopwatch.StartNew();
    await next(ctx);
    Console.WriteLine($"{ctx.Request.Path} took {sw.ElapsedMilliseconds} ms");
});
app.Map("/health", b => b.Run(async ctx => await ctx.Response.WriteAsync("OK")));  // branch
app.Run(async ctx => await ctx.Response.WriteAsync("end"));  // terminal: no next
```

> **In real projects:** Adding a request-timing header or mapping `/health` to a lightweight endpoint.

## Order of built-in middleware
```csharp
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.MapControllers();
```

> **In real projects:** Putting UseAuthorization before UseRouting (or after endpoints) silently breaks security.

## Writing custom middleware
```csharp
public class CorrelationIdMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext ctx)
    {
        var id = ctx.Request.Headers["X-Correlation-Id"].FirstOrDefault() ?? Guid.NewGuid().ToString();
        ctx.Response.Headers["X-Correlation-Id"] = id;
        await next(ctx);
    }
}
app.UseMiddleware<CorrelationIdMiddleware>();
```

> **In real projects:** Adding a correlation id to every request and log line.

## Short-circuiting
A middleware that doesn't call `next` ends the pipeline — e.g. returning 401 or serving a cached response.

> **In real projects:** Returning 503 during maintenance, or 429 when a client exceeds its rate limit, before hitting controllers.

## Interview answers
- **Middleware vs filters?** Middleware runs for every request and knows nothing about MVC. Filters run inside the MVC pipeline around actions and can see action arguments, model state and results.
- **Why does order matter?** Each middleware wraps the ones after it. Authentication must come before authorization; exception handling first so it catches everything; CORS before auth for preflight requests.
