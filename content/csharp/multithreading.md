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

### Run it: the complete program

`Main` runs work on a dedicated thread and on the thread pool with `Task.Run`. It prints checks rather than thread ids, because ids change from run to run.

```csharp
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

public static class Program
{
    static int CountPrimes(int limit) =>
        Enumerable.Range(2, limit - 1).Count(n => Enumerable.Range(2, (int)Math.Sqrt(n) - 1).All(d => n % d != 0));

    public static async Task Main()
    {
        int mainThread = Environment.CurrentManagedThreadId;

        bool ranElsewhere = false;
        var t = new Thread(() => ranElsewhere = Environment.CurrentManagedThreadId != mainThread) { IsBackground = true };
        t.Start();
        t.Join();                                                   // wait for it
        Console.WriteLine($"dedicated thread ran on a different thread? {ranElsewhere}");

        bool onPool = false;
        int primes = await Task.Run(() =>
        {
            onPool = Thread.CurrentThread.IsThreadPoolThread;
            return CountPrimes(100_000);                            // CPU work off the main thread
        });
        Console.WriteLine($"Task.Run used a pool thread? {onPool}; primes up to 100,000: {primes}");
        Console.WriteLine($"cores available > 0? {Environment.ProcessorCount > 0}");
    }
}
```

**Output**

```text
dedicated thread ran on a different thread? True
Task.Run used a pool thread? True; primes up to 100,000: 9592
cores available > 0? True
```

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

### Run it: the complete program

`Main` counts one million orders on many threads, five times, with a plain `++`. Because increments get lost, the total is (almost always) wrong. The next section fixes it.

```csharp
using System;
using System.Threading.Tasks;

public static class Program
{
    public static void Main()
    {
        bool lostUpdates = false;
        for (int run = 1; run <= 5; run++)
        {
            int ordersProcessed = 0;
            Parallel.For(0, 1_000_000, _ => ordersProcessed++);     // read, add, write: NOT atomic
            if (ordersProcessed != 1_000_000) lostUpdates = true;
        }
        Console.WriteLine($"expected 1,000,000 each run; were increments lost in 5 runs? {lostUpdates}");
    }
}
```

**Output**

```text
expected 1,000,000 each run; were increments lost in 5 runs? True
```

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

### Run it: the complete program

100 customers try to reserve 1 biryani each at the same moment, and there are only 30 in stock. With `lock`, exactly 30 succeed and stock never goes below zero. `Main` then shows `Interlocked` making the counter from the previous section correct.

```csharp
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

public class InventoryService
{
    private readonly Lock _gate = new();                        // .NET 9 Lock type (an object works too)
    private readonly Dictionary<string, int> _stock = new() { ["Biryani"] = 30 };

    public bool TryReserve(string dish, int qty)
    {
        lock (_gate)                                            // check + act as one step
        {
            if (_stock.GetValueOrDefault(dish) < qty) return false;
            _stock[dish] -= qty;
            return true;
        }
    }

    public int StockOf(string dish) { lock (_gate) return _stock[dish]; }
}

public static class Program
{
    public static void Main()
    {
        var inventory = new InventoryService();
        int succeeded = 0, failed = 0;
        Parallel.For(0, 100, _ =>
        {
            if (inventory.TryReserve("Biryani", 1)) Interlocked.Increment(ref succeeded);
            else Interlocked.Increment(ref failed);
        });
        Console.WriteLine($"reserved {succeeded}, refused {failed}, stock left {inventory.StockOf("Biryani")}");

        int processed = 0;
        Parallel.For(0, 1_000_000, _ => Interlocked.Increment(ref processed));
        Console.WriteLine($"Interlocked counter: {processed}");

        long totalPaise = 0;
        Interlocked.Add(ref totalPaise, 24_900);
        long lastOrderId = 41;
        long old = Interlocked.Exchange(ref lastOrderId, 42);
        int state = 0;
        int before1 = Interlocked.CompareExchange(ref state, 1, 0);   // 0 -> 1 succeeds
        int before2 = Interlocked.CompareExchange(ref state, 1, 0);   // already 1: no change
        Console.WriteLine($"Add -> {totalPaise}, Exchange returned {old} (now {lastOrderId}), CompareExchange saw {before1} then {before2}, state {state}");
    }
}
```

**Output**

```text
reserved 30, refused 70, stock left 0
Interlocked counter: 1000000
Add -> 24900, Exchange returned 41 (now 42), CompareExchange saw 0 then 1, state 1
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

### Run it: the complete program

20 quote requests arrive at once, but the partner API allows only 5 at a time. `Main` measures the most calls that were ever in flight together, then lets 10 callers race to refresh a token that should be fetched only once.

```csharp
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

