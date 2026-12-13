## How .NET manages memory
**In plain words:** When you write `new Order()`, .NET puts the object on the **managed heap**. You never free it yourself. The **garbage collector (GC)** periodically finds objects that **nothing can reach anymore** and reclaims their memory automatically.

> **Real life:** A restaurant where diners never clear their own tables. Waiters regularly walk around, and any table where nobody is sitting anymore (no one "references" it) gets cleared for the next guests. Diners just eat and leave.

**How the GC decides what's garbage (mark and sweep):**
1. It starts from the **roots**: local variables and parameters on every thread's stack, **static fields**, CPU registers, and GC handles.
2. It follows every reference from those roots, then every reference from those objects, and so on, **marking** everything it reaches as alive.
3. Everything **not** marked is unreachable, so it's garbage. The GC reclaims it and usually **compacts** the heap (slides live objects together so free space is one big block).

```text
 Roots (stack, statics)
   │
   ├──► Order#1 ──► Customer#7        ✔ reachable → kept
   │
   └──► Cart#3                        ✔ kept
        Order#2 ──► Address#9         ✘ nothing points to Order#2 → both collected
```

**Key consequence:** an object stays alive as long as **anything reachable** points to it. Memory leaks in .NET aren't "forgot to free"; they're "**accidentally still referenced**" (see below).

> Remember: the GC frees objects that are unreachable from roots (stacks, statics). You allocate; it cleans.

## GC generations: 0, 1, 2 and the LOH
**The observation behind generations:** **most objects die young.** A request's temporary strings, DTOs and lists are garbage within milliseconds; a few objects (caches, singletons) live for the whole app. So the GC splits the heap by age and checks young objects **often** and old ones **rarely**.

| Generation | Contains | Collected | Cost |
|---|---|---|---|
| **Gen 0** | Newly created objects | Very often (when its small budget fills) | Very cheap (most of it is dead) |
| **Gen 1** | Survivors of one Gen 0 collection | Less often; a buffer between young and old | Cheap |
| **Gen 2** | Long-lived objects (survived Gen 1) | Rarely ("full GC") | Expensive: scans the whole heap |
| **LOH** (Large Object Heap) | Objects **≥ 85,000 bytes** (big arrays, big strings) | Only with Gen 2 | Not compacted by default → fragmentation |
| **POH** (Pinned Object Heap, .NET 5) | Objects allocated as pinned | With Gen 2 | Avoids pinning fragmenting other heaps |

> **Real life:** A library's returns desk. Books just returned (Gen 0) are checked every hour; most go straight back to circulation. Books that have stayed on the "reference" shelf for months (Gen 2) are only audited once a year, because that's slow and they're rarely removed.

**What this means for your code:**
- **Short-lived objects are cheap.** Don't be afraid of normal allocations in request code.
- **Mid-life objects are the expensive kind:** objects that live just long enough to reach Gen 2 and then die (e.g. a cache with a 10-minute expiry) make costly full GCs happen more often.
- **Large objects** (≥ 85 KB) go straight to the LOH and trigger Gen 2 collections; repeatedly allocating big buffers (e.g. `new byte[100_000]` per request) hurts. Reuse them with `ArrayPool<T>` (below).

**Workstation vs server GC:** ASP.NET Core uses **Server GC** by default (one heap and GC thread per core: high throughput); desktop apps use **Workstation GC** (lower pauses for UI). Both use **background GC** so Gen 2 collections mostly run alongside your code.

> **Watch out:** don't call `GC.Collect()` in application code. The GC tunes itself; forcing collections usually makes performance worse.

### Run it: the complete program

`Main` asks the GC which generation an object is in: new objects start in gen 0, survivors move up one generation per collection, and a big array goes straight to the Large Object Heap (reported as gen 2).

