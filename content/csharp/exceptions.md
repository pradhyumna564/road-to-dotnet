## What exceptions are
**In plain words:** An **exception** is how .NET reports that something went **wrong** and the current code **can't continue normally**: a file is missing, a network call timed out, a value was null. When an exception is **thrown**, normal execution stops and .NET searches **up the call stack** for code that **catches** it. If nobody does, the program (or the current request) fails.

> **Real life:** A fire alarm. When a fire starts (an exception is thrown), normal work stops immediately and the alarm travels up the building. Whoever is trained to handle it (a `catch`) deals with it; if no one does, the whole building is evacuated (the app crashes). Regardless, the emergency doors close behind everyone (`finally`).

```text
 Controller.PlaceOrder()          ← catch here? (or global error handler)
   └─ OrderService.PlaceAsync()   ← catch here?
        └─ PaymentClient.ChargeAsync()   ← throws HttpRequestException
   The exception "bubbles up" until some method catches it.
```

Every exception is an object deriving from `System.Exception`, carrying a **`Message`**, a **`StackTrace`** (where it happened), an optional **`InnerException`** (the original cause), and type-specific data.

**Common built-in exceptions:**

| Exception | Typical cause |
|---|---|
| `NullReferenceException` | Using a member of a `null` reference (a bug) |
| `ArgumentException` / `ArgumentNullException` / `ArgumentOutOfRangeException` | A caller passed invalid input |
| `InvalidOperationException` | The object is in the wrong state ("order already placed") |
| `KeyNotFoundException` | Dictionary key missing |
| `FormatException` | `int.Parse("abc")` |
| `IOException`, `FileNotFoundException` | File problems |
| `HttpRequestException`, `TimeoutException`, `TaskCanceledException` | Network calls |
| `DbUpdateException`, `DbUpdateConcurrencyException` | EF Core save failures |
| `NotImplementedException` / `NotSupportedException` | Missing / unsupported feature |

> Remember: exceptions are for **exceptional** situations; they stop normal flow and travel up the call stack until caught.

## try, catch and finally
```csharp
public async Task<Menu?> LoadMenuAsync(int restaurantId)
{
    try
    {
        var json = await _http.GetStringAsync($"/restaurants/{restaurantId}/menu");
        return JsonSerializer.Deserialize<Menu>(json);
    }
    catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.NotFound)
    {
        return null;                                          // a known, expected case: handle it
    }
    catch (JsonException ex)
    {
        _logger.LogError(ex, "Menu for {RestaurantId} had invalid JSON", restaurantId);
        throw;                                                // log and re-throw: we can't fix it here
    }
    finally
    {
        _metrics.Increment("menu_loads");                     // ALWAYS runs: success, return or exception
    }
}
```

**Rules:**
- `catch` blocks are checked **top to bottom**; the first matching type wins. Put **specific** exceptions first and general ones (`Exception`) last (the compiler errors if a general catch hides a specific one).
- `finally` runs whether the `try` succeeds, returns early, or throws. Use it for cleanup (closing files, releasing locks, stopping timers).
- **`using` is a `try/finally` for you**: it calls `Dispose()` automatically.

```csharp
using var file = File.OpenRead("orders.csv");    // disposed at the end of the scope, even on exceptions
// equivalent to: try { ... } finally { file?.Dispose(); }
```

**Does `finally` always run?** Almost always: after normal completion, `return`, `break`, `continue` and exceptions. It does **not** run if the process is killed (`Environment.FailFast`, the process crashes with a `StackOverflowException`, the power goes off, or the container is terminated). Also, if an exception is never caught at all, whether `finally` blocks run before the process terminates isn't guaranteed.

### Run it: the complete program

`Main` plays the API controller and asks for three menus: one that loads, one that doesn't exist (handled and turned into `null`), and one with broken JSON (logged and re-thrown). The `finally` counter shows it ran all three times. A fake HTTP client stands in for the real one so the program runs offline.

