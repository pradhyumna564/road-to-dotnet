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

## Allocation reduction
Fewer allocations → less GC → lower latency. Use `Span<T>`, `ArrayPool`, `StringBuilder`, structs for tiny values, avoid LINQ in very hot paths, and cache reusable objects (`JsonSerializerOptions`).

## Async all the way
Don't block on async (`.Result`, `.Wait()`); it ties up thread-pool threads and causes thread-pool starvation under load.

## Response compression
```csharp
builder.Services.AddResponseCompression(o => o.EnableForHttps = true);
app.UseResponseCompression();
```

## Profiling tools
`dotnet-counters` (live CPU, GC, thread pool), `dotnet-trace` (CPU traces), `dotnet-dump` (memory), Visual Studio profiler, PerfView, Application Insights profiler in production.
