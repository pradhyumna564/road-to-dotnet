## What is a design pattern?
A **design pattern** is a proven, named solution to a problem that keeps coming up when you write code. It isn't a library you install; it's a **shape** your classes can take. Developers gave these shapes names so they can talk quickly: saying "let's put a factory here" tells the whole team what you mean in four words.

> **Real life:** Think of standard building plans. Every architect knows what a "staircase" or a "fire exit" looks like. They don't reinvent them for each building, and when one says "add a fire exit here", everyone understands. Design patterns are the fire exits and staircases of code.

There are 23 classic patterns (from the 1994 "Gang of Four" book), grouped into three families:

| Family | The question it answers | Patterns in this course |
|---|---|---|
| **Creational** (this lesson) | *How* should objects be created? | Singleton, Factory Method, Abstract Factory, Builder, Prototype |
| **Structural** | How do objects *fit together* into bigger structures? | Adapter, Decorator, Facade, Proxy, Composite |
| **Behavioral** | How do objects *talk to each other* and share work? | Strategy, Observer, Command, Mediator, Chain of Responsibility, State, Template Method |

**Why creational patterns exist.** Writing `new EmailSender()` looks harmless. But every `new` glues your code to one specific class. If you write `new EmailSender()` in 40 places and later need SMS too, you have to change 40 places. Creational patterns move the "which class, how to build it" decision into **one place**, so the rest of the code just asks for "something that sends notifications".

**The running example.** All examples in the design-pattern lessons use one imaginary app, **QuickBite**, a food-delivery app with customers, restaurants, orders, payments and notifications. Seeing every pattern solve a problem in the same app makes it easier to remember where each one fits.

> Remember: a pattern is a **tool for a specific problem**, not a goal. If the problem isn't there, the pattern only adds classes.

## 1. Singleton — "exactly one, shared by everyone"
**In plain words:** A class that allows **only one object** of itself to exist, and gives everyone the same way to reach that one object.

> **Real life:** A country has one president at a time. Anyone who needs "the president" gets the same person; nobody can create a second one.

**The problem in QuickBite.** The app reads its settings (API keys, delivery radius, tax rate) from a file. If every class did `new AppSettings()`, the file would be read hundreds of times, and if one class changed a setting, others wouldn't see the change. You want **one** settings object, created once, used by everyone.

**The fix:** make the constructor `private` (so nobody outside can call `new`), keep the single instance in a `static` field, and expose it through a static property.

```csharp
public sealed class AppSettings                      // sealed: nobody can subclass and make a second one
{
    // Lazy<T> creates the object on first use and is thread-safe by default
    private static readonly Lazy<AppSettings> _instance = new(() => new AppSettings());
    public static AppSettings Instance => _instance.Value;

    public decimal TaxRate { get; private set; }
    public int DeliveryRadiusKm { get; private set; }

    private AppSettings()                            // private: `new AppSettings()` won't compile outside
    {
        TaxRate = 0.05m;                             // imagine this is read from a file once
        DeliveryRadiusKm = 8;
    }
}

// anywhere in the app:
var tax = AppSettings.Instance.TaxRate;              // always the same object
```

```java
public final class AppSettings {
    private AppSettings() {                          // private constructor
        taxRate = 0.05; deliveryRadiusKm = 8;        // read from a file once
    }
    // "holder" idiom: the JVM creates INSTANCE the first time Holder is used, and it's thread-safe
    private static class Holder { static final AppSettings INSTANCE = new AppSettings(); }
    public static AppSettings getInstance() { return Holder.INSTANCE; }

    private final double taxRate;
    private final int deliveryRadiusKm;
    public double getTaxRate() { return taxRate; }
}
```

```python
# Python: a module is only imported once, so a module-level object IS a singleton.
# settings.py
class AppSettings:
    def __init__(self):
        self.tax_rate = 0.05          # read from a file once
        self.delivery_radius_km = 8

settings = AppSettings()              # the one instance

# anywhere else:
# from settings import settings
# print(settings.tax_rate)
```

**Why thread safety matters.** In a web server, many requests run at the same moment. A naive version (`if (_instance == null) _instance = new AppSettings();`) can let two threads both see `null` and both create an object. `Lazy<T>` in C# and the holder idiom in Java handle that for you.

