## try, catch, finally
```csharp
try { var n = int.Parse(input); }
catch (FormatException ex) { Console.WriteLine($"Bad number: {ex.Message}"); }
finally { Console.WriteLine("always runs"); }
```

> **In real projects:** Catch a timeout from a payment provider and show "please try again" instead of a crash page.

## throw vs throw ex
```csharp
catch (Exception ex)
{
    Log(ex);
    throw;      // ✔ keeps the original stack trace
    // throw ex; ✘ resets the stack trace to this line
}
```

> **In real projects:** `throw ex` wipes the stack trace — production logs then point to the wrong line.

## Custom exceptions
```csharp
public class InsufficientStockException(string sku) : Exception($"Out of stock: {sku}");
```

> **In real projects:** `InsufficientStockException` lets the API map a business error to a clear 409 response.

## Exception filters (when)
```csharp
catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.NotFound) { return null; }
```

> **In real projects:** Retry only when `ex.Number == 1205` (SQL deadlock) and let other errors bubble up.

## Best practices and anti-patterns
- Catch specific exceptions, not `Exception`, unless at the top level.
- Don't use exceptions for normal flow — use `TryParse`, `TryGetValue`.
- Never swallow silently (`catch { }`).
- Use `using` / `finally` to release resources.

> **In real projects:** Global exception handling middleware logs every unhandled error once and returns ProblemDetails — no try/catch in every controller.

## Interview answers
- **throw vs throw ex?** `throw;` rethrows preserving the stack trace; `throw ex;` resets it, hiding where the error really happened.
- **Does finally always run?** Yes, whether or not an exception is thrown — except if the process crashes or is killed (e.g. `Environment.FailFast`, StackOverflow).
