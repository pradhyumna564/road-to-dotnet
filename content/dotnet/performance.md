## Measure first
**In plain words:** The first rule of performance: **don't guess, measure**. Most code is fast enough, and the slow part is rarely where you expect. In web APIs it's usually the **database** or **network calls**, not your C# loops. Find the real bottleneck with numbers, fix that one thing, and measure again.

> **Real life:** If deliveries are late, you don't buy faster scooters first. You time each step (cooking, packing, waiting for a rider, the ride) and find that orders wait 15 minutes for a rider. Fix that.

```text
 1. Define the goal          "p95 of GET /menu under 200 ms at 500 requests/s"
 2. Measure                  load test (k6, NBomber) + traces + metrics
 3. Find the bottleneck      a trace shows 180 ms of the 220 ms is one SQL query
 4. Fix that one thing       add an index / projection / cache
 5. Measure again            p95 = 45 ms ✅  → stop, or move to the next bottleneck
```

Where API time usually goes, from biggest to smallest:

| Usually biggest | Typical fixes |
|---|---|
| Database (slow queries, N+1, missing indexes, too much data) | Indexes, projections, AsNoTracking, paging, fixing N+1 |
| Network calls to other services | Caching, parallel calls, timeouts, fewer chatty calls |
| Serialisation of large payloads | Smaller DTOs, paging, compression |
| Allocations and GC pressure in hot paths | Pooling, spans, avoiding LINQ in tight loops |
| Raw CPU work in your code | Better algorithms |

> Remember: set a target, measure, fix the biggest bottleneck, measure again; it's usually the database or the network.

## Percentiles, not averages
**In plain words:** "Average response time 80 ms" can hide the fact that **1 in 100 users waits 3 seconds**. Measure **percentiles**: **p50** (half of requests are faster than this), **p95**, **p99** (the slowest 1% start here). Users notice the slow tail.

| Metric | Means | Example |
|---|---|---|
| p50 (median) | Typical request | 60 ms |
| p95 | 95% are faster than this | 210 ms |
| p99 | Worst 1% start here | 1,400 ms ← investigate this |
| Throughput | Requests per second handled | 850 req/s |
| Error rate | % failed | 0.2% |

> Remember: track p95/p99 latency, throughput and error rate, not averages.

## BenchmarkDotNet: measuring small pieces of code
**In plain words:** To compare two ways of writing a **method**, use **BenchmarkDotNet**. It handles warm-up, JIT effects, many iterations and statistics, and reports **time and memory allocated** per call. Timing with a `Stopwatch` around one call gives misleading numbers.

```csharp
// dotnet new console; dotnet add package BenchmarkDotNet; run with: dotnet run -c Release
[MemoryDiagnoser]                                     // also report allocations
public class OrderCodeBenchmarks
{
    private readonly int[] _ids = Enumerable.Range(1, 1000).ToArray();

    [Benchmark(Baseline = true)]
    public string Concat()
    {
        var s = "";
        foreach (var id in _ids) s += id + ",";         // creates a new string every time
        return s;
    }

    [Benchmark]
    public string Builder()
    {
        var sb = new StringBuilder();
        foreach (var id in _ids) sb.Append(id).Append(',');
        return sb.ToString();
    }

    [Benchmark]
    public string Join() => string.Join(',', _ids);
}

BenchmarkRunner.Run<OrderCodeBenchmarks>();
```

```text
| Method  | Mean       | Ratio | Allocated  |
|-------- |-----------:|------:|-----------:|
| Concat  | 412.30 μs  | 1.00  | 3,925.6 KB |
| Builder |   9.85 μs  | 0.02  |    17.2 KB |
| Join    |   8.10 μs  | 0.02  |     9.1 KB |
(illustrative numbers: run it on your machine)
```

> **Watch out:** Always benchmark in **Release** mode, and only optimise code that profiling shows is **hot**. Making a method that runs once per request 2× faster rarely matters next to a 50 ms database query.

> Remember: BenchmarkDotNet + [MemoryDiagnoser] in Release mode for micro-level comparisons.