**The modern .NET way.** In ASP.NET Core you rarely write the pattern by hand. You register a normal class as a singleton in dependency injection, and the container makes sure only one exists:

```csharp
builder.Services.AddSingleton<AppSettings>();        // one instance for the whole app
// then ask for it in a constructor: public OrderService(AppSettings settings) { ... }
```

This is better than `AppSettings.Instance` because classes receive the object through their constructor, so in a unit test you can pass a fake one.

- **Use it when:** something must exist exactly once (configuration, a cache, a connection pool, a logger), and it's expensive to create.
- **Avoid it when:** you just want global variables. A singleton that anyone can change from anywhere makes bugs hard to trace.

> **Watch out:** a hand-written singleton is hidden global state. Code that calls `AppSettings.Instance` directly can't be unit-tested with different settings. Prefer DI's `AddSingleton`.

> Remember: private constructor + one static instance + a static way to get it. In .NET, prefer `AddSingleton`.

> **In real projects:** `IMemoryCache`, `HttpClient` handlers, Redis's `ConnectionMultiplexer`, and app configuration objects are registered as DI singletons in almost every ASP.NET Core app.

## 2. Factory Method — "tell me what you need, I'll build the right one"
**In plain words:** Instead of calling `new SomeClass()` yourself, you ask a **factory method** for an object, and it decides which class to create.

> **Real life:** At a café you say "one coffee, please". You don't walk into the kitchen and operate the espresso machine. The counter decides whether it's made by the machine or by hand; you just get a coffee.

**The problem in QuickBite.** Customers choose how to be notified: email, SMS or push notification. Without a factory, every place that sends a notification has a block like this:

```csharp
// ❌ repeated in OrderService, DeliveryService, RefundService...
if (user.Channel == "email") new EmailNotifier().Send(msg);
else if (user.Channel == "sms") new SmsNotifier().Send(msg);
else if (user.Channel == "push") new PushNotifier().Send(msg);
```

Adding WhatsApp means finding and editing every one of these blocks.

**The fix:** all notifiers share an interface, and **one** method decides which one to create.

```csharp
public interface INotifier { void Send(string to, string message); }

public class EmailNotifier : INotifier { public void Send(string to, string m) => Console.WriteLine($"Email to {to}: {m}"); }
public class SmsNotifier   : INotifier { public void Send(string to, string m) => Console.WriteLine($"SMS to {to}: {m}"); }
public class PushNotifier  : INotifier { public void Send(string to, string m) => Console.WriteLine($"Push to {to}: {m}"); }

public static class NotifierFactory
{
    public static INotifier Create(string channel) => channel switch   // the ONLY place that knows the classes
    {
        "email" => new EmailNotifier(),
        "sms"   => new SmsNotifier(),
        "push"  => new PushNotifier(),
        _       => throw new ArgumentException($"Unknown channel: {channel}")
    };
}

// everywhere else:
INotifier notifier = NotifierFactory.Create(user.Channel);
notifier.Send(user.Contact, "Your order is on the way!");
```

```java
public interface Notifier { void send(String to, String message); }

class EmailNotifier implements Notifier { public void send(String to, String m) { System.out.println("Email to " + to + ": " + m); } }
class SmsNotifier   implements Notifier { public void send(String to, String m) { System.out.println("SMS to " + to + ": " + m); } }

public final class NotifierFactory {
    public static Notifier create(String channel) {
        return switch (channel) {
            case "email" -> new EmailNotifier();
            case "sms"   -> new SmsNotifier();
            default -> throw new IllegalArgumentException("Unknown channel: " + channel);
        };
    }
}

// Notifier n = NotifierFactory.create(user.getChannel());
```

```python
class EmailNotifier:
    def send(self, to, message): print(f"Email to {to}: {message}")

class SmsNotifier:
    def send(self, to, message): print(f"SMS to {to}: {message}")

_NOTIFIERS = {"email": EmailNotifier, "sms": SmsNotifier}   # a dict is a simple factory in Python

def create_notifier(channel: str):
    if channel not in _NOTIFIERS:
        raise ValueError(f"Unknown channel: {channel}")
    return _NOTIFIERS[channel]()

# create_notifier(user.channel).send(user.contact, "Your order is on the way!")
```