```csharp
using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;

public record Menu(string Restaurant, List<string> Items);

public class FakeHttp                                         // stands in for HttpClient
{
    public Task<string> GetStringAsync(int id) => id switch
    {
        1 => Task.FromResult("""{"Restaurant":"Spice Garden","Items":["Biryani","Naan"]}"""),
        2 => throw new HttpRequestException("404", null, HttpStatusCode.NotFound),
        _ => Task.FromResult("{ not valid json"),
    };
}

public class MenuService(FakeHttp http)
{
    public int MenuLoads { get; private set; }

    public async Task<Menu?> LoadMenuAsync(int restaurantId)
    {
        try
        {
            var json = await http.GetStringAsync(restaurantId);
            using var doc = JsonDocument.Parse(json);              // throws JsonException on bad JSON
            var root = doc.RootElement;
            var items = new List<string>();
            foreach (var item in root.GetProperty("Items").EnumerateArray()) items.Add(item.GetString()!);
            return new Menu(root.GetProperty("Restaurant").GetString()!, items);
        }
        catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.NotFound)
        {
            return null;                                      // expected case: handle it
        }
        catch (JsonException)
        {
            Console.WriteLine($"  [log] menu {restaurantId} had invalid JSON");
            throw;                                            // can't fix it here: re-throw
        }
        finally
        {
            MenuLoads++;                                      // ALWAYS runs
        }
    }
}

public static class Program
{
    public static async Task Main()
    {
        var service = new MenuService(new FakeHttp());
        foreach (var id in new[] { 1, 2, 3 })
        {
            try
            {
                var menu = await service.LoadMenuAsync(id);
                Console.WriteLine(menu is null ? $"GET /menus/{id} -> 404 Not Found" : $"GET /menus/{id} -> 200 {menu.Restaurant}: {string.Join(", ", menu.Items)}");
            }
            catch (JsonException)
            {
                Console.WriteLine($"GET /menus/{id} -> 500 Internal Server Error");
            }
        }
        Console.WriteLine($"finally ran {service.MenuLoads} times");
    }
}
```

**Output**

```text
GET /menus/1 -> 200 Spice Garden: Biryani, Naan
GET /menus/2 -> 404 Not Found
  [log] menu 3 had invalid JSON
GET /menus/3 -> 500 Internal Server Error
finally ran 3 times
```

> Remember: catch specific exceptions first; `finally` (or `using`) for cleanup that must always happen.

## throw vs throw ex
**In plain words:** When re-throwing a caught exception, **`throw;`** keeps the original **stack trace** (where the error really happened). **`throw ex;`** resets the stack trace to the current line, **destroying the evidence** of where it came from.

> **Real life:** Forwarding a complaint email. `throw;` is pressing "Forward": the original sender, date and thread stay attached. `throw ex;` is retyping the complaint in a new email under your own name: nobody can trace where the problem started.

```csharp
try
{
    await paymentClient.ChargeAsync(order);
}
catch (Exception ex)
{
    _logger.LogError(ex, "Payment failed for {OrderId}", order.Id);

    throw;          // ✅ original stack trace preserved: points to the line inside ChargeAsync
    // throw ex;    // ❌ stack trace now starts HERE: the real origin is lost
}

// ✅ Wrapping with more context: keep the original as InnerException
catch (HttpRequestException ex)
{
    throw new PaymentFailedException($"Could not charge order {order.Id}", ex);   // ex becomes InnerException
}
```

(To re-throw later from somewhere else while keeping the trace, use `ExceptionDispatchInfo.Capture(ex).Throw()`.)

### Run it: the complete program

`Main` makes the same payment failure travel up three ways and prints the first line of each stack trace. Only `throw ex` loses the method where the error really started.