```csharp
using System;

public static class Program
{
    public static void Main()
    {
        var order = new object();
        Console.WriteLine($"new object: gen {GC.GetGeneration(order)}");
        GC.Collect();                                            // order is still referenced: it survives
        Console.WriteLine($"after 1 collection: gen {GC.GetGeneration(order)}");
        GC.Collect();
        Console.WriteLine($"after 2 collections: gen {GC.GetGeneration(order)} (oldest)");

        var report = new byte[100_000];                          // >= 85,000 bytes -> Large Object Heap
        Console.WriteLine($"100,000-byte array: gen {GC.GetGeneration(report)} (LOH counts as gen 2)");
        Console.WriteLine($"max generation: {GC.MaxGeneration}");
        GC.KeepAlive(order);
    }
}
```

**Output**

```text
new object: gen 0
after 1 collection: gen 1
after 2 collections: gen 2 (oldest)
100,000-byte array: gen 2 (LOH counts as gen 2)
max generation: 2
```

> Remember: Gen 0 = new and cheap; Gen 2 = old and expensive; ≥ 85 KB goes to the LOH. Most objects should die young.

## IDisposable and using
**The problem:** the GC manages **memory**, but not **other resources**: database connections, file handles, network sockets, locks. Those are limited, and waiting for a GC (which might be minutes away) to release them is too slow. A connection pool with 100 connections runs out quickly if they're only freed "eventually".

**In plain words:** Classes holding such resources implement **`IDisposable`** with a **`Dispose()`** method that releases them **immediately and deterministically**. The **`using`** statement calls `Dispose()` for you when the block ends, **even if an exception is thrown**.

> **Real life:** Returning a library book. The library (GC) will eventually send reminders and collect it, but other readers are waiting now. `Dispose` is returning the book the moment you're done; `using` is a rule that automatically returns it when you leave the reading room, whatever happens.

```csharp
// using declaration (C# 8): disposed at the end of the enclosing scope
public async Task<List<Order>> ExportAsync(string path)
{
    await using var file = File.Create(path);                     // async disposal for streams
    using var connection = new SqlConnection(_connectionString);
    await connection.OpenAsync();
    // ... use them ...
}   // ← connection.Dispose() then file.DisposeAsync() run here, in reverse order, even on exceptions

// using statement with a block
using (var reader = new StreamReader("menu.csv"))
{
    var header = reader.ReadLine();
}   // ← disposed here
```

**Things to know:**
- Types that should be disposed: `DbContext`, `SqlConnection`, `Stream`/`FileStream`, `HttpResponseMessage`, `CancellationTokenSource`, `Timer`, `SemaphoreSlim`, `IServiceScope`, `Activity`.
- **`IAsyncDisposable`** + `await using` for resources whose cleanup is async (streams, `DbContext`).
- **Dependency injection disposes for you:** services registered as scoped/transient are disposed when the request scope ends. Don't manually dispose objects the container gave you.
- **`HttpClient` is the famous exception:** don't create and dispose one per request (it exhausts sockets). Use `IHttpClientFactory` / typed clients.

### Run it: the complete program

`Main` opens two resources with `using` declarations and one with a `using` block. Each resource prints when it's disposed, so you can see the reverse order and that disposal still happens when an exception is thrown.

```csharp
using System;

public sealed class Resource(string name) : IDisposable
{
    public void Use() => Console.WriteLine($"  using {name}");
    public void Dispose() => Console.WriteLine($"  disposed {name}");
}

public static class Program
{
    static void Export(bool fail)
    {
        using var file = new Resource("file");
        using var connection = new Resource("connection");
        file.Use();
        connection.Use();
        if (fail) throw new InvalidOperationException("export failed");
        Console.WriteLine("  export finished");
    }   // connection disposed, then file (reverse order)

    public static void Main()
    {
        Console.WriteLine("normal run:");
        Export(fail: false);

        Console.WriteLine("failing run:");
        try { Export(fail: true); }
        catch (InvalidOperationException e) { Console.WriteLine($"  caught: {e.Message}"); }

        Console.WriteLine("using block:");
        using (var reader = new Resource("reader"))
        {
            reader.Use();
        }
        Console.WriteLine("after the block");
    }
}
```

**Output**