## Reducing allocations
**In plain words:** Every `new` object, string or array is an **allocation** that the **garbage collector** later has to clean up. In hot code (run thousands of times per second), lots of short-lived garbage means more GC pauses and higher latency. .NET gives you tools to **allocate less**.

| Technique | Instead of | Use |
|---|---|---|
| `StringBuilder` / `string.Join` / interpolation handlers | `s += x` in loops | Builds the string once |
| `Span<T>` / `ReadOnlySpan<char>` | `Substring`, `Split` creating new strings | Slices without copying |
| `ArrayPool<T>.Shared` | `new byte[81920]` per request | Rent and return buffers |
| Pre-size collections | `new List<T>()` that grows 10 times | `new List<T>(expectedCount)` |
| `static readonly` / caching | Re-creating the same objects (`JsonSerializerOptions`, `Regex`) per call | Create once, reuse |
| Source generators | Reflection at run time (JSON, regex, logging) | `[JsonSerializable]`, `[GeneratedRegex]`, `[LoggerMessage]` |
| `struct` / `record struct` for tiny values | Small classes created in huge numbers | Value types (no GC object) |

```csharp
// Parse "PUNE-1042" without allocating substrings
static int ParseOrderNumber(ReadOnlySpan<char> code)
{
    int dash = code.IndexOf('-');
    return int.Parse(code[(dash + 1)..]);               // slice of the original, no new string
}

// Reuse a buffer instead of allocating 80 KB for every upload
byte[] buffer = ArrayPool<byte>.Shared.Rent(81920);
try { /* read the stream into buffer */ }
finally { ArrayPool<byte>.Shared.Return(buffer); }

// Create expensive objects once
private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
[GeneratedRegex(@"^\d{6}$")] private static partial Regex PinCode();
```

> Remember: in hot paths, allocate less (spans, pooling, pre-sizing, reuse, source generators); everywhere else, readability wins.

## Async all the way
**In plain words:** ASP.NET Core serves many requests with a **small pool of threads**. While a request **awaits** the database or an HTTP call, its thread goes back to the pool to serve someone else. If code **blocks** instead (`.Result`, `.Wait()`, `Thread.Sleep`), that thread sits idle and holds on, and under load the pool runs dry: **thread pool starvation**. Every request slows down, even simple ones.

```csharp
// ❌ Blocking: holds a thread for the whole database call
app.MapGet("/menu/{id:int}", (int id, QuickBiteDb db) =>
    db.MenuItems.Where(m => m.RestaurantId == id).ToListAsync().Result);

// ✅ Async: the thread is free while waiting
app.MapGet("/menu/{id:int}", async (int id, QuickBiteDb db, CancellationToken ct) =>
    await db.MenuItems.Where(m => m.RestaurantId == id).ToListAsync(ct));

// ✅ Independent calls in parallel (on separate services or contexts, not one DbContext)
var etaTask = maps.GetEtaAsync(orderId, ct);
var offersTask = offers.GetForCustomerAsync(customerId, ct);
await Task.WhenAll(etaTask, offersTask);                 // total time ≈ the slower one, not the sum
```

| Do | Don't |
|---|---|
| `await` all I/O (database, HTTP, files, Redis) | `.Result`, `.Wait()`, `GetAwaiter().GetResult()` in request code |
| Pass `CancellationToken` down | `Task.Run` just to "make it async" in ASP.NET Core |
| `Task.WhenAll` for independent calls | `async void` (except event handlers) |
| Use async APIs (`ToListAsync`, `ReadAsync`) | Sync I/O (`File.ReadAllText`, `.ToList()` on EF queries) in hot paths |

> **Watch out:** Symptoms of thread pool starvation: latency climbs sharply under load while CPU stays **low**, and the thread count keeps growing. `dotnet-counters` shows a growing "ThreadPool Queue Length".

> Remember: async all the way down; never block on async code; pass cancellation tokens; parallelise independent I/O.

## Response compression and payload size
**In plain words:** Smaller responses travel faster, especially on mobile networks. **Compression** (Brotli/Gzip) shrinks JSON by 70–90%. Better still, **send less**: return only the fields needed, page lists, and avoid repeating huge nested objects.