```csharp
using System;
using System.Runtime.CompilerServices;

public class PaymentFailedException(string message, Exception inner) : Exception(message, inner);

public static class PaymentClient
{
    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void Charge(int orderId) => throw new InvalidOperationException($"gateway rejected order {orderId}");
}

public static class Checkout
{
    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void WithThrow(int id)
    {
        try { PaymentClient.Charge(id); }
        catch (Exception) { throw; }                          // keeps the original stack trace
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void WithThrowEx(int id)
    {
        try { PaymentClient.Charge(id); }
#pragma warning disable CA2200
        catch (Exception ex) { throw ex; }                    // resets the stack trace to THIS line
#pragma warning restore CA2200
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    public static void WithWrap(int id)
    {
        try { PaymentClient.Charge(id); }
        catch (Exception ex) { throw new PaymentFailedException($"Could not charge order {id}", ex); }
    }
}

public static class Program
{
    static string Origin(Exception ex)
    {
        var first = ex.StackTrace!.Split('\n')[0].Trim();     // e.g. "at PaymentClient.Charge(Int32 orderId) in ..."
        return first.Substring(3, first.IndexOf('(') - 3);
    }

    public static void Main()
    {
        try { Checkout.WithThrow(1); }
        catch (Exception ex) { Console.WriteLine($"throw;    trace starts at {Origin(ex)}"); }

        try { Checkout.WithThrowEx(2); }
        catch (Exception ex) { Console.WriteLine($"throw ex; trace starts at {Origin(ex)}"); }

        try { Checkout.WithWrap(3); }
        catch (PaymentFailedException ex)
        {
            Console.WriteLine($"wrapped:  {ex.Message}");
            Console.WriteLine($"          inner: {ex.InnerException!.Message}, trace starts at {Origin(ex.InnerException)}");
        }
    }
}
```

**Output**

```text
throw;    trace starts at PaymentClient.Charge
throw ex; trace starts at Checkout.WithThrowEx
wrapped:  Could not charge order 3
          inner: gateway rejected order 3, trace starts at PaymentClient.Charge
```

> Remember: use `throw;` to re-throw. To add context, throw a new exception with the original as the **inner exception**.

## Custom exceptions
**In plain words:** Create your own exception types when callers need to **recognise and handle a specific business failure** differently from other errors, such as "restaurant closed" or "insufficient stock".

```csharp
// A base type for all domain errors makes global handling easy
public abstract class DomainException(string message, Exception? inner = null) : Exception(message, inner);

public class RestaurantClosedException(int restaurantId, TimeOnly opensAt)
    : DomainException($"Restaurant {restaurantId} is closed. Opens at {opensAt:HH\\:mm}.")
{
    public int RestaurantId { get; } = restaurantId;
    public TimeOnly OpensAt { get; } = opensAt;
}

public class InsufficientStockException(string dish, int requested, int available)
    : DomainException($"Only {available} '{dish}' left, {requested} requested.")
{
    public string Dish { get; } = dish;
    public int Available { get; } = available;
}

// Throwing
if (!restaurant.IsOpenAt(now)) throw new RestaurantClosedException(restaurant.Id, restaurant.OpensAt);
```

**Guidelines:**
- Name it with an `Exception` suffix and derive from `Exception` (not `ApplicationException`, which is outdated).
- Provide useful **properties** (the restaurant id, available stock) so handlers don't have to parse the message.
- Don't create a custom exception when a built-in one fits (`ArgumentException`, `InvalidOperationException`).
- Use **guard helpers** for argument checks:

```csharp
public void SetQuantity(int qty, string note)
{
    ArgumentOutOfRangeException.ThrowIfNegativeOrZero(qty);      // .NET 8 helpers
    ArgumentException.ThrowIfNullOrWhiteSpace(note);
}
```

**Mapping exceptions to HTTP responses in ASP.NET Core** (one central place instead of try/catch in every controller):