```text
normal run:
  using file
  using connection
  export finished
  disposed connection
  disposed file
failing run:
  using file
  using connection
  disposed connection
  disposed file
  caught: export failed
using block:
  using reader
  disposed reader
after the block
```

> Remember: `IDisposable` releases non-memory resources right away; always wrap disposables in `using` (or let DI manage them).

## Finalizers and the dispose pattern
**In plain words:** A **finalizer** (`~ClassName()`) is a **safety net**: code the GC runs **before** reclaiming an object, to release **unmanaged** resources (raw OS handles) in case someone forgot to call `Dispose`.

**Why finalizers are costly:** an object with a finalizer survives its first collection (it goes on a finalization queue and is promoted to an older generation), the finalizer runs later on a single dedicated thread in no guaranteed order or time, and only then can the memory be freed.

**Dispose vs Finalize:**

| | `Dispose()` | Finalizer `~T()` |
|---|---|---|
| Called by | **Your code** (or `using`, or DI) | **The GC**, at an unknown time |
| When | Immediately, deterministic | Non-deterministic (maybe much later, maybe never at shutdown) |
| Cleans up | Managed **and** unmanaged resources | Unmanaged resources only (other managed objects may already be finalized) |
| Cost | Cheap | Makes objects live longer and GC slower |
| Needed in | Any class owning disposables | Almost never: only classes **directly** owning raw handles |

**The classic dispose pattern** (only when you directly own an unmanaged handle):

```csharp
public class NativeImageBuffer : IDisposable
{
    private IntPtr _handle;              // unmanaged memory from a native library
    private bool _disposed;

    public NativeImageBuffer(int size) => _handle = Marshal.AllocHGlobal(size);

    public void Dispose()
    {
        Dispose(disposing: true);
        GC.SuppressFinalize(this);       // already cleaned up: the GC can skip the finalizer
    }

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;
        if (disposing)
        {
            // free MANAGED disposables here (other IDisposable fields)
        }
        Marshal.FreeHGlobal(_handle);    // free UNMANAGED resources in both paths
        _handle = IntPtr.Zero;
        _disposed = true;
    }

    ~NativeImageBuffer() => Dispose(disposing: false);    // safety net if Dispose wasn't called
}
```

**In modern code you almost never write a finalizer.** Wrap raw handles in a **`SafeHandle`** (which has the finalizer built in), and your class just implements a simple `Dispose()` that disposes its fields:

```csharp
public sealed class ReportExporter(Stream output) : IDisposable
{
    private readonly StreamWriter _writer = new(output);
    public void Write(string line) => _writer.WriteLine(line);
    public void Dispose() => _writer.Dispose();           // just dispose what you own; no finalizer needed
}
```

### Run it: the complete program

`Main` uses one buffer correctly (`using`, so `Dispose` runs and the finalizer is skipped) and forgets to dispose another. That one is cleaned up only when the GC runs its finalizer, later and on another thread.

```csharp
using System;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;

public class NativeImageBuffer : IDisposable
{
    private IntPtr _handle;
    private bool _disposed;
    private readonly string _name;

    public NativeImageBuffer(string name, int size) { _name = name; _handle = Marshal.AllocHGlobal(size); }

    public void Dispose()
    {
        Dispose(disposing: true);
        GC.SuppressFinalize(this);                               // finalizer no longer needed
    }

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;
        Marshal.FreeHGlobal(_handle);                            // free the unmanaged memory
        _handle = IntPtr.Zero;
        _disposed = true;
        Console.WriteLine($"  {_name}: freed by {(disposing ? "Dispose()" : "the finalizer")}");
    }

    ~NativeImageBuffer() => Dispose(disposing: false);           // safety net
}

public static class Program
{
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Forget() => new NativeImageBuffer("forgotten buffer", 1024);   // never disposed

    public static void Main()
    {
        Console.WriteLine("with using:");
        using (var buffer = new NativeImageBuffer("good buffer", 1024)) { }

        Console.WriteLine("without Dispose:");
        Forget();
        Console.WriteLine("  (nothing freed yet)");
        GC.Collect();
        GC.WaitForPendingFinalizers();                           // only for the demo
        Console.WriteLine("done");
    }
}
```