Now adding WhatsApp = one new class + one new line in the factory. Nothing else changes.

**"Simple factory" vs the textbook "Factory Method".** What's above is often called a *simple factory*. The textbook Factory Method puts the creating method in a **base class** and lets each subclass override it. Example: a base `OrderProcessor` has an abstract `CreateNotifier()`; `RestaurantOrderProcessor` returns an `EmailNotifier`, `GroceryOrderProcessor` returns a `PushNotifier`. The idea is the same: one place decides which class gets created. In interviews, explain the idea, then mention the subclass version.

- **Use it when:** the exact class depends on input, configuration or environment, and you want callers to depend on an interface.
- **Avoid it when:** there's only ever one implementation. Then `new` is fine.

> Remember: the factory is the **only** place with `new ConcreteClass()`. Everyone else uses the interface.

> **In real projects:** `IHttpClientFactory.CreateClient("payments")` in .NET, `ILoggerFactory.CreateLogger<T>()`, choosing a payment gateway (Stripe/Razorpay) from a setting, and `DbProviderFactory` for database connections.

## 3. Abstract Factory — "a factory for a matching set"
**In plain words:** A factory that creates a **whole family of related objects** that must be used together, so you never mix pieces from different families.

> **Real life:** IKEA furniture collections. If you buy the "Modern" collection, the chair, table and sofa all match. You order from one collection; you don't get a Victorian chair with a modern table.

**The problem in QuickBite.** QuickBite works with two payment providers, Stripe and Razorpay. Each provider needs **three** objects that only work with each other: a payment client, a refund client and a webhook validator. A Stripe refund client can't refund a Razorpay payment. If each object is chosen separately, someone will eventually mix them.

**The fix:** one interface that creates the whole set, with one implementation per provider.

```csharp
public interface IPaymentClient   { string Charge(decimal amount); }
public interface IRefundClient    { void Refund(string paymentId); }
public interface IWebhookVerifier { bool IsValid(string payload, string signature); }

// the abstract factory: creates a matching family
public interface IPaymentProviderFactory
{
    IPaymentClient   CreatePaymentClient();
    IRefundClient    CreateRefundClient();
    IWebhookVerifier CreateWebhookVerifier();
}

public class StripeFactory : IPaymentProviderFactory
{
    public IPaymentClient   CreatePaymentClient()   => new StripePaymentClient();
    public IRefundClient    CreateRefundClient()    => new StripeRefundClient();
    public IWebhookVerifier CreateWebhookVerifier() => new StripeWebhookVerifier();
}

public class RazorpayFactory : IPaymentProviderFactory
{
    public IPaymentClient   CreatePaymentClient()   => new RazorpayPaymentClient();
    public IRefundClient    CreateRefundClient()    => new RazorpayRefundClient();
    public IWebhookVerifier CreateWebhookVerifier() => new RazorpayWebhookVerifier();
}

// checkout code only knows the interfaces:
public class CheckoutService(IPaymentProviderFactory provider)
{
    public string Pay(decimal amount) => provider.CreatePaymentClient().Charge(amount);
    public void Cancel(string paymentId) => provider.CreateRefundClient().Refund(paymentId);
}
```

```java
interface PaymentClient { String charge(double amount); }
interface RefundClient  { void refund(String paymentId); }

interface PaymentProviderFactory {
    PaymentClient createPaymentClient();
    RefundClient  createRefundClient();
}

class StripeFactory implements PaymentProviderFactory {
    public PaymentClient createPaymentClient() { return new StripePaymentClient(); }
    public RefundClient  createRefundClient()  { return new StripeRefundClient(); }
}

class RazorpayFactory implements PaymentProviderFactory {
    public PaymentClient createPaymentClient() { return new RazorpayPaymentClient(); }
    public RefundClient  createRefundClient()  { return new RazorpayRefundClient(); }
}

// CheckoutService receives one factory and can never mix providers.
```

```python
class StripeFactory:
    def create_payment_client(self): return StripePaymentClient()
    def create_refund_client(self):  return StripeRefundClient()

class RazorpayFactory:
    def create_payment_client(self): return RazorpayPaymentClient()
    def create_refund_client(self):  return RazorpayRefundClient()

class CheckoutService:
    def __init__(self, provider):              # receives ONE factory
        self.provider = provider
    def pay(self, amount):
        return self.provider.create_payment_client().charge(amount)
```

