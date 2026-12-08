## Thread and ThreadPool
```csharp
var t = new Thread(() => Console.WriteLine("worker")); t.Start(); t.Join();
ThreadPool.QueueUserWorkItem(_ => Console.WriteLine("pooled"));
await Task.Run(() => HeavyCpuWork());   // preferred: thread pool via Task
```

## lock, Monitor, Interlocked
```csharp
private readonly object _gate = new();
private int _count;
void Inc() { lock (_gate) { _count++; } }        // one thread at a time
void IncFast() => Interlocked.Increment(ref _count); // atomic, no lock
```

## SemaphoreSlim, Mutex
`SemaphoreSlim` limits how many can enter at once, and supports `await`. `Mutex` works across processes.

```csharp
var gate = new SemaphoreSlim(3);         // max 3 concurrent calls
await gate.WaitAsync();
try { await CallApiAsync(); } finally { gate.Release(); }
```

## Concurrent collections
```csharp
var cache = new ConcurrentDictionary<string, int>();
cache.AddOrUpdate("hits", 1, (_, old) => old + 1);
```

## Parallel.For and PLINQ
```csharp
Parallel.For(0, 100, i => Process(i));
var squares = nums.AsParallel().Select(n => n * n).ToList();
```
Use for CPU-bound work only.

## Race conditions and deadlocks
- **Race condition**: result depends on thread timing (`_count++` isn't atomic).
- **Deadlock**: two threads each hold a lock the other needs. Avoid by always taking locks in the same order and keeping them short.

## Channels
`System.Threading.Channels` is an async producer/consumer queue.

```csharp
var ch = Channel.CreateUnbounded<int>();
_ = Task.Run(async () => { for (int i = 0; i < 3; i++) await ch.Writer.WriteAsync(i); ch.Writer.Complete(); });
await foreach (var x in ch.Reader.ReadAllAsync()) Console.WriteLine(x);
```

## Interview answers
- **Prevent a race condition?** Protect shared state with `lock`/`Interlocked`, use concurrent collections, or avoid shared mutable state (immutability, message passing).
- **lock vs SemaphoreSlim?** `lock` allows one thread and can't contain `await`. SemaphoreSlim allows N at once and supports `WaitAsync`, so it works in async code.
