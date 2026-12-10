## Concurrency vs parallelism vs async
**In plain words:**
- **Concurrency:** dealing with **many things at once**, possibly by switching between them.
- **Parallelism:** **doing** many things **at the same instant** on several CPU cores.
- **Async:** **not waiting idly** for I/O; the thread is freed while waiting (see *async and await*).

> **Real life:** A **concurrent** cook juggles three dishes on one stove, switching between them. A **parallel** kitchen has three cooks, each on their own dish at the same time. An **async** cook puts rice on to boil and chops vegetables instead of staring at the pot.

| Kind of work | Example | Right tool |
|---|---|---|
| **I/O-bound** (waiting on network, disk, DB) | Calling 3 APIs, querying SQL | `async`/`await`, `Task.WhenAll` |
| **CPU-bound** (heavy calculation) | Resizing 1,000 images, generating reports | `Parallel.For/ForEach`, PLINQ, `Task.Run` |
| **Producer/consumer pipelines** | Orders arrive, workers process them | `Channel<T>`, `BlockingCollection` |

> Remember: async for waiting, parallel for computing. Whenever threads **share data**, you need synchronisation.

## Threads and the ThreadPool
**In plain words:** A **thread** is an independent path of execution: the CPU can run several at once (one per core) and switch between more. Creating an OS thread is **expensive** (~1 MB of stack memory, plus setup time), so .NET keeps a **ThreadPool**: a set of reusable worker threads that pick up short tasks from a queue.

> **Real life:** Hiring a new delivery rider for every order (new thread) vs keeping a pool of riders on shift who take the next order from the queue (ThreadPool). The pool is far cheaper.

```csharp
// Raw thread: rarely needed today
var t = new Thread(() => Console.WriteLine("on a dedicated thread")) { IsBackground = true };
t.Start();
t.Join();                                 // wait for it to finish

// ThreadPool via Task.Run: the normal way to run CPU work in the background
int primes = await Task.Run(() => CountPrimes(5_000_000));   // runs on a pool thread, awaited without blocking

// Thread info
Console.WriteLine(Environment.CurrentManagedThreadId);
Console.WriteLine(Environment.ProcessorCount);    // CPU cores available
```

**When to use what:**
- **`Task.Run`**: push CPU-heavy work off the UI thread (desktop apps). In ASP.NET Core, the request is already on a pool thread, so wrapping work in `Task.Run` there usually just adds overhead.
- **Dedicated `Thread`**: very long-running loops that would otherwise hog a pool thread (or `Task.Factory.StartNew(..., TaskCreationOptions.LongRunning)`). In ASP.NET Core, use a `BackgroundService` instead.
- **Thread pool starvation:** if pool threads are blocked (`.Result`, `Thread.Sleep`, sync I/O), new work queues up and the app becomes slow under load even with low CPU. The cure is async I/O.

> Remember: use the ThreadPool (via `Task`) rather than creating threads; never block pool threads.

## Race conditions
**In plain words:** A **race condition** happens when two threads use **shared data** at the same time and the result depends on **who gets there first**. The classic case: two threads both read a counter, both add one, both write back, and one increment is lost.

> **Real life:** Two cashiers both check the shelf ("1 phone left!"), both sell it, and two customers pay for one phone.

```csharp
int ordersProcessed = 0;

Parallel.For(0, 100_000, _ => ordersProcessed++);
Console.WriteLine(ordersProcessed);       // ❌ something like 73,512 — NOT 100,000

// Why: ordersProcessed++ is three steps — read, add, write.
// Thread A reads 10   Thread B reads 10   A writes 11   B writes 11  → one increment lost.
```

**Other shapes of the same bug:**
- **Check-then-act:** `if (!dict.ContainsKey(k)) dict.Add(k, v);`. Another thread can add `k` in between.
- **Non-thread-safe collections:** two threads adding to a `List<T>` can corrupt it or throw.
- **Lazy initialisation:** two threads both see `null` and both create the "singleton".

**How to prevent them (from simplest to most involved):**
1. **Don't share** mutable state: give each thread its own data and combine at the end.
2. **Make data immutable** (records, immutable collections).
3. **Atomic operations:** `Interlocked`.
4. **Thread-safe collections:** `ConcurrentDictionary`, `ConcurrentQueue`, `Channel<T>`.
5. **Locks:** `lock`, `SemaphoreSlim`.

> Remember: shared mutable data + multiple threads = race condition. Avoid sharing, or protect every access.

