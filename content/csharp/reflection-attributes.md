## Type, GetType, typeof
```csharp
Type t1 = typeof(string);          // from a type name
Type t2 = "hi".GetType();          // from an instance
foreach (var p in typeof(Order).GetProperties()) Console.WriteLine(p.Name);
```

## Reading attributes
```csharp
var attr = typeof(OrdersController).GetCustomAttribute<RouteAttribute>();
Console.WriteLine(attr?.Template);
```

## Custom attributes
```csharp
[AttributeUsage(AttributeTargets.Property)]
public class MaskAttribute : Attribute { }
public class User { [Mask] public string Pan { get; set; } = ""; }
```

## Source generators vs reflection
Reflection inspects types at runtime (flexible, slower, not AOT-friendly). Source generators write code at compile time (fast, AOT-friendly). `System.Text.Json` and regex both support source generation.

## Interview answers
- **Where does ASP.NET Core use reflection?** Discovering controllers and actions, model binding, reading `[Route]`/`[Authorize]` attributes, and DI constructor resolution.