Switching the whole app from Stripe to Razorpay is now **one line**: which factory you register at startup.

**Factory Method vs Abstract Factory:**

| | Factory Method | Abstract Factory |
|---|---|---|
| Creates | **One** product | A **family** of related products |
| Example | "Give me a notifier for SMS" | "Give me the Stripe payment + refund + webhook set" |
| Guarantee | The right class | The right class **and** all pieces match |

- **Use it when:** objects come in families that must not be mixed (providers, themes, database vendors, cloud vendors).
- **Avoid it when:** you only create one kind of object. A plain factory is enough.

> Remember: Abstract Factory = one factory per **family**; it guarantees the pieces match.

> **In real projects:** Multi-cloud apps (an AWS factory vs an Azure factory creating storage + queue + secrets clients), UI theme kits (light vs dark controls), and ADO.NET's `DbProviderFactory` (SQL Server vs PostgreSQL connection + command + parameter).

## 4. Builder — "build a complicated object step by step"
**In plain words:** When an object has many parts, many of them optional, a **builder** lets you set them one at a time with readable method calls, and then produces the finished object at the end.

> **Real life:** Ordering at Subway. You don't say everything in one breath. You go step by step: bread → filling → cheese → toast? → veggies → sauce. At the end you get the finished sandwich. Skip a step, and you just don't get that ingredient.

**The problem in QuickBite.** An order has a restaurant, items, an address, an optional coupon, optional delivery instructions, optional scheduled time, optional tip… A constructor with all of these is unreadable:

```csharp
// ❌ what do null, null, 0, true mean?
var order = new Order("R12", items, "MG Road 5", null, "Ring the bell", null, 0, true);
```

**The fix:** a builder with one clearly named method per part, which validates everything in `Build()`.

```csharp
public class Order
{
    public string RestaurantId { get; init; } = "";
    public List<string> Items { get; init; } = new();
    public string Address { get; init; } = "";
    public string? Coupon { get; init; }
    public string? Instructions { get; init; }
    public DateTime? ScheduledFor { get; init; }
    public decimal Tip { get; init; }
}

public class OrderBuilder
{
    private string _restaurant = "", _address = "";
    private readonly List<string> _items = new();
    private string? _coupon, _instructions;
    private DateTime? _scheduledFor;
    private decimal _tip;

    public OrderBuilder From(string restaurantId)      { _restaurant = restaurantId; return this; }   // `return this` allows chaining
    public OrderBuilder Add(string item)               { _items.Add(item); return this; }
    public OrderBuilder DeliverTo(string address)      { _address = address; return this; }
    public OrderBuilder WithCoupon(string code)        { _coupon = code; return this; }
    public OrderBuilder WithInstructions(string text)  { _instructions = text; return this; }
    public OrderBuilder ScheduleFor(DateTime when)     { _scheduledFor = when; return this; }
    public OrderBuilder WithTip(decimal tip)           { _tip = tip; return this; }

    public Order Build()
    {
        if (_items.Count == 0) throw new InvalidOperationException("An order needs at least one item.");
        if (string.IsNullOrWhiteSpace(_address)) throw new InvalidOperationException("Address is required.");
        return new Order { RestaurantId = _restaurant, Items = new(_items), Address = _address,
                           Coupon = _coupon, Instructions = _instructions, ScheduledFor = _scheduledFor, Tip = _tip };
    }
}

// reads like a sentence:
var order = new OrderBuilder()
    .From("R12")
    .Add("Paneer Tikka").Add("Butter Naan")
    .DeliverTo("MG Road 5")
    .WithInstructions("Ring the bell")
    .WithTip(30)
    .Build();
```

```java
public class Order {
    private final String restaurantId, address, coupon;
    private final List<String> items;
    private Order(Builder b) { restaurantId = b.restaurantId; address = b.address; coupon = b.coupon; items = List.copyOf(b.items); }

    public static class Builder {                    // the classic Java style: a static nested Builder
        private String restaurantId, address, coupon;
        private final List<String> items = new ArrayList<>();
        public Builder from(String id)          { restaurantId = id; return this; }
        public Builder add(String item)         { items.add(item); return this; }
        public Builder deliverTo(String addr)   { address = addr; return this; }
        public Builder withCoupon(String code)  { coupon = code; return this; }
        public Order build() {
            if (items.isEmpty()) throw new IllegalStateException("An order needs at least one item.");
            return new Order(this);
        }
    }
}

// Order o = new Order.Builder().from("R12").add("Paneer Tikka").deliverTo("MG Road 5").build();
```

