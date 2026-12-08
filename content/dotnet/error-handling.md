## Global exception handling
Catch unhandled exceptions in one place instead of try/catch in every action.

```csharp
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
app.UseExceptionHandler();
```

> **In real projects:** One place logs every unexpected error with a trace id and returns a safe message.

## IExceptionHandler
```csharp
public class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> log) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        log.LogError(ex, "Unhandled error");
        var (status, title) = ex switch
        {
            NotFoundException => (404, "Not found"),
            ValidationException => (400, "Validation failed"),
            _ => (500, "Something went wrong"),
        };
        ctx.Response.StatusCode = status;
        await ctx.Response.WriteAsJsonAsync(new ProblemDetails { Status = status, Title = title }, ct);
        return true;
    }
}
```

> **In real projects:** Mapping `NotFoundException` to 404 and `ValidationException` to 400 consistently across the API.

## ProblemDetails
The standard JSON error format (RFC 9457): `type`, `title`, `status`, `detail`, `instance`, plus extensions like `traceId`. Never return stack traces to clients in production.

> **In real projects:** Front ends parse one standard error shape (`type`, `title`, `status`, `errors`) for every endpoint.

## Result pattern
Return success/failure as a value instead of throwing for expected failures.

```csharp
public record Result<T>(T? Value, string? Error) { public bool IsSuccess => Error is null; }
```

> **In real projects:** Expected failures like "insufficient balance" are returned as results, not thrown, keeping exceptions for real surprises.

## Interview answers
- **Handle exceptions globally?** `UseExceptionHandler` with an `IExceptionHandler` (or custom middleware) that logs the error and returns a ProblemDetails response with the right status code.
