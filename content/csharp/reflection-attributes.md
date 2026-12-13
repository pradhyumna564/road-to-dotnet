## What reflection is
**In plain words:** **Reflection** lets a program **look at itself while it's running**: find out what classes exist, what properties and methods they have, read their attributes, create objects and call methods **by name**, without knowing those types when the code was written.

> **Real life:** Normally you use a TV with its remote (normal code: you know the buttons). Reflection is opening the back panel and reading the circuit labels: "this board has a volume chip, this is the HDMI port", and even wiring things up by hand. Powerful, but slower and riskier than using the remote.

**You use reflection indirectly every day.** ASP.NET Core, EF Core, System.Text.Json, dependency injection, AutoMapper and test frameworks all inspect your classes at run time:
- **Model binding / JSON:** reading `CreateOrderRequest`'s properties to fill them from the request body.
- **Dependency injection:** reading a class's constructor parameters to know what to inject.
- **EF Core:** discovering entity properties and `[Key]`/`[MaxLength]` attributes to build the model.
- **Controllers and routing:** finding classes ending in `Controller` and reading `[HttpGet("...")]` attributes.
- **xUnit/NUnit:** finding methods marked `[Fact]` / `[Test]` and calling them.

> Remember: reflection = inspecting and using types at run time. Frameworks are built on it; app code rarely needs it directly.

## Type, GetType and typeof
**Everything starts with a `System.Type` object**, which describes a type: its name, base class, properties, methods, attributes and more.

```csharp
// typeof(T): the Type for a type you know at compile time
Type t1 = typeof(Order);

// obj.GetType(): the ACTUAL run-time type of an object
object payment = new UpiPayment();
Type t2 = payment.GetType();            // UpiPayment, even though the variable is typed 'object'

// From a name (e.g. read from configuration)
Type? t3 = Type.GetType("QuickBite.Payments.UpiPayment, QuickBite.Payments");

Console.WriteLine(t1.Name);             // "Order"
Console.WriteLine(t1.FullName);         // "QuickBite.Ordering.Order"
Console.WriteLine(t2.BaseType?.Name);   // "PaymentMethod"
Console.WriteLine(t2.IsClass);          // true
Console.WriteLine(typeof(IPaymentGateway).IsAssignableFrom(t2));   // does it implement the interface?

// Inspecting members
foreach (PropertyInfo p in typeof(Order).GetProperties())
    Console.WriteLine($"{p.Name}: {p.PropertyType.Name}");

MethodInfo? m = typeof(Order).GetMethod("Place");
ConstructorInfo[] ctors = typeof(Order).GetConstructors();
```

**`typeof` vs `GetType()`:** `typeof(X)` is resolved at compile time from a **type name**; `obj.GetType()` is evaluated at run time on an **object** and returns its real type (which may be a subclass). `nameof(X)` is different again: just the **name as a string**, at compile time, with no reflection.

**Doing things dynamically:**

```csharp
// Create an object from a Type
var gatewayType = Type.GetType(config["Payments:GatewayType"]!)!;
var gateway = (IPaymentGateway)Activator.CreateInstance(gatewayType)!;

// Read/write a property by name
PropertyInfo statusProp = typeof(Order).GetProperty("Status")!;
statusProp.SetValue(order, "Paid");
var status = statusProp.GetValue(order);

// Call a method by name
MethodInfo place = typeof(Order).GetMethod("Place")!;
place.Invoke(order, parameters: null);

// Find all implementations of an interface in an assembly (e.g. to register them in DI)
var handlers = typeof(Program).Assembly.GetTypes()
    .Where(t => t is { IsClass: true, IsAbstract: false } && typeof(IOrderHandler).IsAssignableFrom(t));
foreach (var h in handlers) builder.Services.AddScoped(typeof(IOrderHandler), h);
```

### Run it: the complete program

`Main` inspects types, then does the things frameworks do with reflection: creates an object from a type name (as if it came from configuration), sets a property and calls a method by name, and finds every handler class to "register".

