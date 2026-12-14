## Why error handling needs a plan
**In plain words:** Things will go wrong: invalid input, a missing order, the database timing out, a bug. A good API handles all of them **the same way**. It returns the **right status code**, a **consistent JSON shape** the client can rely on, **no internal details** (stack traces, SQL), and it **logs** what happened so developers can fix it.

> **Real life:** When something goes wrong at a bank counter, the clerk doesn't show you the internal system error screen. You get a polite slip with a reference number ("Request 8F2A failed: insufficient balance"), while the full details go into the bank's internal log, filed under that reference number.

```text
 Bad (leaks internals, inconsistent)          Good (safe, consistent, traceable)
 ───────────────────────────────────          ──────────────────────────────────
 500                                          409 Conflict
 System.InvalidOperationException:            {
   Sequence contains no elements                "type": ".../order-already-cancelled",
   at QuickBite.OrderService.Cancel(...)        "title": "Order already cancelled",
   at ... SqlConnection ... Server=prod-db       "status": 409,
                                                 "traceId": "00-8f2a..."
                                               }
```

There are two kinds of failure, handled differently:

| Kind | Examples | How to handle |
|---|---|---|
| **Expected** (business outcomes) | Not found, validation failed, out of stock, already cancelled | Return a 4xx result on purpose (Result pattern or specific exceptions) |
| **Unexpected** (bugs, outages) | NullReferenceException, database down | Let them bubble up to **one global handler** → log + generic 500 |

> Remember: one consistent error format, correct status codes, no internals to clients, full details in logs.

## Global exception handling
**In plain words:** Don't put `try/catch` in every endpoint. Add **one global handler** at the very start of the pipeline. Any exception that escapes your code ends up there, gets logged, and is turned into a safe, consistent response.

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();             // standard error format for all error responses
var app = builder.Build();

app.UseExceptionHandler();                         // FIRST in the pipeline: catches exceptions from everything below
app.UseStatusCodePages();                          // gives empty 404/405 responses a ProblemDetails body too

app.MapGet("/orders/{id:int}", (int id) =>
{
    throw new InvalidOperationException("DB timeout");   // simulated bug
});
```

```json
// Response for the unhandled exception (Production)
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.6.1",
  "title": "An error occurred while processing your request.",
  "status": 500,
  "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
}
```

The `traceId` lets support staff find the exact log entry. In Development, `app.UseDeveloperExceptionPage()` (enabled by default) shows the full details instead, for you only.

> **Watch out:** Catching exceptions in every action and returning `BadRequest(ex.Message)` leaks internal messages and turns bugs into "400 bad request", which hides them from monitoring. Let unexpected exceptions reach the global handler.

> Remember: UseExceptionHandler first + AddProblemDetails = every crash becomes a logged, safe 500 with a traceId.

## IExceptionHandler: map your own exceptions
**In plain words:** **`IExceptionHandler`** (.NET 8+) lets you plug **your own logic** into the global handler: for example "a `NotFoundException` should be a 404, an `OutOfStockException` should be a 409". You can register several; they're tried in order, and anything none of them handles becomes a 500.

```csharp
// Domain exceptions with meaning
public abstract class DomainException(string message) : Exception(message);
public class NotFoundException(string what, object id) : DomainException($"{what} {id} was not found.");
public class ConflictException(string message) : DomainException(message);

public sealed class DomainExceptionHandler(IProblemDetailsService problems, ILogger<DomainExceptionHandler> log)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, title) = ex switch
        {
            NotFoundException  => (StatusCodes.Status404NotFound, "Not found"),
            ConflictException  => (StatusCodes.Status409Conflict, "Conflict"),
            ValidationException => (StatusCodes.Status400BadRequest, "Invalid request"),
            _ => (0, "")
        };
        if (status == 0) return false;                       // not ours → next handler / default 500

        log.LogInformation("Handled {Exception}: {Message}", ex.GetType().Name, ex.Message);
        ctx.Response.StatusCode = status;
        return await problems.TryWriteAsync(new()
        {
            HttpContext = ctx,
            ProblemDetails = { Status = status, Title = title, Detail = ex.Message },
            Exception = ex
        });
    }
}

// Program.cs
builder.Services.AddExceptionHandler<DomainExceptionHandler>();
builder.Services.AddProblemDetails();
app.UseExceptionHandler();
```

```text
 throw new NotFoundException("Order", 1042)   →  404 { "title": "Not found", "detail": "Order 1042 was not found." }
 throw new ConflictException("Already paid")  →  409 { "title": "Conflict", "detail": "Already paid" }
 NullReferenceException (a bug)               →  500 { "title": "An error occurred..." }   + error logged
```

> Remember: IExceptionHandler = your mapping from exception types to status codes, plugged into the one global handler.

> **In real projects:** Teams keep a small set of domain exception types (NotFound, Conflict, Forbidden, Validation) and one handler that maps them, so every endpoint behaves the same way.

## ProblemDetails: the standard error format
**In plain words:** **ProblemDetails** is an internet standard (**RFC 9457**) for error responses. Instead of each API inventing its own error JSON, everyone uses the same fields, so clients (mobile apps, other services) can handle errors in one generic way. Its content type is `application/problem+json`.

| Field | Meaning | Example |
|---|---|---|
| `type` | A URL identifying the kind of error | `https://quickbite.dev/errors/out-of-stock` |
| `title` | Short, human-readable summary (same for every occurrence) | `"Item out of stock"` |
| `status` | The HTTP status code | `409` |
| `detail` | Explanation of **this** occurrence | `"Only 2 'Biryani' left, 5 requested."` |
| `instance` | Which request/resource | `"/api/orders"` |
| extensions | Any extra fields you add | `"traceId"`, `"errors"`, `"available": 2` |