**Output**

```text
with using:
  good buffer: freed by Dispose()
without Dispose:
  (nothing freed yet)
  forgotten buffer: freed by the finalizer
done
```

> Remember: Dispose = deterministic cleanup by you; finalizer = last-resort cleanup by the GC for unmanaged handles. Use `SafeHandle`, and you'll rarely need a finalizer.

## Memory leaks in managed code
**In plain words:** The GC can't free an object that is **still reachable**. A "leak" in .NET is an object you no longer need that something **still holds a reference to**, so memory grows until the app slows down or crashes with `OutOfMemoryException`.

> **Real life:** A cloakroom where tokens are never returned. The coats aren't needed anymore, but as long as the token list says they belong to someone, the attendant can't throw them away. The room fills up.

**The usual suspects:**

| Leak | Why it leaks | Fix |
|---|---|---|
| **Event subscriptions** | A long-lived publisher's event holds references to short-lived subscribers | Unsubscribe (`-=`) in `Dispose`; weak events |
| **Static collections / caches without limits** | Static fields are GC roots, so everything in them lives forever | Size limits + expiry (`IMemoryCache` with `SizeLimit`), or no statics |
| **Captured variables in long-lived lambdas** | A lambda stored in a static/singleton keeps everything it captured alive | Capture only what you need; avoid storing lambdas long-term |
| **Timers** | An active `Timer` keeps its callback target alive | Dispose timers |
| **Not disposing** | Undisposed objects can keep native memory/handles and their buffers | `using` |
| **Wrong DI lifetimes** | A singleton holding a scoped service (or `DbContext`) keeps it, and everything it tracked, alive forever ("captive dependency") | Inject `IServiceScopeFactory`; validate scopes in development |
| **EF Core tracking in long-lived contexts** | A `DbContext` remembers every entity it loaded | Short-lived contexts (per request); `AsNoTracking()` for reads |

```csharp
// ❌ Leak: every page instance subscribes to a static/singleton event and never unsubscribes
public class OrderPage
{
    public OrderPage(OrderTracker tracker) => tracker.StatusChanged += OnChanged;   // tracker lives forever
    private void OnChanged(object? s, EventArgs e) { /* ... */ }
}

// ✅ Unsubscribe when done
public sealed class OrderPage : IDisposable
{
    private readonly OrderTracker _tracker;
    public OrderPage(OrderTracker tracker) { _tracker = tracker; _tracker.StatusChanged += OnChanged; }
    private void OnChanged(object? s, EventArgs e) { }
    public void Dispose() => _tracker.StatusChanged -= OnChanged;
}
```

**How to find leaks:** watch memory over time with `dotnet-counters` (GC heap size, Gen 2 count) or Application Insights; take two memory dumps (`dotnet-gcdump`, Visual Studio diagnostic tools) and compare which object counts keep growing; then follow the **"paths to root"** to see who is holding them.

### Run it: the complete program

`Main` opens and "closes" two pages that subscribe to a long-lived tracker. A `WeakReference` checks whether the GC could free each page: the one that never unsubscribes is still alive, so it leaked.