```csharp
using System;
using System.Linq;
using System.Reflection;

namespace QuickBite
{
    public interface IPaymentGateway { string Charge(decimal amount); }
    public abstract class PaymentMethod { }
    public class UpiPayment : PaymentMethod, IPaymentGateway { public string Charge(decimal amount) => $"UPI charged {amount}"; }

    public class Order
    {
        public int Id { get; set; }
        public string Status { get; set; } = "Draft";
        public decimal Total { get; set; }
        public void Place() => Status = "Placed";
    }

    public interface IOrderHandler { }
    public class SmsHandler : IOrderHandler { }
    public class EmailHandler : IOrderHandler { }
    public abstract class BaseHandler : IOrderHandler { }

    public static class Program
    {
        public static void Main()
        {
            Type t1 = typeof(Order);
            object payment = new UpiPayment();
            Type t2 = payment.GetType();                                       // the real run-time type
            Console.WriteLine($"{t1.Name} | {t1.FullName} | {t2.Name} extends {t2.BaseType?.Name} | is a class? {t2.IsClass} | implements IPaymentGateway? {typeof(IPaymentGateway).IsAssignableFrom(t2)}");
            Console.WriteLine($"Order properties: {string.Join(", ", t1.GetProperties().Select(p => $"{p.Name}: {p.PropertyType.Name}"))}");

            string configValue = "QuickBite.UpiPayment";                       // e.g. from appsettings.json
            var gatewayType = Type.GetType(configValue)!;
            var gateway = (IPaymentGateway)Activator.CreateInstance(gatewayType)!;
            Console.WriteLine($"created from config: {gateway.Charge(640m)}");

            var order = new Order { Id = 7 };
            PropertyInfo statusProp = t1.GetProperty("Status")!;
            Console.WriteLine($"Status read by name: {statusProp.GetValue(order)}");
            t1.GetMethod("Place")!.Invoke(order, null);
            Console.WriteLine($"after Invoke(\"Place\"): {order.Status}");
            statusProp.SetValue(order, "Paid");
            Console.WriteLine($"after SetValue: {order.Status}");

            var handlers = typeof(Program).Assembly.GetTypes()
                .Where(t => t is { IsClass: true, IsAbstract: false } && typeof(IOrderHandler).IsAssignableFrom(t))
                .Select(t => t.Name).Order();
            Console.WriteLine($"handlers to register: {string.Join(", ", handlers)}");
        }
    }
}
```

**Output**

```text
Order | QuickBite.Order | UpiPayment extends PaymentMethod | is a class? True | implements IPaymentGateway? True
Order properties: Id: Int32, Status: String, Total: Decimal
created from config: UPI charged 640
Status read by name: Draft
after Invoke("Place"): Placed
after SetValue: Paid
handlers to register: EmailHandler, SmsHandler
```

> Remember: `typeof(T)` (compile time) and `obj.GetType()` (run time) give you a `Type`; from it you can list and use members dynamically.

## Attributes: labels on your code
**In plain words:** An **attribute** is a **label** (metadata) attached to a class, method, property or parameter, written in square brackets. Attributes **don't do anything by themselves**. Some other code (the compiler, a framework, your own code via reflection) **reads** them and acts accordingly.

> **Real life:** Stickers on parcels: "Fragile", "This side up", "Keep refrigerated". The sticker doesn't protect the parcel; the courier reads it and handles the parcel differently.

**Attributes you already use:**

```csharp
public class CreateOrderRequest
{
    [Required]                                    // validation (read by ASP.NET Core model validation)
    [StringLength(100)]
    public string CustomerName { get; set; } = "";

    [Range(1, 20)]
    public int Quantity { get; set; }

    [JsonPropertyName("restaurant_id")]           // read by System.Text.Json
    public int RestaurantId { get; set; }

    [JsonIgnore]
    public string? InternalNote { get; set; }
}

[ApiController]
[Route("api/orders")]
[Authorize(Roles = "Customer")]                   // read by the authorization middleware
public class OrdersController : ControllerBase
{
    [HttpPost]                                    // read by routing
    [ProducesResponseType(StatusCodes.Status201Created)]
    public IActionResult Create(CreateOrderRequest request) => Created();

    [Obsolete("Use Create instead.")]             // read by the COMPILER: warns callers
    [HttpPost("legacy")]
    public IActionResult CreateOld() => Ok();
}

public class Restaurant
{
    [Key] public int Id { get; set; }             // read by EF Core
    [MaxLength(200)] public string Name { get; set; } = "";
}
```

**Syntax notes:** the `Attribute` suffix is optional (`[Required]` = `[RequiredAttribute]`); attributes can take constructor arguments and named properties (`[Range(1, 20, ErrorMessage = "...")]`); several can be stacked or combined (`[Required, StringLength(100)]`); targets can be explicit (`[return: NotNull]`, `[assembly: InternalsVisibleTo("Tests")]`).