```csharp
public class DomainExceptionHandler(ILogger<DomainExceptionHandler> log) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, title) = ex switch
        {
            RestaurantClosedException     => (StatusCodes.Status409Conflict, "Restaurant closed"),
            InsufficientStockException    => (StatusCodes.Status409Conflict, "Out of stock"),
            ArgumentException             => (StatusCodes.Status400BadRequest, "Invalid input"),
            _                             => (0, "")
        };
        if (status == 0) return false;                         // not ours: let the default handler log it as a 500

        ctx.Response.StatusCode = status;
        await ctx.Response.WriteAsJsonAsync(new ProblemDetails { Status = status, Title = title, Detail = ex.Message }, ct);
        return true;
    }
}

builder.Services.AddExceptionHandler<DomainExceptionHandler>();
builder.Services.AddProblemDetails();
app.UseExceptionHandler();
```

### Run it: the complete program

`Main` places four orders. The domain code throws custom exceptions, and a `ToProblem` method (doing the job of the `IExceptionHandler` above) turns each one into the HTTP status and message the client would see.

```csharp
using System;
using System.Collections.Generic;

public abstract class DomainException(string message, Exception? inner = null) : Exception(message, inner);

public class RestaurantClosedException(int restaurantId, TimeOnly opensAt)
    : DomainException($"Restaurant {restaurantId} is closed. Opens at {opensAt:HH\\:mm}.")
{
    public int RestaurantId { get; } = restaurantId;
    public TimeOnly OpensAt { get; } = opensAt;
}

public class InsufficientStockException(string dish, int requested, int available)
    : DomainException($"Only {available} '{dish}' left, {requested} requested.")
{
    public string Dish { get; } = dish;
    public int Available { get; } = available;
}

public class OrderService
{
    private readonly Dictionary<string, int> _stock = new() { ["Biryani"] = 2 };
    private readonly TimeOnly _opensAt = new(11, 0);

    public string Place(string dish, int qty, TimeOnly now)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(qty);              // .NET 8 guard helper
        if (now < _opensAt) throw new RestaurantClosedException(7, _opensAt);
        int left = _stock.GetValueOrDefault(dish);
        if (qty > left) throw new InsufficientStockException(dish, qty, left);
        _stock[dish] = left - qty;
        return $"{qty} x {dish}";
    }
}

public static class Program
{
    static (int Status, string Title) ToProblem(Exception ex) => ex switch     // like IExceptionHandler
    {
        RestaurantClosedException => (409, "Restaurant closed"),
        InsufficientStockException => (409, "Out of stock"),
        ArgumentException => (400, "Invalid input"),
        _ => (500, "Server error"),
    };

    public static void Main()
    {
        var service = new OrderService();
        var requests = new[] { ("Biryani", 1, new TimeOnly(9, 30)), ("Biryani", 5, new TimeOnly(13, 0)), ("Biryani", 0, new TimeOnly(13, 0)), ("Biryani", 2, new TimeOnly(13, 0)) };
        foreach (var (dish, qty, time) in requests)
        {
            try
            {
                Console.WriteLine($"{time:HH\\:mm} order {qty} {dish}: 201 Created ({service.Place(dish, qty, time)})");
            }
            catch (Exception ex)
            {
                var (status, title) = ToProblem(ex);
                Console.WriteLine($"{time:HH\\:mm} order {qty} {dish}: {status} {title} - {ex.Message.Split(" (Parameter")[0]}");
            }
        }
    }
}
```

**Output**

```text
09:30 order 1 Biryani: 409 Restaurant closed - Restaurant 7 is closed. Opens at 11:00.
13:00 order 5 Biryani: 409 Out of stock - Only 2 'Biryani' left, 5 requested.
13:00 order 0 Biryani: 400 Invalid input - qty ('0') must be a non-negative and non-zero value.
13:00 order 2 Biryani: 201 Created (2 x Biryani)
```

> Remember: custom exceptions for business failures callers handle specifically; give them useful properties; map them to HTTP responses in one central handler.