## lock, Monitor and Interlocked
**`lock`: only one thread at a time inside the block.**

> **Real life:** A single-person changing room with a lock. Whoever is inside locks the door; others wait outside until it's unlocked.

```csharp
public class InventoryService
{
    private readonly object _gate = new();                 // a private object used only for locking
    private readonly Dictionary<string, int> _stock = new();

    public bool TryReserve(string dish, int qty)
    {
        lock (_gate)                                         // one thread at a time
        {
            if (_stock.GetValueOrDefault(dish) < qty) return false;   // check…
            _stock[dish] -= qty;                                       // …and act, atomically together
            return true;
        }
    }
}

// .NET 9: a dedicated Lock type (faster, clearer)
private readonly Lock _lock = new();
lock (_lock) { /* ... */ }
```

**Rules for locks:**
- Lock on a **private, readonly** object. Never on `this`, a `Type` (`typeof(X)`) or a string: outside code could lock on the same thing.
- Keep the locked section **short**; no I/O, no `await` inside (the compiler forbids `await` inside `lock`).
- **Every** access to the shared data must go through the same lock, including reads.
- `lock` is shorthand for `Monitor.Enter`/`Monitor.Exit` in a try/finally; `Monitor.TryEnter(obj, timeout)` lets you give up instead of waiting forever.

**`Interlocked`: lock-free atomic operations on single variables.** Faster than `lock` for counters and flags.

```csharp
int processed = 0;
Parallel.For(0, 100_000, _ => Interlocked.Increment(ref processed));
Console.WriteLine(processed);                             // ✅ always 100,000

Interlocked.Add(ref totalPaise, 24_900);
long old = Interlocked.Exchange(ref lastOrderId, newId);  // set and return the previous value
Interlocked.CompareExchange(ref state, newValue: 1, comparand: 0);   // set to 1 only if it's currently 0
```

> Remember: `lock` protects a block of code; `Interlocked` makes single-variable updates atomic.

## SemaphoreSlim, Mutex and other primitives
**`SemaphoreSlim`: allow up to N at a time, and it works with `await`.**

> **Real life:** A restaurant with 10 tables. The host lets people in while tables are free; when all 10 are taken, the next group waits until someone leaves.

```csharp
// Limit concurrent calls to a partner API to 5
private static readonly SemaphoreSlim _throttle = new(initialCount: 5, maxCount: 5);

public async Task<Quote> GetDeliveryQuoteAsync(Order o, CancellationToken ct)
{
    await _throttle.WaitAsync(ct);                // wait (asynchronously) for a free slot
    try
    {
        return await _partnerApi.QuoteAsync(o, ct);
    }
    finally
    {
        _throttle.Release();                      // ALWAYS release, even on exceptions
    }
}

// SemaphoreSlim(1, 1) = an async-friendly lock (since 'lock' can't contain await)
private readonly SemaphoreSlim _refreshLock = new(1, 1);
public async Task RefreshTokenAsync()
{
    await _refreshLock.WaitAsync();
    try { _token = await _auth.GetNewTokenAsync(); }
    finally { _refreshLock.Release(); }
}
```

**lock vs SemaphoreSlim:**

| | `lock` | `SemaphoreSlim` |
|---|---|---|
| How many inside | Exactly 1 | Up to N (you choose) |
| `await` inside | ❌ Not allowed | ✅ `WaitAsync` |
| Re-entrant (same thread can enter again) | Yes | No |
| Speed | Fastest for short sync sections | Slightly heavier |
| Use for | Short in-memory critical sections | Async code, throttling |

**Other primitives (less common):**
- **`Mutex`**: like a lock but can work **across processes** (e.g. "only one instance of this app may run"). Slow; avoid for in-process use.
- **`ReaderWriterLockSlim`**: many readers at once **or** one writer. Useful for read-heavy shared data.
- **`ManualResetEventSlim` / `CountdownEvent` / `Barrier`**: signalling between threads ("wait until X happened").
- **`Lazy<T>`**: thread-safe lazy initialisation, which solves the double-created-singleton race for you.

**Across servers**, in-process locks don't help (each server has its own memory). Use a **distributed lock** (Redis `SET key value NX EX`, Azure Blob leases) or database constraints.

> Remember: `SemaphoreSlim` for async code and "max N at a time"; `Mutex` only across processes; distributed locks across servers.

## Deadlocks
**In plain words:** A **deadlock** happens when two (or more) threads each hold a lock the other needs, so both wait **forever**.