### Run it: the complete program

`Main` plays the framework: it runs the built-in DataAnnotations validator on a bad request (which is what ASP.NET Core model validation does) and reads the JSON and `Obsolete` attributes back with reflection.

```csharp
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Reflection;
using System.Text.Json.Serialization;

public class CreateOrderRequest
{
    [Required]
    [StringLength(100)]
    public string CustomerName { get; set; } = "";

    [Range(1, 20)]
    public int Quantity { get; set; }

    [JsonPropertyName("restaurant_id")]
    public int RestaurantId { get; set; }

    [JsonIgnore]
    public string? InternalNote { get; set; }
}

public class OrdersApi
{
    [Obsolete("Use Create instead.")]
    public void CreateOld() { }
}

public static class Program
{
    public static void Main()
    {
        var request = new CreateOrderRequest { CustomerName = "", Quantity = 50, RestaurantId = 7 };
        var errors = new List<ValidationResult>();
        bool valid = Validator.TryValidateObject(request, new ValidationContext(request), errors, validateAllProperties: true);
        Console.WriteLine($"valid? {valid}");
        foreach (var e in errors) Console.WriteLine($"  {e.ErrorMessage}");

        foreach (var p in typeof(CreateOrderRequest).GetProperties())
        {
            var jsonName = p.GetCustomAttribute<JsonPropertyNameAttribute>()?.Name;
            bool ignored = p.GetCustomAttribute<JsonIgnoreAttribute>() is not null;
            if (jsonName is not null || ignored) Console.WriteLine($"{p.Name}: {(ignored ? "left out of JSON" : $"sent as \"{jsonName}\"")}");
        }

        var obsolete = typeof(OrdersApi).GetMethod("CreateOld")!.GetCustomAttribute<ObsoleteAttribute>();
        Console.WriteLine($"CreateOld is obsolete: {obsolete?.Message}");
    }
}
```

**Output**

```text
valid? False
  The CustomerName field is required.
  The field Quantity must be between 1 and 20.
RestaurantId: sent as "restaurant_id"
InternalNote: left out of JSON
CreateOld is obsolete: Use Create instead.
```

> Remember: attributes are metadata labels; frameworks and the compiler read them to change behaviour.

## Custom attributes and reading them
**In plain words:** You can create your own attribute by inheriting from `Attribute`, then read it with reflection to drive behaviour, such as an audit log, feature flags, or masking sensitive data in logs.

```csharp
// 1. Define the attribute
[AttributeUsage(AttributeTargets.Property, AllowMultiple = false)]
public sealed class SensitiveAttribute(string mask = "****") : Attribute
{
    public string Mask { get; } = mask;
}

// 2. Use it
public class Customer
{
    public string Name { get; set; } = "";
    [Sensitive] public string Phone { get; set; } = "";
    [Sensitive("[hidden]")] public string? Email { get; set; }
}

// 3. Read it with reflection
public static class SafeLogger
{
    public static string Describe(object obj)
    {
        var parts = obj.GetType().GetProperties().Select(p =>
        {
            var sensitive = p.GetCustomAttribute<SensitiveAttribute>();      // null if not marked
            var value = sensitive is null ? p.GetValue(obj) : sensitive.Mask;
            return $"{p.Name}={value}";
        });
        return string.Join(", ", parts);
    }
}

Console.WriteLine(SafeLogger.Describe(new Customer { Name = "Priya", Phone = "9876543210", Email = "p@x.com" }));
// Name=Priya, Phone=****, Email=[hidden]
```

**`AttributeUsage`** controls where the attribute can be applied (`Class`, `Method`, `Property`…), whether it can appear multiple times, and whether subclasses inherit it.

**Attributes in ASP.NET Core you can write yourself:** action filters (`[ServiceFilter]`, custom `ActionFilterAttribute` for logging or validation), custom validation attributes (`ValidationAttribute`), and authorization policies (`[Authorize(Policy = "GoldOnly")]`).

```csharp
public sealed class IndianMobileAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext ctx) =>
        value is string s && s.Length == 10 && s.All(char.IsDigit) && s[0] >= '6'
            ? ValidationResult.Success
            : new ValidationResult("Enter a valid 10-digit Indian mobile number.");
}

public record SignupRequest([property: IndianMobile] string Phone);
```