```csharp
// Returning one yourself
return Results.Problem(
    title: "Item out of stock",
    detail: $"Only {available} '{dish}' left, {requested} requested.",
    statusCode: StatusCodes.Status409Conflict,
    type: "https://quickbite.dev/errors/out-of-stock",
    extensions: new Dictionary<string, object?> { ["available"] = available });

// Add the same extra fields to EVERY problem response
builder.Services.AddProblemDetails(o => o.CustomizeProblemDetails = ctx =>
{
    ctx.ProblemDetails.Extensions["traceId"] = Activity.Current?.Id ?? ctx.HttpContext.TraceIdentifier;
    ctx.ProblemDetails.Instance = $"{ctx.HttpContext.Request.Method} {ctx.HttpContext.Request.Path}";
});
```

Validation errors use **`ValidationProblemDetails`**, the same shape plus an `errors` object listing each field's messages.

> Remember: ProblemDetails = standard error JSON (type, title, status, detail, instance + extras like traceId).

## The Result pattern: expected failures without exceptions
**In plain words:** Exceptions are for **unexpected** situations. "Restaurant is closed" or "coupon expired" are **normal business outcomes**, not crashes. The **Result pattern** makes a method return either **success with a value** or **failure with an error**, so the caller *must* handle both, and no exception is thrown for ordinary cases.

```csharp
public record Error(string Code, string Message, int Status);

public sealed class Result<T>
{
    public T? Value { get; }
    public Error? Error { get; }
    public bool IsSuccess => Error is null;
    private Result(T? value, Error? error) => (Value, Error) = (value, error);
    public static Result<T> Ok(T value) => new(value, null);
    public static Result<T> Fail(Error error) => new(default, error);
}

public static class Errors
{
    public static Error RestaurantClosed(int id) => new("restaurant.closed", $"Restaurant {id} is closed right now.", 409);
    public static Error CouponExpired(string code) => new("coupon.expired", $"Coupon {code} has expired.", 422);
}

public class OrderService(QuickBiteDb db)
{
    public async Task<Result<OrderDto>> PlaceAsync(CreateOrderRequest req)
    {
        var restaurant = await db.Restaurants.FindAsync(req.RestaurantId);
        if (restaurant is null) return Result<OrderDto>.Fail(new("restaurant.not_found", "No such restaurant", 404));
        if (!restaurant.IsOpenNow()) return Result<OrderDto>.Fail(Errors.RestaurantClosed(restaurant.Id));
        // ... create the order ...
        return Result<OrderDto>.Ok(new OrderDto(1042, "Placed", 640m, []));
    }
}

// Endpoint: turn the Result into HTTP
app.MapPost("/api/orders", async (CreateOrderRequest req, OrderService svc) =>
{
    var result = await svc.PlaceAsync(req);
    return result.IsSuccess
        ? Results.Created($"/api/orders/{result.Value!.Id}", result.Value)
        : Results.Problem(title: result.Error!.Code, detail: result.Error.Message, statusCode: result.Error.Status);
});
```

| | Exceptions for business errors | Result pattern |
|---|---|---|
| Visible in the method signature | No (hidden) | Yes (`Result<T>`) |
| Caller forced to handle failure | No | Yes |
| Performance | Throwing is slow | Cheap |
| Code style | Less code | More explicit code |
| Best for | Truly unexpected problems | Expected outcomes (validation, not found, rules) |

> Remember: exceptions for the unexpected; Result<T> for expected business failures; one place converts either into ProblemDetails.

> **In real projects:** Many teams combine both: Result for business outcomes inside services, plus a global exception handler as the safety net for bugs. Libraries like ErrorOr and FluentResults provide ready-made Result types.

## What to log, what to show
| Information | Client sees | Logs contain |
|---|---|---|
| Status + short title | ✅ | ✅ |
| Business message ("Only 2 left") | ✅ | ✅ |
| traceId | ✅ | ✅ |
| Exception type, stack trace | ❌ | ✅ |
| SQL, connection strings, file paths | ❌ | ⚠ only if safe (never secrets) |
| Request body with personal data | ❌ | ❌ (or masked) |

> **Watch out:** Log each exception **once**, at the global handler. Logging and re-throwing in every layer makes one error appear five times in your logs.

## Interview answers
**How do you handle exceptions globally?**
I register `app.UseExceptionHandler()` as the first middleware with `builder.Services.AddProblemDetails()`, so any unhandled exception is caught in one place, logged, and returned as a consistent ProblemDetails response with a traceId and no internal details. I implement `IExceptionHandler` classes to map known domain exceptions to proper status codes, such as NotFound to 404 and Conflict to 409, and let everything else become a 500. Expected business failures are often modelled with a Result type instead of exceptions, and endpoints don't contain scattered try/catch blocks, so bugs still reach monitoring.

**What is ProblemDetails?**
A standard (RFC 9457) JSON format for HTTP API errors, with `type`, `title`, `status`, `detail` and `instance` fields plus optional extensions such as `traceId` or validation `errors`. ASP.NET Core produces it for validation failures, status-code pages and exceptions, so clients can handle every error the same way.

**Exceptions or the Result pattern?**
Exceptions for unexpected, exceptional conditions like bugs, infrastructure failures and broken invariants. A Result type for expected business outcomes like validation failures, not-found or rule violations, because it makes failure explicit in the method signature, forces callers to handle it, and avoids the cost of throwing.
