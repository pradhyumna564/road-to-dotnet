## BenchmarkDotNet
Measure, don't guess.

```csharp
[MemoryDiagnoser]
public class StringBench
{
    [Benchmark] public string Concat() { var s = ""; for (int i = 0; i < 100; i++) s += i; return s; }
    [Benchmark] public string Builder() { var sb = new StringBuilder(); for (int i = 0; i < 100; i++) sb.Append(i); return sb.ToString(); }
}
// dotnet run -c Release
```

> **In real projects:** Proving that a new JSON parsing approach is 3× faster before merging it.

## Allocation reduction
Fewer allocations → less GC → lower latency. Use `Span<T>`, `ArrayPool`, `StringBuilder`, structs for tiny values, avoid LINQ in very hot paths, and cache reusable objects (`JsonSerializerOptions`).

> **In real projects:** Cutting allocations in a hot endpoint reduced GC pauses and p99 latency.

## Async all the way
Don't block on async (`.Result`, `.Wait()`); it ties up thread-pool threads and causes thread-pool starvation under load.

> **In real projects:** One `.Result` deep in a library caused thread-pool starvation on Black Friday.

## Response compression
```csharp
builder.Services.AddResponseCompression(o => o.EnableForHttps = true);
app.UseResponseCompression();
```

> **In real projects:** Compressing large JSON responses saves bandwidth for mobile users.

## Profiling tools
`dotnet-counters` (live CPU, GC, thread pool), `dotnet-trace` (CPU traces), `dotnet-dump` (memory), Visual Studio profiler, PerfView, Application Insights profiler in production.

> **In real projects:** dotnet-counters and dotnet-trace find the CPU hotspot in a production-like environment.
