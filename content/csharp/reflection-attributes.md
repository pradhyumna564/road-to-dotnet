## Type, GetType, typeof
```csharp
Type t1 = typeof(string);          // from a type name
Type t2 = "hi".GetType();          // from an instance
foreach (var p in typeof(Order).GetProperties()) Console.WriteLine(p.Name);
```

> **In real projects:** DI containers and serializers inspect types at runtime to build objects.

## Reading attributes
```csharp
var attr = typeof(OrdersController).GetCustomAttribute<RouteAttribute>();
Console.WriteLine(attr?.Template);
```

> **In real projects:** ASP.NET Core reads `[Authorize]`, `[HttpGet]` and `[Required]` attributes to route, secure and validate requests.

## Custom attributes
```csharp
[AttributeUsage(AttributeTargets.Property)]
public class MaskAttribute : Attribute { }
public class User { [Mask] public string Pan { get; set; } = ""; }
```

> **In real projects:** An `[AuditLog]` attribute marks actions that must be recorded by a filter.

## Source generators vs reflection
Reflection inspects types at runtime (flexible, slower, not AOT-friendly). Source generators write code at compile time (fast, AOT-friendly). `System.Text.Json` and regex both support source generation.

> **In real projects:** System.Text.Json source generation and the logging generator remove reflection for faster startup and AOT.

## Interview answers
- **Where does ASP.NET Core use reflection?** Discovering controllers and actions, model binding, reading `[Route]`/`[Authorize]` attributes, and DI constructor resolution.
