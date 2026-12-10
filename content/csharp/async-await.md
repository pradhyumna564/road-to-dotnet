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