```csharp
using System;
using System.Runtime.CompilerServices;

public class OrderTracker                                        // lives for the whole app (singleton)
{
    public event EventHandler? StatusChanged;
    public int Subscribers => StatusChanged?.GetInvocationList().Length ?? 0;
}

public class LeakyOrderPage
{
    private readonly byte[] _bigData = new byte[1_000_000];
    public LeakyOrderPage(OrderTracker tracker) => tracker.StatusChanged += OnChanged;   // never removed
    private void OnChanged(object? s, EventArgs e) { }
}

public sealed class OrderPage : IDisposable
{
    private readonly OrderTracker _tracker;
    private readonly byte[] _bigData = new byte[1_000_000];
    public OrderPage(OrderTracker tracker) { _tracker = tracker; _tracker.StatusChanged += OnChanged; }
    private void OnChanged(object? s, EventArgs e) { }
    public void Dispose() => _tracker.StatusChanged -= OnChanged;
}

public static class Program
{
    [MethodImpl(MethodImplOptions.NoInlining)]
    static WeakReference OpenAndCloseLeaky(OrderTracker t) => new(new LeakyOrderPage(t));

    [MethodImpl(MethodImplOptions.NoInlining)]
    static WeakReference OpenAndCloseFixed(OrderTracker t)
    {
        var page = new OrderPage(t);
        page.Dispose();                                          // unsubscribes
        return new WeakReference(page);
    }

    public static void Main()
    {
        var tracker = new OrderTracker();
        var leaky = OpenAndCloseLeaky(tracker);
        var fixedPage = OpenAndCloseFixed(tracker);
        GC.Collect();
        GC.WaitForPendingFinalizers();
        GC.Collect();
        Console.WriteLine($"leaky page still in memory? {leaky.IsAlive} (the tracker's event still points to it)");
        Console.WriteLine($"fixed page still in memory? {fixedPage.IsAlive}");
        Console.WriteLine($"tracker subscribers: {tracker.Subscribers}");
    }
}
```

**Output**

```text
leaky page still in memory? True (the tracker's event still points to it)
fixed page still in memory? False
tracker subscribers: 1
```

> Remember: .NET leaks = unwanted references kept alive (events, statics, caches, singletons). Find them by comparing heap snapshots.

## Span<T> and Memory<T>
**In plain words:** **`Span<T>`** is a **view** over a contiguous block of memory (part of an array, a string, a stack buffer, native memory) that you can read and slice **without copying or allocating**. **`Memory<T>`** is the same idea, but can be stored on the heap and used across `await`.

> **Real life:** Highlighting a paragraph in a document instead of photocopying it. You work with the exact same paper, just a marked section of it.

```csharp
// Parse "2026-12-11,ORD-42,1249.50" without Split or Substring (zero allocations)
static (DateOnly Day, int OrderNo, decimal Total) ParseLine(ReadOnlySpan<char> line)
{
    int c1 = line.IndexOf(',');
    var day = DateOnly.Parse(line[..c1]);
    line = line[(c1 + 1)..];

    int c2 = line.IndexOf(',');
    int orderNo = int.Parse(line[4..c2]);           // skip "ORD-"
    decimal total = decimal.Parse(line[(c2 + 1)..], CultureInfo.InvariantCulture);
    return (day, orderNo, total);
}

// stackalloc: a small temporary buffer on the stack (no GC at all)
Span<byte> buffer = stackalloc byte[256];
int written = Encoding.UTF8.GetBytes("QuickBite", buffer);

// Memory<T>: when you need to keep the slice or use it across await
async Task SendChunkAsync(Stream s, Memory<byte> chunk) => await s.WriteAsync(chunk);
```

| | `Span<T>` / `ReadOnlySpan<T>` | `Memory<T>` / `ReadOnlyMemory<T>` |
|---|---|---|
| Kind | `ref struct`: **stack only** | Regular struct: can live on the heap |
| Store in a class field | ❌ | ✅ |
| Use across `await`, in lambdas, iterators | ❌ (mostly) | ✅ |
| Speed | Fastest | Slightly slower; get a span via `.Span` |
| Use for | Synchronous parsing and processing | Async APIs, buffers you keep |

> **Watch out:** spans are a **performance** tool. Normal business code with strings and lists is fine; reach for spans in hot paths (parsers, serializers, high-volume processing) after profiling.

### Run it: the complete program

`Main` parses a CSV line with spans (no `Split`, no substrings), measures how many bytes that allocated compared with the `Split` version, and fills a `stackalloc` buffer.