public class QuoteService
{
    private static readonly SemaphoreSlim _throttle = new(initialCount: 5, maxCount: 5);
    private int _inFlight, _maxInFlight;
    public int MaxInFlight => _maxInFlight;

    public async Task<decimal> GetDeliveryQuoteAsync(int orderId)
    {
        await _throttle.WaitAsync();                             // wait for a free slot
        try
        {
            int now = Interlocked.Increment(ref _inFlight);
            InterlockedMax(ref _maxInFlight, now);
            await Task.Delay(100);                               // "partner API call"
            Interlocked.Decrement(ref _inFlight);
            return 30m + orderId;
        }
        finally
        {
            _throttle.Release();                                 // always give the slot back
        }
    }

    static void InterlockedMax(ref int target, int value)
    {
        int seen;
        while ((seen = target) < value && Interlocked.CompareExchange(ref target, value, seen) != seen) { }
    }
}

public class TokenCache
{
    private readonly SemaphoreSlim _refreshLock = new(1, 1);     // an async-friendly lock
    private string? _token;
    public int Refreshes;

    public async Task<string> GetTokenAsync()
    {
        if (_token is not null) return _token;
        await _refreshLock.WaitAsync();
        try
        {
            if (_token is null)                                  // check again inside the lock
            {
                await Task.Delay(50);                            // "call the auth server"
                Refreshes++;
                _token = "token-abc";
            }
            return _token;
        }
        finally { _refreshLock.Release(); }
    }
}

public static class Program
{
    public static async Task Main()
    {
        var quotes = new QuoteService();
        var results = await Task.WhenAll(Enumerable.Range(1, 20).Select(quotes.GetDeliveryQuoteAsync));
        Console.WriteLine($"{results.Length} quotes, most in flight at once: {quotes.MaxInFlight}");

        var cache = new TokenCache();
        var tokens = await Task.WhenAll(Enumerable.Range(0, 10).Select(_ => cache.GetTokenAsync()));
        Console.WriteLine($"10 callers got '{tokens.Distinct().Single()}', auth server called {cache.Refreshes} time");
    }
}
```

**Output**

```text
20 quotes, most in flight at once: 5
10 callers got 'token-abc', auth server called 1 time
```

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

### Run it: the complete program

`Main` makes two transfers take the wallet locks in opposite order. A `Barrier` makes sure each has its first lock before reaching for the second, so they deadlock every time. `Monitor.TryEnter` with a timeout lets the program notice instead of hanging forever. Then both transfers take the locks in the same order and finish.

```csharp
using System;
using System.Threading;
using System.Threading.Tasks;

public static class Program
{
    static readonly object WalletA = new(), WalletB = new();

    static bool Transfer(object first, object second, Barrier barrier)
    {
        lock (first)
        {
            barrier.SignalAndWait();                             // both threads now hold their first lock
            if (!Monitor.TryEnter(second, TimeSpan.FromMilliseconds(500))) return false;   // would wait forever with lock
            try { return true; }                                 // move money
            finally { Monitor.Exit(second); }
        }
    }

    public static void Main()
    {
        var barrier = new Barrier(2);
        var t1 = Task.Run(() => Transfer(WalletA, WalletB, barrier));   // A then B
        var t2 = Task.Run(() => Transfer(WalletB, WalletA, barrier));   // B then A
        Console.WriteLine($"opposite order: transfer 1 done? {t1.Result}, transfer 2 done? {t2.Result} -> deadlock");

        barrier = new Barrier(2);
        var t3 = Task.Run(() => Transfer(WalletA, WalletB, barrier));
        var t4 = Task.Run(() => { barrier.SignalAndWait(); lock (WalletA) lock (WalletB) return true; });   // same order: A then B
        Console.WriteLine($"same order:     transfer 1 done? {t3.Result}, transfer 2 done? {t4.Result}");
    }
}
```

**Output**

```text
opposite order: transfer 1 done? False, transfer 2 done? False -> deadlock
same order:     transfer 1 done? True, transfer 2 done? True
```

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
### Run it: the complete program

1,000 parallel "page views" update the viewer count with no lock and no lost updates. `Main` also shows that `GetOrAdd`'s factory may run more than once under contention, although every caller still gets the same stored value.

```csharp
using System;
using System.Collections.Concurrent;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