## Exception filters (when)
**In plain words:** `catch (X ex) when (condition)` only catches the exception **if the condition is true**. Otherwise it's as if the catch wasn't there, and the exception keeps travelling up **untouched** (the stack isn't unwound for nothing).

```csharp
try
{
    await gateway.ChargeAsync(order);
}
catch (HttpRequestException ex) when (ex.StatusCode is HttpStatusCode.TooManyRequests or HttpStatusCode.ServiceUnavailable)
{
    await RetryLaterAsync(order);                    // only temporary errors are handled here
}
catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.PaymentRequired)
{
    throw new PaymentDeclinedException(order.Id, ex);
}

// A trick: log every exception without catching it (the filter returns false)
try { await ProcessAsync(); }
catch (Exception ex) when (LogAndReturnFalse(ex)) { }   // never actually enters the catch

static bool LogAndReturnFalse(Exception ex) { Console.WriteLine(ex); return false; }
```

**Why filters beat catch-and-rethrow:** with `catch { if (!condition) throw; }` the stack has already been unwound and debugging context (local variables at the crash) is lost; with `when`, unmatched exceptions continue as if never touched.

### Run it: the complete program

`Main` sends four payments to a fake gateway that fails in different ways. The `when` filters route each failure to the right handler, and the logging filter sees every exception without catching any.

```csharp
using System;
using System.Net;
using System.Net.Http;
using System.Threading.Tasks;

public class PaymentDeclinedException(int orderId, Exception inner) : Exception($"Payment declined for order {orderId}", inner);

public static class Gateway
{
    public static Task ChargeAsync(int orderId) => orderId switch
    {
        1 => Task.CompletedTask,
        2 => throw new HttpRequestException("busy", null, HttpStatusCode.TooManyRequests),
        3 => throw new HttpRequestException("declined", null, HttpStatusCode.PaymentRequired),
        _ => throw new HttpRequestException("bad gateway", null, HttpStatusCode.BadGateway),
    };
}

public static class Program
{
    static bool LogAndReturnFalse(Exception ex)
    {
        Console.WriteLine($"  [log] {ex.GetType().Name}: {ex.Message}");
        return false;                                         // false: the catch is never entered
    }

    static async Task PayAsync(int orderId)
    {
        try
        {
            await Gateway.ChargeAsync(orderId);
            Console.WriteLine("  charged");
        }
        catch (HttpRequestException ex) when (ex.StatusCode is HttpStatusCode.TooManyRequests or HttpStatusCode.ServiceUnavailable)
        {
            Console.WriteLine($"  temporary error ({(int)ex.StatusCode!}): queued for retry");
        }
        catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.PaymentRequired)
        {
            throw new PaymentDeclinedException(orderId, ex);
        }
    }

    public static async Task Main()
    {
        for (int id = 1; id <= 4; id++)
        {
            Console.WriteLine($"order {id}:");
            try
            {
                try { await PayAsync(id); }
                catch (Exception ex) when (LogAndReturnFalse(ex)) { }   // logs, doesn't catch
            }
            catch (Exception ex)
            {
                Console.WriteLine($"  caller got {ex.GetType().Name}");
            }
        }
    }
}
```

**Output**

```text
order 1:
  charged
order 2:
  temporary error (429): queued for retry
order 3:
  [log] PaymentDeclinedException: Payment declined for order 3
  caller got PaymentDeclinedException
order 4:
  [log] HttpRequestException: bad gateway
  caller got HttpRequestException
```

> Remember: `when` lets you catch only the cases you can actually handle.

## Best practices and anti-patterns
**Do:**
- **Catch only what you can handle** (retry, fall back, translate into a meaningful error). Let everything else bubble up to a **global handler** that logs it and returns a clean 500.
- **Log once**, with context (ids), at the place that handles the exception, using structured logging: `_logger.LogError(ex, "... {OrderId}", id)`.
- **Validate early** and use `TryXxx` methods for expected failures (`int.TryParse`, `dictionary.TryGetValue`).
- **Fail fast** on programmer errors (null arguments, invalid state) with clear messages.
- **Clean up** with `using`/`finally`.
- Preserve the original cause (`throw;`, inner exceptions).

**Don't:**

```csharp
// ❌ 1. Swallowing exceptions: the error silently disappears
try { await SaveAsync(order); } catch { }

// ❌ 2. Catching Exception everywhere "just in case" and returning null
catch (Exception) { return null; }               // caller can't tell "not found" from "database down"

// ❌ 3. Exceptions for normal control flow (slow and unclear)
try { var n = int.Parse(input); } catch (FormatException) { n = 0; }
// ✅ int.TryParse(input, out var n);

// ❌ 4. throw ex;  (loses the stack trace)

// ❌ 5. Logging AND re-throwing at every layer → the same error logged 5 times
catch (Exception ex) { _logger.LogError(ex, "..."); throw; }   // in every method of the chain

// ❌ 6. Catching NullReferenceException instead of fixing the bug
```

**Why are exceptions "expensive"?** Throwing captures a stack trace and unwinds the stack: roughly microseconds each, thousands of times slower than an `if`. Irrelevant for rare errors; a real problem if you throw for normal situations inside loops or hot paths. For expected outcomes ("coupon invalid", "not found"), return a result (`bool`, `null`, a `Result<T>`) instead.

> **Watch out:** in `async` code, exceptions are stored in the returned `Task` and re-thrown when you `await` it. An un-awaited task's exception goes unnoticed, and `async void` methods' exceptions can crash the process (see *async and await*).

> Remember: catch narrowly, log once, handle centrally, never swallow; use return values for expected failures.

## Interview answers
**throw vs throw ex?**
`throw;` inside a catch block re-throws the current exception with its original stack trace intact, so you can still see where the error actually occurred. `throw ex;` throws the same object but resets the stack trace to the current line, losing the original location, which makes debugging much harder. To add context, throw a new exception and pass the original as its inner exception.

**Does finally always run?**
It runs whenever control leaves the `try` block normally, through `return`, `break` or `continue`, or because of an exception that's caught somewhere up the stack. It doesn't run if the process terminates abruptly: `Environment.FailFast`, a `StackOverflowException`, the process being killed, or a power loss. For completely unhandled exceptions, running `finally` blocks before termination isn't guaranteed.

**When should you create a custom exception?**
When callers need to distinguish and handle a specific failure, usually a business rule such as `RestaurantClosedException` or `InsufficientStockException`, and no built-in exception expresses it. Derive from `Exception` (often via a common domain base), use the `Exception` suffix, include useful properties for handlers, and support an inner exception. For invalid arguments or invalid state, prefer the built-in `ArgumentException` and `InvalidOperationException`.

**What are exception filters?**
A `when` clause on a catch block (`catch (HttpRequestException ex) when (ex.StatusCode == 503)`) that decides whether the block handles the exception. If the condition is false, the exception continues up the stack as if the block didn't exist, without unwinding the stack, which preserves debugging context and avoids catch-and-rethrow code.

**How do you handle exceptions in an ASP.NET Core API?**
Avoid try/catch in every controller. Let unexpected exceptions bubble up to a central handler (`UseExceptionHandler` with `IExceptionHandler` and `AddProblemDetails`) that logs them once and returns a consistent Problem Details response without leaking internals, mapping known domain exceptions to 4xx codes such as 404, 409 or 422. Catch locally only where you can genuinely recover, for example retrying a transient failure.

**Why shouldn't you use exceptions for control flow?**
Throwing is expensive, since it captures a stack trace and unwinds frames, and it makes the normal path hard to follow and debug because the debugger stops on every throw. Expected outcomes such as invalid input or "not found" should be expressed with return values, `TryXxx` methods or result types; exceptions are for unexpected failures.