```csharp
using System;
using System.Globalization;
using System.Text;

public static class Program
{
    static (DateOnly Day, int OrderNo, decimal Total) ParseLine(ReadOnlySpan<char> line)
    {
        int c1 = line.IndexOf(',');
        var day = DateOnly.Parse(line[..c1], CultureInfo.InvariantCulture);
        line = line[(c1 + 1)..];
        int c2 = line.IndexOf(',');
        int orderNo = int.Parse(line[4..c2]);                    // skip "ORD-"
        decimal total = decimal.Parse(line[(c2 + 1)..], CultureInfo.InvariantCulture);
        return (day, orderNo, total);
    }

    static (DateOnly, int, decimal) ParseWithSplit(string line)
    {
        var parts = line.Split(',');                             // new array + 3 new strings
        return (DateOnly.Parse(parts[0], CultureInfo.InvariantCulture), int.Parse(parts[1].Substring(4)), decimal.Parse(parts[2], CultureInfo.InvariantCulture));
    }

    public static void Main()
    {
        const string line = "2026-12-11,ORD-42,1249.50";
        var (day, orderNo, total) = ParseLine(line);
        Console.WriteLine($"day {day:yyyy-MM-dd}, order {orderNo}, total {total}");

        ParseLine(line); ParseWithSplit(line);                   // warm up
        long before = GC.GetAllocatedBytesForCurrentThread();
        for (int i = 0; i < 1000; i++) ParseLine(line);
        long spanBytes = GC.GetAllocatedBytesForCurrentThread() - before;
        before = GC.GetAllocatedBytesForCurrentThread();
        for (int i = 0; i < 1000; i++) ParseWithSplit(line);
        long splitBytes = GC.GetAllocatedBytesForCurrentThread() - before;
        Console.WriteLine($"1000 parses: span version allocated {spanBytes} bytes; Split version allocated more than 100 KB? {splitBytes > 100_000}");

        Span<byte> buffer = stackalloc byte[256];                // on the stack: no GC at all
        int written = Encoding.UTF8.GetBytes("QuickBite", buffer);
        Console.WriteLine($"stackalloc: wrote {written} bytes, first byte '{(char)buffer[0]}'");
    }
}
```

**Output**

```text
day 2026-12-11, order 42, total 1249.50
1000 parses: span version allocated 0 bytes; Split version allocated more than 100 KB? True
stackalloc: wrote 9 bytes, first byte 'Q'
```

> Remember: Span = zero-copy slice for synchronous hot paths; Memory = the same idea for async and storage.

## ArrayPool and object pooling
**In plain words:** Instead of allocating a big buffer for every request and throwing it away (which pressures the GC, especially the LOH), **rent** one from a shared pool and **return** it afterwards.

> **Real life:** Renting a bicycle at a station and returning it, instead of buying a new bike for every trip and leaving it on the street.

```csharp
public async Task<int> CopyWithBufferAsync(Stream source, Stream destination, CancellationToken ct)
{
    byte[] buffer = ArrayPool<byte>.Shared.Rent(81_920);      // may return a LARGER array than requested
    try
    {
        int total = 0, read;
        while ((read = await source.ReadAsync(buffer.AsMemory(0, 81_920), ct)) > 0)
        {
            await destination.WriteAsync(buffer.AsMemory(0, read), ct);
            total += read;
        }
        return total;
    }
    finally
    {
        ArrayPool<byte>.Shared.Return(buffer);                // ALWAYS return it
    }
}
```

**Rules:** always return in `finally`; never use the array after returning it; don't assume its length equals what you asked for; clear it on return (`Return(buffer, clearArray: true)`) if it held sensitive data.

**`ObjectPool<T>`** (Microsoft.Extensions.ObjectPool) does the same for expensive objects such as `StringBuilder`s. ASP.NET Core pools many things internally; `DbContext` pooling is available via `AddDbContextPool`.

### Run it: the complete program

`Main` copies a 200,000-byte "upload" through a rented buffer, then rents again to show the pool handing back a buffer instead of allocating a new one.