```python
# Python often uses keyword arguments instead: Order(restaurant="R12", items=[...], tip=30)
# A builder still helps when steps are optional and you want validation at the end:
class OrderBuilder:
    def __init__(self):
        self._items, self._address, self._tip = [], None, 0
    def add(self, item):
        self._items.append(item); return self
    def deliver_to(self, address):
        self._address = address; return self
    def with_tip(self, tip):
        self._tip = tip; return self
    def build(self):
        if not self._items:
            raise ValueError("An order needs at least one item.")
        return {"items": list(self._items), "address": self._address, "tip": self._tip}

order = OrderBuilder().add("Paneer Tikka").deliver_to("MG Road 5").with_tip(30).build()
```

**Why `return this`?** Each method returns the builder itself, so you can chain the next call with a dot. That chain is called a **fluent interface**.

- **Use it when:** an object has many optional parts, needs validation before it's "ready", or should be immutable once built.
- **Avoid it when:** the object has 2–3 required fields. A constructor (or C# `init` properties) is clearer.

> Remember: Builder = set parts one by one with named methods → `Build()` checks everything and returns the finished object.

> **In real projects:** You use builders every day in .NET: `WebApplication.CreateBuilder(args)`, `StringBuilder`, `UriBuilder`, `ConfigurationBuilder`, `ModelBuilder` in EF Core, and **test-data builders** (`new OrderBuilder().WithTip(30).Build()`) that keep unit tests short.

## 5. Prototype — "copy an existing one, then change a little"
**In plain words:** Create a new object by **copying** an existing, already-configured object, then adjust only what's different.

> **Real life:** Using last month's invoice as a template. You don't type the whole thing again; you make a copy and change the date and amount.

**The problem in QuickBite.** A customer taps "Reorder" on last Friday's order. The new order is almost identical: same restaurant, same items, same address. Only the order id, time and status differ. Building it from scratch means copying ten fields by hand, and forgetting one is easy.

**The fix:** give the object a way to copy itself. C# **records** have this built in with the `with` expression.

```csharp
public record OrderTemplate(string RestaurantId, IReadOnlyList<string> Items, string Address, string Status, DateTime PlacedAt);

var lastFriday = new OrderTemplate("R12", new[] { "Paneer Tikka", "Butter Naan" }, "MG Road 5",
                                   "Delivered", new DateTime(2026, 12, 4, 20, 15, 0));

// copy everything, change only what differs:
var reorder = lastFriday with { Status = "Placed", PlacedAt = DateTime.UtcNow };
```

For ordinary classes you write a `Clone()` method yourself:

```csharp
public class Cart
{
    public string RestaurantId { get; set; } = "";
    public List<string> Items { get; set; } = new();

    public Cart Clone() => new Cart
    {
        RestaurantId = RestaurantId,
        Items = new List<string>(Items)          // DEEP copy: a new list, not the same list
    };
}
```

```java
public class Cart {
    private String restaurantId;
    private List<String> items = new ArrayList<>();

    public Cart copy() {                          // a copy method (preferred over Object.clone())
        Cart c = new Cart();
        c.restaurantId = restaurantId;
        c.items = new ArrayList<>(items);         // deep copy of the list
        return c;
    }
}

// Java records have no `with`; create a new record with the changed component.
```

```python
import copy
from dataclasses import dataclass, field, replace

@dataclass(frozen=True)
class OrderTemplate:
    restaurant_id: str
    items: tuple
    status: str

last = OrderTemplate("R12", ("Paneer Tikka", "Butter Naan"), "Delivered")
reorder = replace(last, status="Placed")      # like C#'s `with`

cart_copy = copy.deepcopy(some_cart)          # deep copy any object graph
```

**Shallow vs deep copy — the one thing interviewers ask:**

| | Shallow copy | Deep copy |
|---|---|---|
| What's copied | The object; nested objects are **shared** | The object **and** everything inside it |
| Danger | Adding an item to the copy's list also changes the original's list | None, but slower and more memory |
| C# | `MemberwiseClone()`, record `with` (copies references) | Copy nested collections/objects yourself |

> **Watch out:** a record's `with` makes a **shallow** copy. If the record holds a `List<string>`, both copies share the same list. Use immutable collections (`IReadOnlyList`, `ImmutableList`) in records to stay safe.

- **Use it when:** creating an object from scratch is expensive or long, and you already have a similar object (templates, "duplicate", "reorder", game objects).
- **Avoid it when:** objects are simple to create; copying adds a deep-vs-shallow risk for nothing.

> Remember: Prototype = copy, then tweak. Always ask "shallow or deep?".

> **In real projects:** "Duplicate" and "Reorder" buttons, document and email templates, game engines spawning many copies of a configured enemy, and C# `record` + `with` for immutable updates in state management.

## Choosing the right creational pattern
| Your situation | Pattern |
|---|---|
| "There must be exactly one of this in the whole app." | **Singleton** (in .NET: `AddSingleton`) |
| "Which class to create depends on input or config." | **Factory Method** |
| "I need several objects that must all come from the same family." | **Abstract Factory** |
| "The object has lots of optional parts and must be valid when done." | **Builder** |
| "I already have one almost like it; I want a copy with small changes." | **Prototype** |

**How dependency injection relates.** In ASP.NET Core, the DI container is itself a giant factory: you register `services.AddScoped<INotifier, EmailNotifier>()` and the container decides what to create and how long it lives (singleton, scoped, transient). Many hand-written creational patterns are replaced by DI registrations. You still need the patterns for decisions made **at runtime** (e.g. the notifier depends on the user's choice), and for interviews.

## Common mistakes
- **Singleton for everything.** Using singletons as global variables makes code hard to test and leaks state between requests. Make something a singleton only if it truly must be one.
- **Mutable state in a singleton** in a web app. Every request shares it, so two users can overwrite each other's data. Keep singletons read-only or thread-safe.
- **A factory that grows into a 200-line `switch`.** Use a dictionary of creators, or register implementations in DI and pick by key (.NET 8 keyed services: `AddKeyedScoped<INotifier, SmsNotifier>("sms")`).
- **Builders for tiny objects.** Two required fields don't need a builder.
- **Shallow copies by accident** in Prototype, so the "copy" secretly shares lists with the original.

## Interview answers
**What is a design pattern, and why use one?**
A named, reusable solution to a common design problem, like a blueprint for how classes should relate. Patterns give the team a shared vocabulary ("use a factory here"), and they encode solutions that are already known to work, especially for keeping code easy to change.

**Implement a thread-safe singleton in C#.**
Use a `sealed` class with a `private` constructor and `private static readonly Lazy<T> _instance = new(() => new T());`, exposing `public static T Instance => _instance.Value;`. `Lazy<T>` is thread-safe by default, so only one instance is ever created, and only on first use. In ASP.NET Core I'd usually register the class with `AddSingleton` instead, so it can be injected and replaced in tests.

**What are the problems with singletons?**
They act as global state: any code can reach them, so dependencies are hidden, unit tests can't easily substitute a fake, and tests can affect each other through shared state. Mutable singletons in a web app are shared across all requests, which needs thread safety. DI singletons solve most of this because dependencies are explicit in constructors.

**Factory Method vs Abstract Factory?**
Factory Method creates **one** product and lets a method (or subclass) decide its concrete class. Abstract Factory creates a **family** of related products through one interface, guaranteeing they belong together. For example, a notifier factory vs a "Stripe factory" producing a matching payment client, refund client and webhook verifier.

**When would you use the Builder pattern? Give a .NET example.**
When an object has many optional parameters or must be validated before use, so a constructor would be long and unreadable. The builder sets parts through named, chainable methods and validates in `Build()`. .NET examples: `WebApplication.CreateBuilder`, `StringBuilder`, `UriBuilder`, and test-data builders in unit tests.

**Shallow copy vs deep copy?**
A shallow copy duplicates the object but shares the objects it references (lists, child objects), so changing a nested list affects both. A deep copy duplicates everything recursively, so the two are fully independent. C#'s `MemberwiseClone` and record `with` are shallow.