### Run it: the complete program

`Main` logs a customer through `SafeLogger`, which reads the custom `[Sensitive]` attribute to mask values, and then validates phone numbers with the custom `[IndianMobile]` validation attribute.

```csharp
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Reflection;

[AttributeUsage(AttributeTargets.Property, AllowMultiple = false)]
public sealed class SensitiveAttribute(string mask = "****") : Attribute
{
    public string Mask { get; } = mask;
}

public class Customer
{
    public string Name { get; set; } = "";
    [Sensitive] public string Phone { get; set; } = "";
    [Sensitive("[hidden]")] public string? Email { get; set; }
}

public static class SafeLogger
{
    public static string Describe(object obj) =>
        string.Join(", ", obj.GetType().GetProperties().Select(p =>
        {
            var sensitive = p.GetCustomAttribute<SensitiveAttribute>();
            var value = sensitive is null ? p.GetValue(obj) : sensitive.Mask;
            return $"{p.Name}={value}";
        }));
}

public sealed class IndianMobileAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext ctx) =>
        value is string s && s.Length == 10 && s.All(char.IsDigit) && s[0] >= '6'
            ? ValidationResult.Success
            : new ValidationResult("Enter a valid 10-digit Indian mobile number.");
}

public class SignupRequest
{
    [IndianMobile] public string Phone { get; set; } = "";
}

public static class Program
{
    public static void Main()
    {
        Console.WriteLine(SafeLogger.Describe(new Customer { Name = "Priya", Phone = "9876543210", Email = "p@x.com" }));

        foreach (var phone in new[] { "9876543210", "12345" })
        {
            var req = new SignupRequest { Phone = phone };
            var errors = new List<ValidationResult>();
            bool ok = Validator.TryValidateObject(req, new ValidationContext(req), errors, true);
            Console.WriteLine($"{phone}: {(ok ? "valid" : errors[0].ErrorMessage)}");
        }
    }
}
```

**Output**

```text
Name=Priya, Phone=****, Email=[hidden]
9876543210: valid
12345: Enter a valid 10-digit Indian mobile number.
```

> Remember: custom attribute = class deriving from `Attribute`; read it with `GetCustomAttribute<T>()`; frameworks give you hooks (validation, filters) that use them.

## The cost of reflection, and source generators
**Reflection is slow-ish and fragile:**
- **Speed:** looking up members by name and calling `Invoke` is many times slower than a direct call. Cache `PropertyInfo`/`MethodInfo` objects, or compile delegates once, if you use reflection in hot paths.
- **No compile-time checks:** a renamed property breaks `GetProperty("Status")` only at run time. Use `nameof(Order.Status)`.
- **Trimming and Native AOT:** when publishing trimmed or **Native AOT** apps (small, fast-starting executables), the compiler removes code that looks unused. Code reached **only via reflection** may be removed, or not exist at all.
- **Encapsulation:** reflection can read private members, which bypasses the design and breaks when internals change.

**Source generators** move this work to **compile time**: a generator inspects your code while it compiles and **writes extra C# code**, so at run time there's plain, fast, trimming-safe code and no reflection.

| | Reflection | Source generators |
|---|---|---|
| When it runs | At run time, every time (or first time, then cached) | At compile time, once |
| Speed | Slower (lookups, boxing, `Invoke`) | As fast as hand-written code |
| Errors found | At run time | At compile time |
| Native AOT / trimming | Problematic | Fully compatible |
| Flexibility | Can handle types unknown until run time (plugins) | Only types visible at compile time |

**Source generators you can use today:**

```csharp
// System.Text.Json: serialization code generated at compile time
[JsonSerializable(typeof(Order))]
[JsonSerializable(typeof(List<MenuItem>))]
internal partial class AppJsonContext : JsonSerializerContext { }

var json = JsonSerializer.Serialize(order, AppJsonContext.Default.Order);

// Regex compiled to C# at build time
public static partial class Patterns
{
    [GeneratedRegex(@"^ORD-\d{6}$")]
    public static partial Regex OrderCode();
}

// High-performance logging without boxing or parsing the template at run time
public static partial class Log
{
    [LoggerMessage(Level = LogLevel.Warning, Message = "Order {OrderId} delayed by {Minutes} min")]
    public static partial void OrderDelayed(ILogger logger, Guid orderId, int minutes);
}
```