```csharp
using System;
using System.Buffers;
using System.IO;
using System.Threading;
using System.Threading.Tasks;

public static class Program
{
    static async Task<int> CopyWithBufferAsync(Stream source, Stream destination, CancellationToken ct)
    {
        byte[] buffer = ArrayPool<byte>.Shared.Rent(81_920);    // may be LARGER than requested
        try
        {
            Console.WriteLine($"  rented {buffer.Length} bytes (asked for 81,920)");
            int total = 0, read;
            while ((read = await source.ReadAsync(buffer.AsMemory(0, 81_920), ct)) > 0)
            {
                await destination.WriteAsync(buffer.AsMemory(0, read), ct);
                total += read;
            }
            return total;
        }
        finally
        {
            ArrayPool<byte>.Shared.Return(buffer);               // always return it
        }
    }

    public static async Task Main()
    {
        var upload = new MemoryStream(new byte[200_000]);
        var saved = new MemoryStream();
        int copied = await CopyWithBufferAsync(upload, saved, CancellationToken.None);
        Console.WriteLine($"copied {copied} bytes; destination has {saved.Length}");

        byte[] a = ArrayPool<byte>.Shared.Rent(4096);
        ArrayPool<byte>.Shared.Return(a);
        byte[] b = ArrayPool<byte>.Shared.Rent(4096);
        Console.WriteLine($"second Rent got the same array back? {ReferenceEquals(a, b)}");
        ArrayPool<byte>.Shared.Return(b);
    }
}
```

**Output**

```text
  rented 131072 bytes (asked for 81,920)
copied 200000 bytes; destination has 200000
second Rent got the same array back? True
```

> Remember: pool large or frequently allocated buffers (`ArrayPool<T>.Shared`) to reduce GC pressure; return them in `finally`.

## Interview answers
**How does the GC decide what to collect?**
It treats objects reachable from roots (local variables and parameters on thread stacks, static fields, CPU registers and GC handles) as alive, marks everything reachable by following references from them, and reclaims everything unmarked, usually compacting the heap afterwards. It's generational: new objects start in Gen 0, which is collected often and cheaply; survivors move to Gen 1 and then Gen 2, which is collected rarely because it's expensive. Objects of 85 KB or more go on the Large Object Heap, collected with Gen 2.

**Dispose vs Finalize?**
`Dispose` is called explicitly by your code, via `using` or by the DI container, to release resources deterministically and immediately: connections, file handles, and both managed and unmanaged resources. A finalizer is called by the GC at a non-deterministic time before reclaiming the object, only as a safety net for unmanaged resources; it delays collection and has a runtime cost. The dispose pattern calls `GC.SuppressFinalize` in `Dispose`; in modern code, wrapping handles in `SafeHandle` means you rarely write finalizers.

**What is Span<T> for?**
Representing a contiguous region of memory, such as part of an array, a string, a stack-allocated buffer or native memory, so you can slice and process it without copying or allocating. This enables zero-allocation parsing and formatting in hot paths. It's a stack-only `ref struct`, so it can't be stored in fields or used across `await`; `Memory<T>` covers those cases.

**Can you have a memory leak in .NET?**
Yes: the GC frees only unreachable objects, so anything still referenced stays alive. Common causes are event handlers that are never unsubscribed from long-lived publishers, static or unbounded caches, long-lived lambdas capturing large objects, undisposed timers and resources, singletons capturing scoped services, and long-lived EF Core contexts tracking many entities. They're diagnosed by comparing heap snapshots and following paths to root.

**Why should you avoid calling GC.Collect?**
The GC is self-tuning, choosing when and which generation to collect based on allocation patterns. Forcing a full collection pauses the app, promotes surviving objects into older generations so they live longer, and usually hurts performance. It's only justified in rare cases such as benchmarks or after releasing a huge one-off structure in a desktop app.

**What is the Large Object Heap?**
A separate heap for objects of 85,000 bytes or more, typically large arrays and strings. It's collected only during Gen 2 collections and isn't compacted by default, so frequently allocating large temporary objects causes expensive full collections and fragmentation. Reusing buffers with `ArrayPool<T>` or streaming data in chunks avoids that.