> **Real life:** Two cars meet on a one-lane bridge from opposite ends. Each waits for the other to reverse. Nobody moves.

```csharp
// ❌ Thread 1 locks A then B; Thread 2 locks B then A
void Transfer1() { lock (_walletA) { Thread.Sleep(10); lock (_walletB) { /* move money */ } } }
void Transfer2() { lock (_walletB) { Thread.Sleep(10); lock (_walletA) { /* move money */ } } }
// Run both at once → each holds one lock and waits for the other → deadlock
```

**How to avoid deadlocks:**
1. **Always take locks in the same order** (e.g. by wallet id: lower id first).
2. **Hold one lock at a time** where possible; keep locked sections small; don't call unknown code (callbacks, events) while holding a lock.
3. **Use timeouts** (`Monitor.TryEnter(obj, timeout)`, `WaitAsync(timeout)`) and handle failure.
4. **Don't block on async code** (`.Result`), which causes the classic async deadlock.
5. **Prefer higher-level tools** (concurrent collections, channels, immutable data) that need no manual locking.

(Databases deadlock too; SQL Server picks a victim and rolls it back. See *SQL → Transactions*.)

> Remember: deadlock = circular waiting. Consistent lock ordering + short locks + timeouts prevent it.

## Concurrent collections
Thread-safe collections in `System.Collections.Concurrent`, so you don't write locks yourself:

```csharp
// ConcurrentDictionary: the workhorse
var viewers = new ConcurrentDictionary<int, int>();          // restaurantId → people viewing now
viewers.AddOrUpdate(restaurantId, 1, (_, current) => current + 1);   // atomic
viewers.TryRemove(restaurantId, out _);
var menu = menuCache.GetOrAdd(restaurantId, id => LoadMenu(id));     // ⚠ the factory can run more than once under contention

// ConcurrentQueue / ConcurrentStack / ConcurrentBag
var pending = new ConcurrentQueue<Order>();
pending.Enqueue(order);
if (pending.TryDequeue(out var next)) Process(next);
```

| Collection | Like | Use for |
|---|---|---|
| `ConcurrentDictionary<K,V>` | Dictionary | Shared caches, counters, registries |
| `ConcurrentQueue<T>` | Queue (FIFO) | Work queues |
| `ConcurrentStack<T>` | Stack (LIFO) | Object pools |
| `ConcurrentBag<T>` | Unordered bag | Results collected from many threads |
| `BlockingCollection<T>` | Queue with blocking `Take` | Older producer/consumer code (prefer `Channel<T>`) |

> **Watch out:** each **single** operation is thread-safe, but a **sequence** of them isn't atomic: `if (!dict.ContainsKey(k)) dict[k] = v;` is still a race. Use the combined methods (`GetOrAdd`, `AddOrUpdate`, `TryAdd`).

## Parallel.For, Parallel.ForEach and PLINQ
**In plain words:** For **CPU-heavy** work on many items, `Parallel` and PLINQ split the work across all CPU cores automatically.

```csharp
// Generate 1,000 invoice PDFs using all cores
Parallel.ForEach(orders, new ParallelOptions { MaxDegreeOfParallelism = Environment.ProcessorCount },
    order => _pdf.Render(order));

// Parallel.For with a thread-safe total
long totalPaise = 0;
Parallel.For(0, orders.Count, i => Interlocked.Add(ref totalPaise, orders[i].TotalPaise));

// Async I/O work with a concurrency limit (.NET 6)
await Parallel.ForEachAsync(restaurantIds, new ParallelOptions { MaxDegreeOfParallelism = 8 },
    async (id, ct) => await _search.ReindexAsync(id, ct));

// PLINQ: add AsParallel() to a LINQ query
var heavyScores = restaurants
    .AsParallel()
    .Where(r => r.IsOpen)
    .Select(r => (r.Id, Score: ComputeRecommendationScore(r)))   // expensive CPU work
    .OrderByDescending(x => x.Score)
    .Take(20)
    .ToList();
```

**When parallelism helps:** many items × real CPU work per item, on a multi-core machine. **When it doesn't:** tiny work per item (the coordination overhead costs more), I/O-bound work (use async), or inside ASP.NET Core requests (all cores are already busy serving other requests).

> Remember: `Parallel.ForEach` / PLINQ for CPU-bound batches; `Parallel.ForEachAsync` for I/O with a concurrency cap; measure before and after.

