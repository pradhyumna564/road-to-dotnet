## Why async exists
**In plain words:** Much of an app's time is spent **waiting**: for the database, an HTTP call, a file. **Synchronous** code makes the thread sit idle during that wait. **Asynchronous** code (`async`/`await`) **releases the thread** while waiting, so it can do other work, and continues when the result arrives.

> **Real life:** A waiter takes your order to the kitchen. A **synchronous** waiter stands at the kitchen door until your food is ready, ignoring every other table. An **asynchronous** waiter hands in the order, serves other tables, and comes back when the kitchen rings the bell. Same food, same cooking time, but one waiter now serves many tables.

**Why it matters in a web API:** ASP.NET Core handles each request on a thread from a limited **thread pool**. If 200 requests each block a thread for 500 ms waiting on SQL, you run out of threads and new requests queue up (**thread pool starvation**). With async, those threads go back to the pool during the wait, so the same server handles far more concurrent requests.

> **Watch out:** async does **not** make a single operation faster. The database query takes the same 500 ms. Async improves **scalability** (more requests at once) and **responsiveness** (UI doesn't freeze), not raw speed.

> Remember: async = don't block a thread while waiting for I/O. Same latency, much better throughput.

## Task and Task<T>
**In plain words:** A **`Task`** represents an operation that **will finish in the future**: a promise. `Task` means "no result, just completion"; `Task<T>` means "a result of type `T` will be available".

> **Real life:** The token you get at a food court counter. It isn't the food; it's a promise that food will be ready. You can wait for it, do something else meanwhile, or check whether it's ready.

```csharp
public async Task<Menu> GetMenuAsync(int restaurantId)            // returns Task<Menu>
{
    var json = await _http.GetStringAsync($"/menus/{restaurantId}");   // wait without blocking
    return JsonSerializer.Deserialize<Menu>(json)!;                     // the method "returns Menu", the caller gets Task<Menu>
}

public async Task SaveOrderAsync(Order order)                     // returns Task (no value)
{
    _db.Orders.Add(order);
    await _db.SaveChangesAsync();
}

// Calling
Menu menu = await GetMenuAsync(42);
await SaveOrderAsync(order);
```

**Conventions:**
- Async method names end with **`Async`**.
- Return `Task` / `Task<T>` (or `ValueTask`), **never `void`** (except event handlers).
- Async all the way: if you call an async method, make the caller async and `await` it.
- Methods that are already ready can return `Task.FromResult(value)` or `Task.CompletedTask` without `async`.

**Task vs Thread:**

| | `Thread` | `Task` |
|---|---|---|
| What it is | An actual OS thread (expensive: ~1 MB stack) | A promise of future work; may use **no thread at all** while waiting for I/O |
| Created with | `new Thread(...)` | `async` methods, `Task.Run`, I/O APIs |
| Returns a result | No (need shared variables) | Yes, `Task<T>` |
| Exceptions | Crash the process if unhandled | Stored in the task, re-thrown on `await` |
| Composition | Manual | `await`, `WhenAll`, `WhenAny`, continuations, cancellation |
| Use | Very rarely directly | Almost always |

### Run it: the complete program

`Main` is `async Task Main`, so it can `await`. It calls an async method that returns a value and one that doesn't. `Task.Delay` stands in for the network and database waits.

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public record Menu(int RestaurantId, List<string> Items);

public class MenuService
{
    public async Task<Menu> GetMenuAsync(int restaurantId)            // caller gets Task<Menu>
    {
        await Task.Delay(100);                                        // "HTTP call": waits without blocking a thread
        return new Menu(restaurantId, new List<string> { "Dosa", "Idli" });   // the method "returns Menu"
    }
}

public class OrderRepository
{
    public List<string> Saved { get; } = new();
    public async Task SaveOrderAsync(string order)                    // Task: no value, just "done"
    {
        await Task.Delay(50);                                         // "database write"
        Saved.Add(order);
    }
}

public static class Program
{
    public static async Task Main()
    {
        var menus = new MenuService();
        var repo = new OrderRepository();

        Task<Menu> pending = menus.GetMenuAsync(42);                  // started; not finished yet
        Console.WriteLine($"task completed right away? {pending.IsCompleted}");
        Menu menu = await pending;                                    // unwrap Task<Menu> -> Menu
        Console.WriteLine($"menu {menu.RestaurantId}: {string.Join(", ", menu.Items)}");

        await repo.SaveOrderAsync("1 x Dosa");
        Console.WriteLine($"saved orders: {repo.Saved.Count}");
    }
}
```

**Output**

```text
task completed right away? False
menu 42: Dosa, Idli
saved orders: 1
```

> Remember: a Task is a promise of a result, not a thread. I/O-bound tasks don't hold a thread while waiting.

## What await actually does
**In plain words:** `await task` means: "**if the task isn't finished, pause this method here, give the thread back, and continue from this exact line when the task completes**". Meanwhile, the method immediately returns an unfinished `Task` to its caller.

```csharp
public async Task<decimal> GetOrderTotalAsync(int orderId)
{
    Console.WriteLine("1. start");                          // runs synchronously on the caller's thread
    var order = await _db.Orders.FindAsync(orderId);        // 2. query sent; method PAUSES, thread released
    Console.WriteLine("3. resumed");                        // continues when the DB responds (maybe on another thread)
    return order!.Total;
}
```

**Behind the scenes:** the compiler rewrites an `async` method into a **state machine**:
1. Code runs synchronously up to the first `await` of a task that isn't complete.
2. It registers "continue at step N" as a **continuation** on that task, then returns an incomplete `Task` to the caller.
3. When the awaited operation finishes (e.g. the network card signals data arrived), the continuation runs: on a thread-pool thread, or on the original context in UI apps.
4. Local variables live in the state machine object (on the heap), so they survive the pause.

**During the wait, no thread is waiting.** For true I/O (database, HTTP, files), the operating system notifies .NET when the data arrives. This is why thousands of concurrent awaits need only a handful of threads.

**Exceptions:** if the awaited task failed, `await` **re-throws** its exception, so a normal `try/catch` around `await` works.

> **Watch out:** `await` on an already-completed task just continues synchronously, with no pause.

### Run it: the complete program

`Main` starts the async method but doesn't await it straight away, so you can see the order things happen in: the method runs until its first `await`, hands control back to the caller, then resumes when the "database" answers.

```csharp
using System;
using System.Threading.Tasks;

public static class Program
{
    static async Task<decimal> GetOrderTotalAsync(int orderId)
    {
        Console.WriteLine("1. GetOrderTotalAsync starts (synchronously, on the caller's thread)");
        await Task.Delay(200);                                   // "query sent": method pauses, thread released
        Console.WriteLine("4. resumed after the database answered");
        return 640m;
    }

    public static async Task Main()
    {
        Task<decimal> totalTask = GetOrderTotalAsync(7);        // runs until its first await, then returns
        Console.WriteLine("2. Main got a Task back and keeps going");
        Console.WriteLine("3. Main does other work while the query runs");
        decimal total = await totalTask;                         // now Main waits (without blocking a thread)
        Console.WriteLine($"5. total = {total:0.00}");
    }
}
```

**Output**

```text
1. GetOrderTotalAsync starts (synchronously, on the caller's thread)
2. Main got a Task back and keeps going
3. Main does other work while the query runs
4. resumed after the database answered
5. total = 640.00
```

> Remember: await = pause the method (not the thread), return to the caller, resume when the result is ready.

## Running tasks concurrently: WhenAll and WhenAny
**The problem:** awaiting one after another runs things **sequentially**, even if they're independent.

```csharp
// ❌ Sequential: 300 + 200 + 250 = ~750 ms
var menu    = await menuClient.GetMenuAsync(id);
var reviews = await reviewClient.GetReviewsAsync(id);
var eta     = await deliveryClient.GetEtaAsync(id, userLocation);

// ✅ Concurrent: start all three, then wait for all = ~300 ms (the slowest one)
var menuTask    = menuClient.GetMenuAsync(id);           // started, not awaited yet
var reviewsTask = reviewClient.GetReviewsAsync(id);
var etaTask     = deliveryClient.GetEtaAsync(id, userLocation);

await Task.WhenAll(menuTask, reviewsTask, etaTask);
var page = new RestaurantPage(menuTask.Result, reviewsTask.Result, etaTask.Result);   // .Result is safe here: already completed

// WhenAll with a list
var prices = await Task.WhenAll(itemIds.Select(id => pricing.GetPriceAsync(id)));     // decimal[]
```

> **Real life:** ordering a starter, main and dessert all at once so the kitchen cooks them in parallel, instead of ordering the main only after you've finished the starter.

**WhenAny: first one wins (timeouts, racing replicas):**

```csharp
var lookup = geoService.GetCityAsync(lat, lng);
var timeout = Task.Delay(TimeSpan.FromSeconds(2));
if (await Task.WhenAny(lookup, timeout) == timeout)
    return "Unknown city";                                   // took too long: fall back
return await lookup;

// .NET 6+: simpler timeout
var city = await geoService.GetCityAsync(lat, lng).WaitAsync(TimeSpan.FromSeconds(2));   // throws TimeoutException
```

**Exceptions with WhenAll:** if several tasks fail, `await Task.WhenAll(...)` throws the **first** exception; all of them are in the `Task.Exception.InnerExceptions` of the WhenAll task.

**Limiting concurrency:** firing 10,000 requests at once can overwhelm the other service. Use `Parallel.ForEachAsync` with `MaxDegreeOfParallelism`, or a `SemaphoreSlim`:

```csharp
await Parallel.ForEachAsync(customerIds, new ParallelOptions { MaxDegreeOfParallelism = 10 },
    async (id, ct) => await notifications.SendAsync(id, ct));
```

> **Watch out:** **don't** run several queries on the **same EF Core `DbContext`** at the same time with `WhenAll`; a `DbContext` isn't thread-safe. Await them one by one, or use separate contexts.

### Run it: the complete program

`Main` builds the restaurant page twice, first awaiting the three calls one by one and then starting all three and using `WhenAll`. It also shows `WhenAny` and `WaitAsync` as timeouts. The timings are printed as checks rather than exact numbers, because real times vary a little from run to run.

```csharp
using System;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;

public static class Clients
{
    public static async Task<string> GetMenuAsync(int id)    { await Task.Delay(300); return "menu"; }
    public static async Task<string> GetReviewsAsync(int id) { await Task.Delay(200); return "reviews"; }
    public static async Task<int> GetEtaAsync(int id)        { await Task.Delay(250); return 25; }
    public static async Task<decimal> GetPriceAsync(int itemId) { await Task.Delay(100); return itemId * 10m; }
    public static async Task<string> GetCityAsync()          { await Task.Delay(3000); return "Pune"; }
}

public static class Program
{
    public static async Task Main()
    {
        var sw = Stopwatch.StartNew();
        var menu = await Clients.GetMenuAsync(1);                // one after another: ~750 ms
        var reviews = await Clients.GetReviewsAsync(1);
        var eta = await Clients.GetEtaAsync(1);
        Console.WriteLine($"sequential: {menu}, {reviews}, {eta} min - took at least 700 ms? {sw.ElapsedMilliseconds >= 700}");

        sw.Restart();
        var menuTask = Clients.GetMenuAsync(1);                  // all three started now
        var reviewsTask = Clients.GetReviewsAsync(1);
        var etaTask = Clients.GetEtaAsync(1);
        await Task.WhenAll(menuTask, reviewsTask, etaTask);
        Console.WriteLine($"concurrent: {menuTask.Result}, {reviewsTask.Result}, {etaTask.Result} min - under 600 ms? {sw.ElapsedMilliseconds < 600}");

        decimal[] prices = await Task.WhenAll(new[] { 1, 2, 3 }.Select(Clients.GetPriceAsync));
        Console.WriteLine($"prices: {string.Join(", ", prices)}");

        var lookup = Clients.GetCityAsync();
        var timeout = Task.Delay(500);
        Console.WriteLine(await Task.WhenAny(lookup, timeout) == timeout ? "WhenAny: city lookup too slow, using 'Unknown city'" : await lookup);

        try
        {
            await Clients.GetCityAsync().WaitAsync(TimeSpan.FromMilliseconds(500));
        }
        catch (TimeoutException)
        {
            Console.WriteLine("WaitAsync: TimeoutException after 500 ms");
        }
    }
}
```

**Output**

```text
sequential: menu, reviews, 25 min - took at least 700 ms? True
concurrent: menu, reviews, 25 min - under 600 ms? True
prices: 10, 20, 30
WhenAny: city lookup too slow, using 'Unknown city'
WaitAsync: TimeoutException after 500 ms
```

> Remember: start independent tasks first, then `await Task.WhenAll`; use `WhenAny`/`WaitAsync` for timeouts; cap concurrency for large batches.

## CancellationToken
**In plain words:** A **`CancellationToken`** lets the caller say "**stop, I don't need this anymore**". Async methods accept it and pass it down to every call, so work stops early when a user closes the page, a timeout hits or the app shuts down.

> **Real life:** Calling the restaurant to cancel your order. If they hear it before cooking, they stop and save ingredients. Without a way to cancel, they'd cook food nobody will eat.

```csharp
// ASP.NET Core gives you a token that's cancelled if the client disconnects
app.MapGet("/search", async (string q, SearchService s, CancellationToken ct) => await s.SearchAsync(q, ct));

public async Task<List<Restaurant>> SearchAsync(string q, CancellationToken ct)
{
    var results = await _db.Restaurants
        .Where(r => r.Name.Contains(q))
        .ToListAsync(ct);                              // pass it down: EF cancels the SQL command

    foreach (var r in results)
    {
        ct.ThrowIfCancellationRequested();             // check in CPU loops too
        r.Distance = await _maps.DistanceAsync(r.Location, ct);
    }
    return results;
}

// Creating your own: a timeout
using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
try
{
    await reportService.GenerateAsync(cts.Token);
}
catch (OperationCanceledException)
{
    Console.WriteLine("Report took too long, cancelled.");
}

// Combine: cancel if EITHER the request is aborted OR 5 seconds pass
using var linked = CancellationTokenSource.CreateLinkedTokenSource(requestToken);
linked.CancelAfter(TimeSpan.FromSeconds(5));
```

**Conventions:** `CancellationToken` is the **last** parameter, often `= default`; pass it to every async call; cancellation shows up as `OperationCanceledException` (or `TaskCanceledException`), which is normal, so don't log it as an error.

### Run it: the complete program

`Main` plays the caller three times: a search that finishes, a report cancelled by a 500 ms timeout, and a search cancelled when the "client disconnects", through a linked token.

```csharp
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

public class SearchService
{
    public async Task<List<string>> SearchAsync(string q, CancellationToken ct)
    {
        var results = new List<string>();
        foreach (var name in new[] { $"{q} House", $"{q} Corner", $"{q} Express" })
        {
            ct.ThrowIfCancellationRequested();               // check between steps
            await Task.Delay(100, ct);                       // pass the token down to every async call
            results.Add(name);
        }
        return results;
    }
}

public class ReportService
{
    public async Task GenerateAsync(CancellationToken ct)
    {
        for (int page = 1; page <= 10; page++)
        {
            await Task.Delay(200, ct);
            Console.WriteLine($"  report page {page} done");
        }
    }
}

public static class Program
{
    public static async Task Main()
    {
        var search = new SearchService();
        var found = await search.SearchAsync("Dosa", CancellationToken.None);
        Console.WriteLine($"search finished: {string.Join(", ", found)}");

        using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(500));   // a timeout
        try
        {
            await new ReportService().GenerateAsync(cts.Token);
        }
        catch (OperationCanceledException)
        {
            Console.WriteLine("report took too long, cancelled");
        }

        using var request = new CancellationTokenSource();                            // "the HTTP request"
        using var linked = CancellationTokenSource.CreateLinkedTokenSource(request.Token);
        linked.CancelAfter(TimeSpan.FromSeconds(5));                                   // OR a 5 s limit
        var running = search.SearchAsync("Biryani", linked.Token);
        await Task.Delay(150);
        request.Cancel();                                                              // client disconnected
        try
        {
            await running;
        }
        catch (OperationCanceledException)
        {
            Console.WriteLine($"search cancelled: client disconnected? {request.IsCancellationRequested}");
        }
    }
}
```

**Output**

```text
search finished: Dosa House, Dosa Corner, Dosa Express
  report page 1 done
  report page 2 done
report took too long, cancelled
search cancelled: client disconnected? True
```

> Remember: accept a `CancellationToken`, pass it everywhere, and treat `OperationCanceledException` as normal.

## Deadlocks, .Result and ConfigureAwait
**The problem:** blocking on async code with `.Result`, `.Wait()` or `.GetAwaiter().GetResult()` ("sync over async") can **deadlock** in apps that have a **synchronization context**: WinForms, WPF, MAUI and old ASP.NET (not ASP.NET Core).

**Why it deadlocks:**
1. The UI thread calls `GetDataAsync().Result` and **blocks**, waiting for the task.
2. Inside, `await` captured the UI context and wants to **resume on the UI thread**.
3. But the UI thread is blocked waiting for the task, and the task is waiting for the UI thread. Neither can move: **deadlock**.

> **Real life:** Two people at a narrow door, each politely waiting for the other to go first. Forever.

```csharp
// ❌ In a WPF button click (or old ASP.NET): deadlock
private void LoadButton_Click(object sender, EventArgs e)
{
    var menu = _api.GetMenuAsync(42).Result;     // blocks the UI thread → the await inside can't resume → stuck
}

// ✅ Fix 1 (the real fix): async all the way
private async void LoadButton_Click(object sender, EventArgs e)     // event handlers are the one place async void is OK
{
    var menu = await _api.GetMenuAsync(42);
}

// ✅ Fix 2 (library code): don't capture the context
public async Task<Menu> GetMenuAsync(int id)
{
    var json = await _http.GetStringAsync($"/menus/{id}").ConfigureAwait(false);   // resume on any thread-pool thread
    return JsonSerializer.Deserialize<Menu>(json)!;
}
```

**`ConfigureAwait(false)`** tells `await` "don't resume on the captured context; any thread is fine". It avoids this deadlock and is a little faster.
- **Library code** (NuGet packages, shared libraries): use `ConfigureAwait(false)`.
- **ASP.NET Core app code:** there's **no synchronization context**, so this deadlock can't happen and `ConfigureAwait(false)` isn't needed. But `.Result` still **blocks a thread-pool thread**, which leads to thread-pool starvation under load, so don't do it there either.
- **UI code:** don't use `ConfigureAwait(false)` before touching UI controls (you need to be back on the UI thread).

> Remember: never block on async code (`.Result`, `.Wait()`). Async all the way. Libraries use `ConfigureAwait(false)`.

## ValueTask
**In plain words:** `ValueTask<T>` is a cheaper alternative to `Task<T>` for methods that **usually complete synchronously** (e.g. a cache hit). `Task<T>` is a heap object; `ValueTask<T>` is a struct that can carry the result directly, avoiding the allocation.

```csharp
private readonly Dictionary<int, Menu> _cache = new();

public ValueTask<Menu> GetMenuAsync(int id)
{
    if (_cache.TryGetValue(id, out var menu))
        return ValueTask.FromResult(menu);              // 95% of calls: no allocation at all
    return new ValueTask<Menu>(LoadAndCacheAsync(id));  // rare miss: wrap a real Task
}
```

**Rules for consuming a `ValueTask`:** await it **once**. Don't await it twice, don't call `.Result` before it completes, don't await it concurrently. If you need any of that, convert with `.AsTask()`.

**Use `Task` by default**; reach for `ValueTask` only in hot paths where profiling shows allocations matter (it's used throughout ASP.NET Core and `HybridCache` internals).

### Run it: the complete program

`Main` asks for the same menu three times. The first call is a real (slow) load; the next two come from the cache, finish immediately and allocate no `Task`.

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public class MenuCache
{
    private readonly Dictionary<int, string> _cache = new();
    public int Loads { get; private set; }

    public ValueTask<string> GetMenuAsync(int id)
    {
        if (_cache.TryGetValue(id, out var menu))
            return ValueTask.FromResult(menu);               // hit: already complete, no allocation
        return new ValueTask<string>(LoadAndCacheAsync(id)); // miss: wrap a real Task
    }

    private async Task<string> LoadAndCacheAsync(int id)
    {
        await Task.Delay(100);
        Loads++;
        return _cache[id] = $"menu {id}";
    }
}

public static class Program
{
    public static async Task Main()
    {
        var cache = new MenuCache();
        for (int call = 1; call <= 3; call++)
        {
            ValueTask<string> vt = cache.GetMenuAsync(7);
            bool instant = vt.IsCompleted;                   // read the ValueTask once, then await it once
            Console.WriteLine($"call {call}: {await vt} (completed immediately? {instant})");
        }
        Console.WriteLine($"real loads: {cache.Loads}");
    }
}
```

**Output**

```text
call 1: menu 7 (completed immediately? False)
call 2: menu 7 (completed immediately? True)
call 3: menu 7 (completed immediately? True)
real loads: 1
```

> Remember: ValueTask = avoid allocations when results are often already available; consume it exactly once.

## async void, and why to avoid it
**In plain words:** An `async void` method returns **nothing the caller can await**. So:
- The caller can't know when it **finished**.
- **Exceptions can't be caught** by the caller; they're raised on the synchronization context or thread pool, and in ASP.NET Core or a console app that can **crash the whole process**.
- It's hard to test.

```csharp
// ❌ Fire-and-forget with async void
public async void SendReceipt(Order o) => await _email.SendAsync(o);   // an exception here can kill the app

// ✅ Return Task so callers can await and catch
public async Task SendReceiptAsync(Order o) => await _email.SendAsync(o);

// ❌ Also async void in disguise: an async lambda passed where an Action is expected
orders.ForEach(async o => await SendReceiptAsync(o));    // List.ForEach takes Action<T> → async void lambdas, not awaited!

// ✅
foreach (var o in orders) await SendReceiptAsync(o);
```

**The only legitimate use:** event handlers in UI apps (`async void Button_Click`), because the event signature requires `void`. Wrap their body in try/catch.

**Background work in ASP.NET Core:** don't fire-and-forget from a request. Put work on a queue processed by a `BackgroundService`, or use a message broker; otherwise it can be lost or crash the app.

### Run it: the complete program

`Main` sends receipts the wrong way (`List.ForEach` with an async lambda, which is secretly `async void`) and the right way (`foreach` with `await`). Count how many receipts were sent at the moment each version "finishes".

```csharp
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

public class ReceiptService
{
    public int Sent;                                         // updated from many continuations at once
    public async Task SendReceiptAsync(int orderId)
    {
        await Task.Delay(100);                               // "email server"
        Interlocked.Increment(ref Sent);                     // Sent++ would race when receipts finish together
    }
}

public static class Program
{
    public static async Task Main()
    {
        var orders = new List<int> { 1, 2, 3 };

        var wrong = new ReceiptService();
        orders.ForEach(async o => await wrong.SendReceiptAsync(o));   // Action<int> -> async void: nobody waits
        Console.WriteLine($"ForEach(async ...) returned; receipts sent so far: {wrong.Sent}");

        var right = new ReceiptService();
        foreach (var o in orders) await right.SendReceiptAsync(o);    // each one awaited
        Console.WriteLine($"foreach + await returned; receipts sent: {right.Sent}");

        var parallel = new ReceiptService();
        await Task.WhenAll(orders.ConvertAll(parallel.SendReceiptAsync));   // concurrent AND awaited
        Console.WriteLine($"Task.WhenAll returned; receipts sent: {parallel.Sent}");
    }
}
```

**Output**

```text
ForEach(async ...) returned; receipts sent so far: 0
foreach + await returned; receipts sent: 3
Task.WhenAll returned; receipts sent: 3
```

> Remember: return `Task`, not `void`. `async void` only for UI event handlers.

## Async streams: IAsyncEnumerable
**In plain words:** `IAsyncEnumerable<T>` is a sequence whose items arrive **asynchronously, one at a time**. You consume it with `await foreach`. It's ideal for paging through APIs or streaming rows without loading everything first.

```csharp
public async IAsyncEnumerable<Order> StreamOrdersAsync(DateOnly day,
    [EnumeratorCancellation] CancellationToken ct = default)
{
    await foreach (var order in _db.Orders.Where(o => o.Day == day).AsAsyncEnumerable().WithCancellation(ct))
        yield return order;                    // each row handed out as soon as it's read
}

await foreach (var order in StreamOrdersAsync(today, ct))
    await exporter.WriteRowAsync(order);

// ASP.NET Core streams IAsyncEnumerable results to the client as JSON
app.MapGet("/orders/export", (OrderService s, CancellationToken ct) => s.StreamOrdersAsync(DateOnly.FromDateTime(DateTime.Today), ct));
```

### Run it: the complete program

`Main` plays the CSV exporter: it receives each order as soon as the "database" produces it, instead of waiting for the whole list, and stops early through the cancellation token.

```csharp
using System;
using System.Collections.Generic;
using System.Runtime.CompilerServices;
using System.Threading;
using System.Threading.Tasks;

public record Order(int Id, decimal Total);

public class OrderService
{
    public async IAsyncEnumerable<Order> StreamOrdersAsync([EnumeratorCancellation] CancellationToken ct = default)
    {
        for (int id = 1; id <= 5; id++)
        {
            await Task.Delay(50, ct);                        // "read the next row"
            Console.WriteLine($"  db: read order {id}");
            yield return new Order(id, id * 100m);           // handed out immediately
        }
    }
}

public static class Program
{
    public static async Task Main()
    {
        var service = new OrderService();
        await foreach (var order in service.StreamOrdersAsync())
            Console.WriteLine($"export: {order.Id},{order.Total:0.00}");   // runs between reads

        using var cts = new CancellationTokenSource();
        try
        {
            await foreach (var order in service.StreamOrdersAsync(cts.Token))
            {
                Console.WriteLine($"preview: order {order.Id}");
                if (order.Id == 2) cts.Cancel();             // e.g. the user closed the page
            }
        }
        catch (OperationCanceledException)
        {
            Console.WriteLine("stream stopped early");
        }
    }
}
```

**Output**

```text
  db: read order 1
export: 1,100.00
  db: read order 2
export: 2,200.00
  db: read order 3
export: 3,300.00
  db: read order 4
export: 4,400.00
  db: read order 5
export: 5,500.00
  db: read order 1
preview: order 1
  db: read order 2
preview: order 2
stream stopped early
```

> Remember: `IAsyncEnumerable<T>` + `await foreach` = async `yield return`, for streaming results.

## Interview answers
**What does await actually do?**
If the awaited task isn't complete, `await` registers the rest of the method as a continuation on that task and returns an incomplete task to the caller, releasing the current thread instead of blocking it. When the task completes, the continuation runs, on the captured synchronization context if there is one or on a thread-pool thread otherwise, and `await` returns the result or re-throws the exception. The compiler implements this with a state machine that keeps local variables alive across the pause.

**Why can .Result deadlock?**
In environments with a single-threaded synchronization context, such as WPF, WinForms or classic ASP.NET, calling `.Result` or `.Wait()` blocks that context's thread while waiting for the task. The async method inside awaited something and wants to resume on that same context, which is blocked, so neither can proceed. The fix is async all the way (await instead of blocking), and `ConfigureAwait(false)` in library code. ASP.NET Core has no such context, but blocking still wastes thread-pool threads and can cause starvation.

**Task vs Thread?**
A `Thread` is an operating-system thread with its own stack: expensive to create and manually managed. A `Task` is an abstraction of a future result: CPU-bound tasks run on thread-pool threads, while I/O-bound tasks hold no thread at all while waiting. Tasks support results, exception propagation, cancellation, composition with `WhenAll`/`WhenAny` and `async`/`await`, so they're the default; raw threads are rarely needed.

**Does async make code faster?**
Not for an individual operation: a database call takes the same time. It improves scalability and responsiveness, because threads aren't blocked while waiting for I/O, so a server can handle many more concurrent requests and a UI stays responsive. It can make things faster overall when independent operations run concurrently with `Task.WhenAll`. For CPU-bound work, async alone doesn't help; parallelism does.

**Why avoid async void?**
The caller can't await it, so it can't know when the work finishes, and exceptions thrown inside can't be caught by the caller; they're raised on the synchronization context or thread pool and can crash the process. Return `Task` instead. The only accepted use is UI event handlers, whose signatures require `void`, ideally with a try/catch inside.

**How do you run several async calls in parallel?**
Start them all without awaiting, keeping the tasks, then `await Task.WhenAll(...)` and read their results; the total time is about that of the slowest call. Make sure they don't share non-thread-safe resources such as one `DbContext`, and for large numbers of calls limit concurrency with `Parallel.ForEachAsync` or a `SemaphoreSlim`.

**What is ConfigureAwait(false)?**
It tells an `await` not to resume on the captured synchronization context, so the continuation runs on a thread-pool thread. This avoids the classic sync-over-async deadlock and saves a little overhead, so it's recommended in general-purpose library code. ASP.NET Core apps don't have a synchronization context so it makes no difference there, and UI code must not use it before touching UI elements.
