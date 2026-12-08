## Singleton (and thread safety)
Exactly one instance. In ASP.NET Core, prefer `AddSingleton` in DI over hand-written singletons.

```csharp
public sealed class AppClock
{
    private static readonly Lazy<AppClock> _instance = new(() => new AppClock());   // thread-safe, lazy
    public static AppClock Instance => _instance.Value;
    private AppClock() { }
}
```

> **In real projects:** One shared configuration or connection-multiplexer (Redis) per app — in .NET usually via DI singleton lifetime.

## Factory method
Let a method decide which concrete class to create.

```csharp
public static INotifier Create(string channel) => channel switch
{
    "email" => new EmailNotifier(),
    "sms"   => new SmsNotifier(),
    _ => throw new ArgumentException(channel),
};
```

> **In real projects:** Creating the right payment provider (`Stripe`, `PayPal`) from a setting without `if` chains everywhere.

## Abstract factory
A factory for **families** of related objects (e.g. `IUiFactory` creating matching `Button` and `Checkbox` for a light or dark theme).

> **In real projects:** UI toolkits creating matching light/dark theme controls, or cloud-provider-specific storage clients.

## Builder
Build complex objects step by step.

```csharp
var req = new HttpRequestMessageBuilder().Get("/api/orders").WithHeader("X-Id", "42").WithTimeout(5).Build();
```
.NET examples: `WebApplication.CreateBuilder`, `StringBuilder`, `UriBuilder`.

> **In real projects:** `WebApplication.CreateBuilder()`, `StringBuilder` and test-data builders for complex objects.

## Prototype
Create new objects by copying an existing one — C# records' `with` expression is a built-in prototype.

> **In real projects:** Cloning a configured template order or document to create a new one quickly.

## Interview answers
- **Thread-safe singleton in C#?** `Lazy<T>` with a private constructor (above), or a `static readonly` field initialised by the CLR. In ASP.NET Core, just register it with `AddSingleton`.