```csharp
builder.Services.AddResponseCompression(o =>
{
    o.EnableForHttps = true;                                     // see the BREACH note below
    o.Providers.Add<BrotliCompressionProvider>();
    o.Providers.Add<GzipCompressionProvider>();
});
builder.Services.Configure<BrotliCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);

var app = builder.Build();
app.UseResponseCompression();                                    // early in the pipeline
```

```text
 GET /restaurants/7/menu   (120 items)
   uncompressed JSON   58 KB
   gzip                 9 KB
   brotli               7 KB
```

> **Watch out:** In production, compression is often done by the **reverse proxy or CDN** (Nginx, Azure Front Door), which is more efficient. Compressing responses over HTTPS that mix secrets with attacker-controlled input can enable the BREACH attack, so don't compress pages containing tokens next to reflected user input.

> Remember: compress text responses (Brotli first), but the biggest win is sending less data.

## Other high-impact settings
| Setting | Why |
|---|---|
| Server GC (default for ASP.NET Core) and **DATAS** (.NET 9+ dynamic heap sizing) | Throughput and memory scale with load |
| **Output caching / HybridCache** | Skip work entirely for repeated requests |
| **ReadyToRun / Native AOT** | Faster startup (serverless, scale-out events) |
| **Kestrel limits** (`MaxRequestBodySize`, timeouts) | Protect against huge or slow requests |
| **Connection pooling** (on by default with SQL Server and HttpClientFactory) | Don't pay connection setup per request |
| Keep .NET up to date | Every release brings large free performance gains |

## Profiling tools
**In plain words:** **Profilers** show where time and memory actually go in a running app. Use them when metrics show a problem but you don't know the cause.

| Tool | Shows | When |
|---|---|---|
| `dotnet-counters` | Live CPU, GC, allocation rate, thread pool, requests/s | First look at a running app (even in production) |
| `dotnet-trace` | CPU samples and events → open in PerfView / Visual Studio / speedscope | Where is CPU time spent? |
| `dotnet-dump` / `dotnet-gcdump` | Memory snapshot: which objects fill the heap | Memory leaks, high memory |
| Visual Studio Profiler / JetBrains dotTrace & dotMemory | Rich UI for CPU and memory analysis | Development deep dives |
| OpenTelemetry traces (App Insights, Jaeger, Aspire dashboard) | Time per span across services | Which **call** is slow in production |
| SQL Server Query Store / execution plans | Slow queries, missing indexes | Database bottlenecks |
| k6 / NBomber / Azure Load Testing | Behaviour under realistic load | Before launch and big events |

```text
dotnet tool install -g dotnet-counters
dotnet-counters monitor -n QuickBite.Api --counters System.Runtime,Microsoft.AspNetCore.Hosting
   CPU Usage (%)                          38
   GC Heap Size (MB)                     412
   Allocation Rate (B / 1 sec)       180,000,000   ← lots of garbage: investigate
   ThreadPool Queue Length                 0
   Requests / sec                        860
```

> Remember: counters for a quick health view, traces for "where is the time", dumps for "where is the memory", load tests to prove it.

## Interview answers
**How do you approach a slow API endpoint?**
First I reproduce and measure it: look at p95/p99 latency in metrics and distributed traces to see which span takes the time. That's usually the database or an external call. For database issues I check the generated SQL and execution plan, then fix N+1 queries, add indexes, use projections and AsNoTracking, and page results. For external calls I add caching, parallelise independent calls, and set timeouts. Only then do I look at code-level CPU or allocations with profilers (dotnet-trace, dotnet-counters) and BenchmarkDotNet. After each change I re-measure under load.

**What is thread pool starvation?**
When request threads are blocked synchronously (`.Result`, `.Wait()`, sync I/O) instead of awaiting, they can't serve other requests. Under load the thread pool runs out of free threads and injects new ones only slowly, so latency rises sharply while CPU stays low. The fix is async all the way down and never blocking on async code.

**Why measure allocations?**
Each allocation adds work for the garbage collector. High allocation rates in hot paths cause more frequent GCs, which cost CPU and add latency pauses. Tools like BenchmarkDotNet's MemoryDiagnoser and dotnet-counters' allocation rate reveal them, and spans, pooling, reuse and source generators reduce them.