Other examples: ASP.NET Core's minimal API **Request Delegate Generator** and configuration binding generator (enabled for Native AOT), Mapperly (object mapping), and the community `[GenerateAutomaticInterface]`-style generators.

### Run it: the complete program

`Main` reads a property a million times directly and through reflection to show the cost, then uses two source generators: JSON serialization code and a regex, both written at compile time, so no reflection happens at run time.

```csharp
using System;
using System.Diagnostics;
using System.Reflection;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

public class Order
{
    public int Id { get; set; }
    public string Status { get; set; } = "";
    public decimal Total { get; set; }
}

[JsonSerializable(typeof(Order))]
internal partial class AppJsonContext : JsonSerializerContext { }   // serializer code generated at build time

public static partial class Patterns
{
    [GeneratedRegex(@"^ORD-\d{6}$")]
    public static partial Regex OrderCode();
}

public static class Program
{
    public static void Main()
    {
        var order = new Order { Id = 42, Status = "Paid", Total = 640m };
        PropertyInfo prop = typeof(Order).GetProperty(nameof(Order.Total))!;

        var sw = Stopwatch.StartNew();
        decimal direct = 0;
        for (int i = 0; i < 1_000_000; i++) direct += order.Total;
        long directMs = sw.ElapsedTicks;

        sw.Restart();
        decimal viaReflection = 0;
        for (int i = 0; i < 1_000_000; i++) viaReflection += (decimal)prop.GetValue(order)!;   // also boxes every time
        long reflectionMs = sw.ElapsedTicks;
        Console.WriteLine($"same result? {direct == viaReflection}; reflection slower? {reflectionMs > directMs}");

        string json = JsonSerializer.Serialize(order, AppJsonContext.Default.Order);
        Console.WriteLine($"source-generated JSON: {json}");
        var back = JsonSerializer.Deserialize(json, AppJsonContext.Default.Order)!;
        Console.WriteLine($"round trip: order {back.Id} is {back.Status}");

        Console.WriteLine($"ORD-000042 valid? {Patterns.OrderCode().IsMatch("ORD-000042")}, ORD-42 valid? {Patterns.OrderCode().IsMatch("ORD-42")}");
    }
}
```

**Output**

```text
same result? True; reflection slower? True
source-generated JSON: {"Id":42,"Status":"Paid","Total":640}
round trip: order 42 is Paid
ORD-000042 valid? True, ORD-42 valid? False
```

> Remember: reflection = flexible but slower and AOT-unfriendly; source generators = the same convenience, generated at compile time.

## Interview answers
**Where does ASP.NET Core use reflection?**
Throughout its startup and request pipeline: discovering controllers and reading routing attributes like `[HttpGet]` and `[Route]`; model binding and validation, which read properties and attributes like `[Required]`; System.Text.Json serialization of request and response bodies, unless source generation is used; the DI container inspecting constructors to resolve dependencies; filters and `[Authorize]` attributes; and options binding from configuration. Most of this metadata is cached at startup so per-request cost stays low, and newer source generators replace much of it for Native AOT.

**What are attributes?**
Declarative metadata attached to code elements such as classes, methods, properties and parameters, written in square brackets. They don't change behaviour by themselves; the compiler (for example `[Obsolete]`), frameworks (`[Required]`, `[HttpGet]`, `[Key]`) or your own code read them via reflection or source generators and act on them. Custom attributes derive from `System.Attribute`, with `AttributeUsage` controlling where they may be applied.

**typeof vs GetType?**
`typeof(T)` takes a type name and returns its `Type` object at compile time. `obj.GetType()` is called on an instance at run time and returns the object's actual type, which may be a derived class of the variable's declared type. `nameof` just produces the identifier as a string at compile time, without any reflection.

**What are the downsides of reflection?**
It's slower than direct calls because of member lookups, `Invoke` overhead and boxing; it bypasses compile-time checking, so renamed members break only at run time; it can break encapsulation by accessing private members; and it conflicts with trimming and Native AOT because reflected members may be removed. Mitigations are caching reflection results, compiled delegates, `nameof`, and source generators.

**What is a source generator?**
A compiler extension that inspects your code during compilation and adds new C# source files to the build. It provides the convenience of reflection-based frameworks, such as serializers, mappers, regex and logging, but with plain generated code, so it's faster at run time, catches errors at compile time, and works with trimming and Native AOT. Examples are System.Text.Json source generation, `[GeneratedRegex]` and `[LoggerMessage]`.
