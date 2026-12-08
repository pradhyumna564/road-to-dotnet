## Task and Task<T>
A `Task` represents work that will finish later. `Task<T>` will produce a value.

```csharp
async Task<string> GetPageAsync(HttpClient http) => await http.GetStringAsync("https://example.com");
```

## How async/await works (state machine)
The compiler rewrites an `async` method into a state machine. At `await`, if the task isn't finished, the method returns to the caller and the thread is freed. When the task completes, the method resumes from that point.

> Remember: await frees the thread; it does not create a new one.

## Task.WhenAll, WhenAny
```csharp
var t1 = http.GetStringAsync(url1);
var t2 = http.GetStringAsync(url2);
string[] both = await Task.WhenAll(t1, t2);   // run in parallel, wait for both
var first = await Task.WhenAny(t1, t2);        // whichever finishes first
```

## CancellationToken
```csharp
app.MapGet("/report", async (CancellationToken ct) =>
{
    await Task.Delay(5000, ct);   // stops if the client disconnects
    return "done";
});
```

## ConfigureAwait and deadlocks
Blocking on async code (`.Result`, `.Wait()`) in an app with a synchronization context (WinForms, old ASP.NET) can deadlock: the blocked thread is the one the continuation needs. Fix: async all the way. In libraries, `ConfigureAwait(false)` avoids resuming on the captured context. ASP.NET Core has no sync context, but blocking still wastes threads.

## ValueTask
`ValueTask<T>` avoids allocating a Task when the result is often available synchronously (e.g. from a cache). Await it only once.

## async void and why to avoid it
`async void` can't be awaited and its exceptions crash the process. Only use it for event handlers; otherwise return `Task`.

## IAsyncEnumerable
```csharp
async IAsyncEnumerable<int> CountAsync()
{
    for (int i = 0; i < 3; i++) { await Task.Delay(100); yield return i; }
}
await foreach (var n in CountAsync()) Console.WriteLine(n);
```

## Interview answers
- **What does await do?** If the awaited task isn't done, it registers the rest of the method as a continuation and returns to the caller, freeing the thread. When the task completes, execution resumes after the await.
- **Why can .Result deadlock?** It blocks the thread waiting for the task, while the task's continuation is waiting to run on that same (captured) context — both wait forever.
- **Task vs Thread?** A Thread is an OS thread. A Task is a unit of work that usually runs on thread-pool threads — or, for I/O, uses no thread while waiting.
