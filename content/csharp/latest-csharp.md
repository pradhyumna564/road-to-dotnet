## Primary constructors
```csharp
public class OrderService(IOrderRepo repo, ILogger<OrderService> log)
{
    public Order? Get(int id) { log.LogInformation("Get {Id}", id); return repo.Find(id); }
}
```

## Collection expressions
```csharp
int[] a = [1, 2, 3];
List<string> names = ["Asha", "Ravi"];
int[] all = [..a, 4, 5];   // spread
```

## Raw string literals
```csharp
var json = """
    { "name": "Asha", "path": "C:\temp" }
    """;
```

## File-scoped types
`file class Helper { }` is visible only in that file — good for generator code.

## params collections
C# 13: `params` works with any collection type, e.g. `void Log(params ReadOnlySpan<string> parts)`, avoiding array allocation.

## field keyword and extension members
C# 14 adds the `field` keyword (access the auto-property's hidden field inside an accessor) and **extension members** — extension properties and static extension methods, not only extension methods.

```csharp
public string Name { get; set => field = value.Trim(); }
```

## Interview answers
- **Three recent features you use?** Primary constructors (cleaner DI), collection expressions (`[1, 2, 3]`), and records with `required`/`init` for DTOs — plus file-scoped namespaces and raw strings for JSON in tests.