public static class Program
{
    public static void Main()
    {
        var viewers = new ConcurrentDictionary<int, int>();
        Parallel.For(0, 1000, i => viewers.AddOrUpdate(i % 2 == 0 ? 7 : 9, 1, (_, current) => current + 1));
        Console.WriteLine($"restaurant 7: {viewers[7]} viewers, restaurant 9: {viewers[9]} viewers");
        viewers.TryRemove(9, out var removed);
        Console.WriteLine($"TryRemove(9) removed {removed}; keys left: {string.Join(", ", viewers.Keys)}");

        var menuCache = new ConcurrentDictionary<int, string>();
        int factoryRuns = 0;
        var results = new string[50];
        Parallel.For(0, 50, i => results[i] = menuCache.GetOrAdd(7, id =>
        {
            Interlocked.Increment(ref factoryRuns);
            Thread.Sleep(20);                                    // slow load: other threads arrive meanwhile
            return $"menu {id} (load #{factoryRuns})";
        }));
        Console.WriteLine($"all 50 callers got the same value? {results.Distinct().Count() == 1}; factory ran at least once? {factoryRuns >= 1}");

        var pending = new ConcurrentQueue<int>();
        Parallel.For(1, 101, pending.Enqueue);
        int sum = 0;
        while (pending.TryDequeue(out var orderId)) sum += orderId;
        Console.WriteLine($"queued and drained 100 orders, id sum {sum}");
    }
}
```

**Output**

```text
restaurant 7: 500 viewers, restaurant 9: 500 viewers
TryRemove(9) removed 500; keys left: 7
all 50 callers got the same value? True; factory ran at least once? True
queued and drained 100 orders, id sum 5050
```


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

### Run it: the complete program

`Main` totals orders with `Parallel.For`, checks that PLINQ gives the same answer as plain LINQ, and re-indexes 12 restaurants with `Parallel.ForEachAsync` limited to 3 at a time.

```csharp
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

public static class Program
{
    static bool IsPrime(int n) => n >= 2 && Enumerable.Range(2, (int)Math.Sqrt(n) - 1).All(d => n % d != 0);

    public static async Task Main()
    {
        long[] orderPaise = Enumerable.Range(1, 1000).Select(i => (long)i * 100).ToArray();
        long totalPaise = 0;
        Parallel.For(0, orderPaise.Length, i => Interlocked.Add(ref totalPaise, orderPaise[i]));
        Console.WriteLine($"Parallel.For total: {totalPaise} paise (sequential: {orderPaise.Sum()})");

        int sequential = Enumerable.Range(1, 200_000).Count(IsPrime);
        int parallel = Enumerable.Range(1, 200_000).AsParallel().Count(IsPrime);
        var top3 = Enumerable.Range(1, 200_000).AsParallel().Where(IsPrime).OrderByDescending(n => n).Take(3);
        Console.WriteLine($"PLINQ primes: {parallel} (same as LINQ? {parallel == sequential}); largest three: {string.Join(", ", top3)}");

        int inFlight = 0, maxInFlight = 0, done = 0;
        await Parallel.ForEachAsync(Enumerable.Range(1, 12), new ParallelOptions { MaxDegreeOfParallelism = 3 }, async (id, ct) =>
        {
            int now = Interlocked.Increment(ref inFlight);
            lock (typeof(Program)) maxInFlight = Math.Max(maxInFlight, now);
            await Task.Delay(50, ct);                            // "reindex restaurant id"
            Interlocked.Decrement(ref inFlight);
            Interlocked.Increment(ref done);
        });
        Console.WriteLine($"ForEachAsync reindexed {done} restaurants, never more than {maxInFlight} at once");
    }
}
```

**Output**

```text
Parallel.For total: 50050000 paise (sequential: 50050000)
PLINQ primes: 17984 (same as LINQ? True); largest three: 199999, 199967, 199961
ForEachAsync reindexed 12 restaurants, never more than 3 at once
```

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

### Run it: the complete program

`Main` plays both sides without ASP.NET: a producer task queues 6 receipt jobs into a bounded channel that holds only 2 (so it has to wait), while a consumer task sends them one by one, in order.

```csharp
using System;
using System.Threading.Channels;
using System.Threading.Tasks;

public record ReceiptJob(int OrderId);

public static class Program
{
    public static async Task Main()
    {
        var channel = Channel.CreateBounded<ReceiptJob>(new BoundedChannelOptions(2)
        {
            FullMode = BoundedChannelFullMode.Wait                // producer waits when 2 jobs are queued
        });

        var producer = Task.Run(async () =>
        {
            for (int id = 1; id <= 6; id++)
                await channel.Writer.WriteAsync(new ReceiptJob(id));   // like the POST endpoint
            channel.Writer.Complete();                                   // no more jobs
        });

        int sent = 0;
        var consumer = Task.Run(async () =>
        {
            await foreach (var job in channel.Reader.ReadAllAsync())     // like the BackgroundService
            {
                await Task.Delay(30);                                    // "send the email"
                Console.WriteLine($"receipt sent for order {job.OrderId}");
                sent++;
            }
        });

        await Task.WhenAll(producer, consumer);
        Console.WriteLine($"all done: {sent} receipts");
    }
}
```

**Output**

```text
receipt sent for order 1
receipt sent for order 2
receipt sent for order 3
receipt sent for order 4
receipt sent for order 5
receipt sent for order 6
all done: 6 receipts
```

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
