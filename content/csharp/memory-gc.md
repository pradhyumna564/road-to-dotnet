## GC generations 0, 1, 2 and LOH
New objects go in **Gen 0**. Survivors move to Gen 1, then Gen 2. Young collections are cheap and frequent; Gen 2 is expensive. Objects ≥ 85 KB go to the **Large Object Heap**.

> Remember: most objects die young — that's why generations work.

> **In real projects:** A service creating many large byte arrays triggers Gen 2 collections and latency spikes.

## IDisposable and using
Unmanaged resources (files, sockets, DB connections) need explicit release.

```csharp
using var conn = new SqlConnection(cs);   // Dispose() called at end of scope
await conn.OpenAsync();
```

> **In real projects:** Forgetting to dispose SqlConnection/FileStream exhausts the connection pool under load.

## Finalizers and the dispose pattern
A finalizer (`~MyType()`) is a safety net the GC runs if you forgot to Dispose. It delays collection, so call `GC.SuppressFinalize(this)` in Dispose. Most classes only need `IDisposable`, not a finalizer.

> **In real projects:** Wrappers around native handles (image libraries, printers) need finalizers as a safety net.

## Span<T> and Memory<T>
`Span<T>` is a view over contiguous memory (array, stack, string) without copying. It's a `ref struct`, so it can't be stored on the heap or used across `await`. `Memory<T>` is the heap-friendly version.

```csharp
Span<int> nums = stackalloc int[4] { 1, 2, 3, 4 };
Span<int> middle = nums[1..3];   // no copy
```

> **In real projects:** High-performance parsers (Kestrel, JSON) slice buffers without allocating new strings.

## Memory leaks in managed code
GC frees unreachable objects only. Common leaks: event handlers never unsubscribed, static collections that only grow, caches with no limit, undisposed timers.

> **In real projects:** Static event subscriptions or an ever-growing static cache keep objects alive until the app runs out of memory.

## ArrayPool and object pooling
```csharp
var buffer = ArrayPool<byte>.Shared.Rent(4096);
try { /* use buffer */ } finally { ArrayPool<byte>.Shared.Return(buffer); }
```

> **In real projects:** Rent buffers from ArrayPool in a file-upload endpoint to avoid allocating megabytes per request.

## Interview answers
- **How does the GC decide?** It starts from roots (statics, locals, CPU registers), marks everything reachable, and reclaims the rest, compacting memory. It collects young generations most often.
- **Dispose vs Finalize?** Dispose is called by you (or `using`) deterministically. Finalize is called by the GC at an unknown time as a fallback.
- **What is Span<T> for?** Slicing and processing memory without allocations — fast parsing and buffer work.
