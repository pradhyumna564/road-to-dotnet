## Global exception handling
Catch unhandled exceptions in one place instead of try/catch in every action.

```csharp
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
app.UseExceptionHandler();
```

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

## ProblemDetails
The standard JSON error format (RFC 9457): `type`, `title`, `status`, `detail`, `instance`, plus extensions like `traceId`. Never return stack traces to clients in production.

## Result pattern
Return success/failure as a value instead of throwing for expected failures.

```csharp
public record Result<T>(T? Value, string? Error) { public bool IsSuccess => Error is null; }
```

## Interview answers
- **Handle exceptions globally?** `UseExceptionHandler` with an `IExceptionHandler` (or custom middleware) that logs the error and returns a ProblemDetails response with the right status code.
