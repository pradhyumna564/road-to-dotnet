## try, catch, finally
```csharp
try { var n = int.Parse(input); }
catch (FormatException ex) { Console.WriteLine($"Bad number: {ex.Message}"); }
finally { Console.WriteLine("always runs"); }
```

## throw vs throw ex
```csharp
catch (Exception ex)
{
    Log(ex);
    throw;      // ✔ keeps the original stack trace
    // throw ex; ✘ resets the stack trace to this line
}
```

## Custom exceptions
```csharp
public class InsufficientStockException(string sku) : Exception($"Out of stock: {sku}");
```

## Exception filters (when)
```csharp
catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.NotFound) { return null; }
```

## Best practices and anti-patterns
- Catch specific exceptions, not `Exception`, unless at the top level.
- Don't use exceptions for normal flow — use `TryParse`, `TryGetValue`.
- Never swallow silently (`catch { }`).
- Use `using` / `finally` to release resources.

## Interview answers
- **throw vs throw ex?** `throw;` rethrows preserving the stack trace; `throw ex;` resets it, hiding where the error really happened.
- **Does finally always run?** Yes, whether or not an exception is thrown — except if the process crashes or is killed (e.g. `Environment.FailFast`, StackOverflow).