## Channels: producer/consumer pipelines
**In plain words:** A **`Channel<T>`** is a high-performance, **async-friendly queue** connecting **producers** (who write items) and **consumers** (who read them), possibly running at different speeds. A **bounded** channel makes fast producers wait when the queue is full (**back-pressure**).

> **Real life:** The order-ticket rail in a restaurant kitchen. Waiters (producers) clip tickets on; cooks (consumers) take them off. If the rail is full, waiters wait before clipping more, so the kitchen isn't overwhelmed.

```csharp
// Register a bounded channel as a shared in-memory queue
builder.Services.AddSingleton(Channel.CreateBounded<ReceiptJob>(new BoundedChannelOptions(1_000)
{
    FullMode = BoundedChannelFullMode.Wait                   // producers wait when full
}));
builder.Services.AddHostedService<ReceiptWorker>();

// Producer: an API endpoint queues work and returns immediately
app.MapPost("/orders/{id}/receipt", async (Guid id, Channel<ReceiptJob> ch, CancellationToken ct) =>
{
    await ch.Writer.WriteAsync(new ReceiptJob(id), ct);
    return Results.Accepted();
});

// Consumer: a background service processes jobs one by one
public class ReceiptWorker(Channel<ReceiptJob> channel, IServiceScopeFactory scopes) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var job in channel.Reader.ReadAllAsync(stoppingToken))
        {
            using var scope = scopes.CreateScope();
            var sender = scope.ServiceProvider.GetRequiredService<IReceiptSender>();
            try { await sender.SendAsync(job.OrderId, stoppingToken); }
            catch (Exception ex) { /* log; maybe retry */ }
        }
    }
}
```

**Channel vs a message broker:** a channel lives **in memory, in one process**; items are lost if the app restarts. For work that must survive restarts or be shared between servers, use a broker (Service Bus, RabbitMQ).

> Remember: `Channel<T>` = async in-memory queue with back-pressure, the modern producer/consumer tool inside one app.

## Interview answers
**How do you prevent a race condition?**
First, avoid shared mutable state: give each thread its own data and combine results, or use immutable objects. When state must be shared, make every access safe: `Interlocked` for single-variable updates such as counters, concurrent collections with their atomic methods (`AddOrUpdate`, `GetOrAdd`), or a `lock` or `SemaphoreSlim` around any check-then-act sequence, with every read and write going through the same lock. Across multiple servers, use database constraints or distributed locks.

**lock vs SemaphoreSlim?**
`lock` (Monitor) allows exactly one thread into a critical section, is very fast, is re-entrant, and can't contain `await`. `SemaphoreSlim` allows up to N concurrent holders, supports asynchronous waiting with `WaitAsync`, and isn't re-entrant. I use `lock` for short synchronous sections, `SemaphoreSlim(1,1)` as an async lock, and `SemaphoreSlim(N)` to throttle concurrent operations; release it in a `finally` block.

**What is a deadlock and how do you avoid it?**
Two or more threads each hold a resource another needs and wait for each other forever. Avoid it by acquiring locks in a consistent global order, holding as few locks as possible for as short as possible, not calling external code while holding a lock, using timeouts such as `Monitor.TryEnter`, and never blocking on async code with `.Result` or `.Wait()`. Higher-level constructs such as concurrent collections and channels reduce the need for manual locks.

**When would you use Parallel.ForEach vs Task.WhenAll?**
`Parallel.ForEach` (or PLINQ) is for CPU-bound work: it partitions items across cores and blocks until done. `Task.WhenAll` is for I/O-bound async operations, which mostly wait rather than compute, so many can be in flight without using threads. For async work over a large set with a concurrency limit, `Parallel.ForEachAsync` combines both ideas.

**What is the thread pool and what is thread pool starvation?**
The thread pool is a shared set of worker threads that .NET reuses to run short work items, tasks and async continuations, avoiding the cost of creating threads. Starvation happens when pool threads are blocked, for example by `.Result`, `Thread.Sleep` or synchronous I/O, so queued work waits while the pool slowly adds threads; the app becomes unresponsive under load even with low CPU use. Using async I/O end to end prevents it.

**What are channels used for?**
`Channel<T>` is an async-friendly, thread-safe queue for producer/consumer scenarios within one process, such as an API endpoint queueing jobs for a `BackgroundService`. Bounded channels provide back-pressure by making producers wait when the queue is full, and consumers read with `await foreach` over `ReadAllAsync`. Because it's in memory, durable or cross-server work should use a message broker instead.
