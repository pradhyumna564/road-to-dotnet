## Why SOLID?
**In plain words:** **SOLID** is five rules of thumb for writing classes that are **easy to change** without breaking other things. Code always changes (new payment methods, new discount rules, new notification channels). SOLID code lets you add or change one thing in one place.

> **Real life:** A well-designed kitchen. Each station has one job (grill, tandoor, desserts). You can add a new dessert without rebuilding the grill. Any trained chef can cover a station. Each chef gets only the tools they need. And the head chef asks for "a sauce", not "the specific blender in the corner".

| Letter | Principle | One-line meaning |
|---|---|---|
| **S** | Single Responsibility | A class should have one reason to change |
| **O** | Open/Closed | Add new behaviour by adding code, not editing working code |
| **L** | Liskov Substitution | A child class must work wherever its parent is expected |
| **I** | Interface Segregation | Many small interfaces beat one giant one |
| **D** | Dependency Inversion | Depend on abstractions (interfaces), not concrete classes |

> Remember: SOLID is about making change **cheap and safe**. Apply it where change is likely, not everywhere blindly.

## S — Single Responsibility Principle
**In plain words:** A class should do **one job**, so it has **only one reason to change**. If a class changes when the tax rules change *and* when the email design changes *and* when the database changes, it's doing too much.

> **Real life:** A restaurant where the chef also takes orders, handles payments and delivers food. Every change (a new payment app, a new delivery area) disturbs the chef. Separate roles mean a change to payments doesn't touch cooking.

```csharp
// ❌ One class, four reasons to change: pricing rules, persistence, emails, PDF layout
public class OrderService
{
    public void PlaceOrder(Order order)
    {
        order.Total = order.Lines.Sum(l => l.Price * l.Qty) * 1.05m;           // pricing + tax
        using var conn = new SqlConnection("...");                             // database
        conn.Execute("INSERT INTO Orders ...", order);
        var smtp = new SmtpClient("smtp.quickbite.com");                       // email
        smtp.Send("orders@quickbite.com", order.Email, "Order placed", "...");
        File.WriteAllBytes($"invoice-{order.Id}.pdf", BuildPdf(order));        // invoice PDF
    }
}

// ✅ Each class has one job; OrderService only coordinates
public class OrderService(IPriceCalculator pricing, IOrderRepository orders,
                          IEmailSender email, IInvoiceGenerator invoices)
{
    public async Task PlaceOrderAsync(Order order)
    {
        order.Total = pricing.Calculate(order);
        await orders.SaveAsync(order);
        await email.SendOrderConfirmationAsync(order);
        await invoices.GenerateAsync(order);
    }
}
```

**How to spot a violation:** the class name contains "And" or "Manager"; it's hundreds of lines long; its tests need lots of unrelated setup; different people keep editing it for different reasons.

> **Watch out:** SRP doesn't mean "one method per class". A class can have many methods as long as they serve the same purpose.

### Run it: the complete program

`Main` plays two parts: first the composition root that wires the small classes together (what `Program.cs` does in ASP.NET Core), then the controller that receives `POST /orders`. Each helper prints a line, so you can see that `OrderService` only coordinates.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

public record OrderLine(string Item, decimal Price, int Qty);

public class Order
{
    public int Id { get; init; }
    public string Email { get; init; } = "";
    public List<OrderLine> Lines { get; init; } = new();
    public decimal Total { get; set; }
}

public interface IPriceCalculator  { decimal Calculate(Order order); }
public interface IOrderRepository  { Task SaveAsync(Order order); }
public interface IEmailSender      { Task SendOrderConfirmationAsync(Order order); }
public interface IInvoiceGenerator { Task GenerateAsync(Order order); }

public class PriceCalculator : IPriceCalculator                        // one job: pricing rules
{
    public decimal Calculate(Order order) => Math.Round(order.Lines.Sum(l => l.Price * l.Qty) * 1.05m, 2);   // + 5% tax
}

public class InMemoryOrderRepository : IOrderRepository                // one job: saving
{
    public List<Order> Saved { get; } = new();
    public Task SaveAsync(Order order)
    {
        Saved.Add(order);
        Console.WriteLine($"  [repo]    saved order {order.Id}");
        return Task.CompletedTask;
    }
}

public class ConsoleEmailSender : IEmailSender                         // one job: email
{
    public Task SendOrderConfirmationAsync(Order order)
    {
        Console.WriteLine($"  [email]   confirmation to {order.Email}");
        return Task.CompletedTask;
    }
}

public class TextInvoiceGenerator : IInvoiceGenerator                  // one job: invoice layout
{
    public Task GenerateAsync(Order order)
    {
        Console.WriteLine($"  [invoice] invoice-{order.Id}: total {order.Total:0.00}");
        return Task.CompletedTask;
    }
}

public class OrderService(IPriceCalculator pricing, IOrderRepository orders,
                          IEmailSender email, IInvoiceGenerator invoices)
{
    public async Task PlaceOrderAsync(Order order)                     // only coordinates
    {
        order.Total = pricing.Calculate(order);
        await orders.SaveAsync(order);
        await email.SendOrderConfirmationAsync(order);
        await invoices.GenerateAsync(order);
    }
}

public static class Program
{
    public static async Task Main()
    {
        // 1. Composition root: pick the implementations
        var repo = new InMemoryOrderRepository();
        var service = new OrderService(new PriceCalculator(), repo, new ConsoleEmailSender(), new TextInvoiceGenerator());

        // 2. The "controller": a request comes in
        var order = new Order
        {
            Id = 101,
            Email = "asha@example.com",
            Lines = { new("Paneer Tikka", 220m, 1), new("Garlic Naan", 40m, 3) }
        };
        Console.WriteLine("POST /orders");
        await service.PlaceOrderAsync(order);
        Console.WriteLine($"Orders in repository: {repo.Saved.Count}");
    }
}
```

**Output**

```text
POST /orders
  [repo]    saved order 101
  [email]   confirmation to asha@example.com
  [invoice] invoice-101: total 357.00
Orders in repository: 1
```

> Remember: one class, one reason to change.

## O — Open/Closed Principle
**In plain words:** Code should be **open for extension** (you can add new behaviour) but **closed for modification** (you don't edit code that already works). The usual tool: interfaces + polymorphism, so a new case is a **new class**.

> **Real life:** A phone charger with a standard USB-C port. New devices plug in without anyone rewiring the charger.

```csharp
// ❌ Every new discount type means editing this method (and risking the old ones)
public decimal ApplyDiscount(Order order, string type) => type switch
{
    "FirstOrder" => order.Total * 0.5m,
    "Festival"   => order.Total * 0.8m,
    "Gold"       => order.Total - 50m,
    _            => order.Total
};

// ✅ Each discount is a class; adding one never touches the existing ones
public interface IDiscount
{
    bool AppliesTo(Order order);
    decimal Apply(decimal total);
}

public class FirstOrderDiscount : IDiscount
{
    public bool AppliesTo(Order o) => o.Customer.OrderCount == 0;
    public decimal Apply(decimal total) => total * 0.5m;
}

public class FestivalDiscount : IDiscount
{
    public bool AppliesTo(Order o) => DateTime.Today.Month is 10 or 11;
    public decimal Apply(decimal total) => total * 0.8m;
}

public class DiscountEngine(IEnumerable<IDiscount> discounts)        // all IDiscount registrations injected
{
    public decimal BestPrice(Order order) =>
        discounts.Where(d => d.AppliesTo(order))
                 .Select(d => d.Apply(order.Total))
                 .DefaultIfEmpty(order.Total)
                 .Min();
}

// Adding "WeekendDiscount" = one new class + one DI registration. DiscountEngine is untouched.
```

### Run it: the complete program

`Main` plays the DI container (it decides which discounts exist) and then prices four orders. `GoldDiscount` was "added later": it's a new class, and `DiscountEngine` was never edited. The order date is passed in, so the output doesn't depend on today's date.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record Customer(string Name, int OrderCount, bool IsGold);
public record Order(Customer Customer, decimal Total, DateTime PlacedOn);

public interface IDiscount
{
    bool AppliesTo(Order order);
    decimal Apply(decimal total);
}

public class FirstOrderDiscount : IDiscount
{
    public bool AppliesTo(Order o) => o.Customer.OrderCount == 0;
    public decimal Apply(decimal total) => total * 0.5m;
}

public class FestivalDiscount : IDiscount
{
    public bool AppliesTo(Order o) => o.PlacedOn.Month is 10 or 11;
    public decimal Apply(decimal total) => total * 0.8m;
}

public class GoldDiscount : IDiscount                            // added later: a NEW class, nothing else edited
{
    public bool AppliesTo(Order o) => o.Customer.IsGold;
    public decimal Apply(decimal total) => total - 50m;
}

public class DiscountEngine(IEnumerable<IDiscount> discounts)
{
    public decimal BestPrice(Order order) =>
        discounts.Where(d => d.AppliesTo(order))
                 .Select(d => d.Apply(order.Total))
                 .DefaultIfEmpty(order.Total)
                 .Min();
}

public static class Program
{
    public static void Main()
    {
        var engine = new DiscountEngine(new IDiscount[] { new FirstOrderDiscount(), new FestivalDiscount(), new GoldDiscount() });

        var orders = new[]
        {
            ("new customer, March", new Order(new Customer("Asha", 0, false), 400m, new DateTime(2026, 3, 10))),
            ("regular, Diwali",     new Order(new Customer("Ravi", 12, false), 400m, new DateTime(2026, 11, 8))),
            ("gold member, June",   new Order(new Customer("Meera", 40, true), 400m, new DateTime(2026, 6, 2))),
            ("regular, June",       new Order(new Customer("Kiran", 5, false), 400m, new DateTime(2026, 6, 2))),
        };
        foreach (var (label, order) in orders)
            Console.WriteLine($"{label,-20} 400.00 -> {engine.BestPrice(order):0.00}");
    }
}
```

**Output**

```text
new customer, March  400.00 -> 200.00
regular, Diwali      400.00 -> 320.00
gold member, June    400.00 -> 350.00
regular, June        400.00 -> 400.00
```

> Remember: new requirement → new class, not another `if`/`case` in old code. (This is the Strategy pattern.)

## L — Liskov Substitution Principle
**In plain words:** If `B` inherits from `A`, you must be able to use a `B` **anywhere** an `A` is expected **without surprises**. A child mustn't break the promises the parent makes: no throwing where the parent doesn't, no ignoring calls, no stricter inputs, no weaker results.

> **Real life:** If an agency sends a substitute driver, they must be able to drive the same car on the same routes. A "driver" who can only drive automatics isn't a valid substitute for a manual car, even if the agency calls them a driver.

```csharp
// ❌ Violation: a subclass that can't actually do what the parent promises
public class PaymentMethod
{
    public virtual void Refund(decimal amount) { /* refund to the original method */ }
}

public class CashOnDelivery : PaymentMethod
{
    public override void Refund(decimal amount) =>
        throw new NotSupportedException("Can't refund cash automatically");   // surprise for callers!
}

// Code that works for every PaymentMethod now crashes for CashOnDelivery:
void CancelOrder(Order o) => o.Payment.Refund(o.Total);

// ✅ Model the real capabilities: only refundable methods promise Refund
public abstract class PaymentMethod { public abstract string Describe(); }

public interface IRefundable { Task RefundAsync(decimal amount); }

public class CardPayment : PaymentMethod, IRefundable
{
    public override string Describe() => "Card";
    public Task RefundAsync(decimal amount) => Task.CompletedTask;     // real refund
}

public class CashOnDelivery : PaymentMethod
{
    public override string Describe() => "Cash on delivery";           // makes no refund promise
}

async Task CancelOrderAsync(Order o)
{
    if (o.Payment is IRefundable refundable) await refundable.RefundAsync(o.Total);
    else await CreateManualRefundTaskAsync(o);                         // handled explicitly, no surprise
}
```

**The classic textbook example:** `Square : Rectangle`. A square "is a" rectangle in maths, but if `Rectangle` lets you set width and height independently, a `Square` that changes both breaks code like `r.Width = 5; r.Height = 2; Assert(r.Area == 10)`.

**Signs of an LSP violation:** `NotImplementedException`/`NotSupportedException` in overrides; empty overrides that silently do nothing; callers checking `if (x is SpecialChild)` before calling a method.

### Run it: the complete program

`Main` plays the admin screen cancelling three orders. The same loop handles every payment type without a surprise exception, because only types that can really refund promise `IRefundable`.

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public abstract class PaymentMethod { public abstract string Describe(); }
public interface IRefundable { Task RefundAsync(decimal amount); }

public class CardPayment : PaymentMethod, IRefundable
{
    public override string Describe() => "Card";
    public Task RefundAsync(decimal amount)
    {
        Console.WriteLine($"  refunded {amount:0.00} to the card");
        return Task.CompletedTask;
    }
}

public class UpiPayment : PaymentMethod, IRefundable
{
    public override string Describe() => "UPI";
    public Task RefundAsync(decimal amount)
    {
        Console.WriteLine($"  refunded {amount:0.00} to the UPI id");
        return Task.CompletedTask;
    }
}

public class CashOnDelivery : PaymentMethod                       // makes no refund promise
{
    public override string Describe() => "Cash on delivery";
}

public record Order(int Id, decimal Total, PaymentMethod Payment);

public class CancellationService
{
    public List<int> ManualRefundQueue { get; } = new();

    public async Task CancelOrderAsync(Order o)
    {
        Console.WriteLine($"Cancel order {o.Id} ({o.Payment.Describe()}):");
        if (o.Payment is IRefundable refundable)
        {
            await refundable.RefundAsync(o.Total);
        }
        else
        {
            ManualRefundQueue.Add(o.Id);                          // handled explicitly: no exception surprise
            Console.WriteLine("  no automatic refund: added to the manual refund queue");
        }
    }
}

public static class Program
{
    public static async Task Main()
    {
        var service = new CancellationService();
        var orders = new List<Order>
        {
            new(1, 450m, new CardPayment()),
            new(2, 120m, new CashOnDelivery()),
            new(3, 300m, new UpiPayment()),
        };
        foreach (var o in orders) await service.CancelOrderAsync(o);     // one loop, every payment type
        Console.WriteLine($"Manual refunds pending: {string.Join(", ", service.ManualRefundQueue)}");
    }
}
```

**Output**

```text
Cancel order 1 (Card):
  refunded 450.00 to the card
Cancel order 2 (Cash on delivery):
  no automatic refund: added to the manual refund queue
Cancel order 3 (UPI):
  refunded 300.00 to the UPI id
Manual refunds pending: 2
```

> Remember: a child class must keep every promise the parent makes. If it can't, it shouldn't inherit from it.

## I — Interface Segregation Principle
**In plain words:** Don't force classes to implement methods they don't need. Split **fat interfaces** into small, focused ones, so each class implements only what applies to it.

> **Real life:** A universal remote with 80 buttons when you only need power, volume and channel. Every new TV brand would have to support all 80 buttons, even ones that make no sense for it.

```csharp
// ❌ Fat interface: an SMS sender must "implement" attachments and HTML
public interface INotificationSender
{
    Task SendTextAsync(string to, string text);
    Task SendHtmlAsync(string to, string html);
    Task SendWithAttachmentAsync(string to, string body, byte[] file);
    Task<IReadOnlyList<string>> GetDeliveryReportsAsync();
}

public class SmsSender : INotificationSender
{
    public Task SendTextAsync(string to, string text) => Task.CompletedTask;
    public Task SendHtmlAsync(string to, string html) => throw new NotSupportedException();             // forced, meaningless
    public Task SendWithAttachmentAsync(string to, string b, byte[] f) => throw new NotSupportedException();
    public Task<IReadOnlyList<string>> GetDeliveryReportsAsync() => throw new NotSupportedException();
}

// ✅ Small interfaces; each class picks what it actually supports
public interface ITextSender       { Task SendTextAsync(string to, string text); }
public interface IHtmlSender       { Task SendHtmlAsync(string to, string html); }
public interface IAttachmentSender { Task SendWithAttachmentAsync(string to, string body, byte[] file); }

public class SmsSender   : ITextSender { /* ... */ public Task SendTextAsync(string to, string t) => Task.CompletedTask; }
public class EmailSender : ITextSender, IHtmlSender, IAttachmentSender { /* implements all three */
    public Task SendTextAsync(string to, string t) => Task.CompletedTask;
    public Task SendHtmlAsync(string to, string h) => Task.CompletedTask;
    public Task SendWithAttachmentAsync(string to, string b, byte[] f) => Task.CompletedTask; }
```

Notice how ISP violations often **cause** LSP violations (the `NotSupportedException`s above).

**In .NET itself:** `IEnumerable<T>` (just iterate) → `ICollection<T>` (add count/add/remove) → `IList<T>` (add indexing). Methods that only loop should accept `IEnumerable<T>`, the smallest interface they need.

### Run it: the complete program

`Main` wires two consumers. `OtpService` asks only for `ITextSender`, so it works with SMS *or* email; `InvoiceMailer` asks for `IAttachmentSender`, so handing it an `SmsSender` is a compile error instead of a run-time `NotSupportedException`.

```csharp
using System;
using System.Threading.Tasks;

public interface ITextSender       { Task SendTextAsync(string to, string text); }
public interface IHtmlSender       { Task SendHtmlAsync(string to, string html); }
public interface IAttachmentSender { Task SendWithAttachmentAsync(string to, string body, byte[] file); }

public class SmsSender : ITextSender
{
    public Task SendTextAsync(string to, string text)
    {
        Console.WriteLine($"  SMS   -> {to}: {text}");
        return Task.CompletedTask;
    }
}

public class EmailSender : ITextSender, IHtmlSender, IAttachmentSender
{
    public Task SendTextAsync(string to, string text)
    {
        Console.WriteLine($"  Email -> {to}: {text}");
        return Task.CompletedTask;
    }
    public Task SendHtmlAsync(string to, string html)
    {
        Console.WriteLine($"  Email -> {to}: (html, {html.Length} chars)");
        return Task.CompletedTask;
    }
    public Task SendWithAttachmentAsync(string to, string body, byte[] file)
    {
        Console.WriteLine($"  Email -> {to}: {body} + attachment ({file.Length} bytes)");
        return Task.CompletedTask;
    }
}

// Each consumer asks only for the capability it needs
public class OtpService(ITextSender sender)
{
    public Task SendOtpAsync(string to) => sender.SendTextAsync(to, "Your OTP is 482913");
}

public class InvoiceMailer(IAttachmentSender sender)
{
    public Task SendInvoiceAsync(string to, byte[] pdf) => sender.SendWithAttachmentAsync(to, "Your invoice", pdf);
}

public static class Program
{
    public static async Task Main()
    {
        var sms = new SmsSender();
        var email = new EmailSender();

        Console.WriteLine("OTP via SMS:");
        await new OtpService(sms).SendOtpAsync("+91-98xxxxxx10");
        Console.WriteLine("OTP via email (same service, different sender):");
        await new OtpService(email).SendOtpAsync("asha@example.com");
        Console.WriteLine("Invoice:");
        await new InvoiceMailer(email).SendInvoiceAsync("asha@example.com", new byte[2048]);
        // new InvoiceMailer(sms);       // compile error: SmsSender is not an IAttachmentSender
        await email.SendHtmlAsync("asha@example.com", "<h1>Welcome</h1>");
    }
}
```

**Output**

```text
OTP via SMS:
  SMS   -> +91-98xxxxxx10: Your OTP is 482913
OTP via email (same service, different sender):
  Email -> asha@example.com: Your OTP is 482913
Invoice:
  Email -> asha@example.com: Your invoice + attachment (2048 bytes)
  Email -> asha@example.com: (html, 16 chars)
```

> Remember: clients shouldn't depend on methods they don't use. Small, role-based interfaces.

## D — Dependency Inversion Principle
**In plain words:** High-level code (business rules) shouldn't depend on low-level details (SQL, SMTP, a specific payment provider). **Both should depend on an abstraction** (an interface). The business code says "I need something that can charge a card", and the detail is plugged in from outside.

> **Real life:** A wall socket. Your laptop doesn't care which power station made the electricity; it depends on the standard socket (the abstraction). The power company can switch stations without you changing your laptop.

```csharp
// ❌ High-level policy welded to low-level details
public class CheckoutService
{
    private readonly RazorpayClient _razorpay = new("key_live_...");       // concrete class, created inside
    private readonly SqlOrderRepository _repo = new("Server=...");

    public void Checkout(Order o)
    {
        _razorpay.Charge(o.Total);      // switching to Stripe = editing business code
        _repo.Save(o);                  // unit testing = needs a real database and real payments
    }
}

// ✅ Depend on abstractions; details are injected
public interface IPaymentGateway  { Task<bool> ChargeAsync(decimal amount, string customerId); }
public interface IOrderRepository { Task SaveAsync(Order order); }

public class CheckoutService(IPaymentGateway payments, IOrderRepository orders)
{
    public async Task<bool> CheckoutAsync(Order o)
    {
        if (!await payments.ChargeAsync(o.Total, o.CustomerId)) return false;
        await orders.SaveAsync(o);
        return true;
    }
}

// Program.cs: the composition root decides which details to use
builder.Services.AddScoped<IPaymentGateway, RazorpayGateway>();     // swap to StripeGateway in one line
builder.Services.AddScoped<IOrderRepository, EfOrderRepository>();
builder.Services.AddScoped<CheckoutService>();

// In a unit test: hand in fakes, no database or real payments
var service = new CheckoutService(new FakeGateway(succeeds: true), new InMemoryOrderRepository());
```

**Dependency Inversion vs Dependency Injection:**
- **Dependency Inversion** is the **principle**: depend on abstractions, not concretions.
- **Dependency Injection** is a **technique** to achieve it: pass dependencies in (usually via the constructor) instead of creating them inside.
- A **DI container** (ASP.NET Core's built-in `IServiceCollection`) automates the injection.

### Run it: the complete program

`Main` shows the three places the same `CheckoutService` gets used: production wiring with Razorpay, switching to Stripe by changing one line, and a unit test with fakes. `CheckoutService` itself never changes.

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public record Order(int Id, string CustomerId, decimal Total);

public interface IPaymentGateway  { Task<bool> ChargeAsync(decimal amount, string customerId); }
public interface IOrderRepository { Task SaveAsync(Order order); }

public class CheckoutService(IPaymentGateway payments, IOrderRepository orders)   // depends only on abstractions
{
    public async Task<bool> CheckoutAsync(Order o)
    {
        if (!await payments.ChargeAsync(o.Total, o.CustomerId)) return false;
        await orders.SaveAsync(o);
        return true;
    }
}

// Low-level details: swappable without touching CheckoutService
public class RazorpayGateway : IPaymentGateway
{
    public Task<bool> ChargeAsync(decimal amount, string customerId)
    {
        Console.WriteLine($"  Razorpay charged {customerId} {amount:0.00}");
        return Task.FromResult(true);
    }
}

public class StripeGateway : IPaymentGateway
{
    public Task<bool> ChargeAsync(decimal amount, string customerId)
    {
        Console.WriteLine($"  Stripe charged {customerId} {amount:0.00}");
        return Task.FromResult(true);
    }
}

public class FakeGateway(bool succeeds) : IPaymentGateway                // for unit tests
{
    public int Calls { get; private set; }
    public Task<bool> ChargeAsync(decimal amount, string customerId) { Calls++; return Task.FromResult(succeeds); }
}

public class InMemoryOrderRepository : IOrderRepository
{
    public List<Order> Saved { get; } = new();
    public Task SaveAsync(Order order) { Saved.Add(order); return Task.CompletedTask; }
}

public static class Program
{
    public static async Task Main()
    {
        var order = new Order(501, "C42", 640m);

        // 1. Production wiring (ASP.NET Core: builder.Services.AddScoped<IPaymentGateway, RazorpayGateway>())
        Console.WriteLine("With Razorpay:");
        var prod = new CheckoutService(new RazorpayGateway(), new InMemoryOrderRepository());
        Console.WriteLine($"  success = {await prod.CheckoutAsync(order)}");

        // 2. Switch provider: only the wiring line changes
        Console.WriteLine("With Stripe:");
        var switched = new CheckoutService(new StripeGateway(), new InMemoryOrderRepository());
        Console.WriteLine($"  success = {await switched.CheckoutAsync(order)}");

        // 3. Unit test: fakes, no network, no database
        var declined = new FakeGateway(succeeds: false);
        var repo = new InMemoryOrderRepository();
        bool ok = await new CheckoutService(declined, repo).CheckoutAsync(order);
        string verdict = !ok && repo.Saved.Count == 0 ? "PASS" : "FAIL";
        Console.WriteLine($"Test 'declined payment is not saved': charged {declined.Calls} time, saved {repo.Saved.Count} orders -> {verdict}");
    }
}
```

**Output**

```text
With Razorpay:
  Razorpay charged C42 640.00
  success = True
With Stripe:
  Stripe charged C42 640.00
  success = True
Test 'declined payment is not saved': charged 1 time, saved 0 orders -> PASS
```

> Remember: business code depends on interfaces; concrete classes are plugged in at the edges (DI). Bonus: easy unit testing.

## DRY, KISS and YAGNI
Three more principles interviewers like to hear alongside SOLID:

| Principle | Meaning | Example | Watch out |
|---|---|---|---|
| **DRY**: Don't Repeat Yourself | Each piece of **knowledge** lives in one place | The GST rate is one constant, not `1.05m` scattered in 30 files | Don't merge code that only *looks* similar but changes for different reasons |
| **KISS**: Keep It Simple, Stupid | Prefer the simplest solution that works | A `switch` for 3 fixed cases instead of a plugin framework | Simple ≠ sloppy |
| **YAGNI**: You Aren't Gonna Need It | Don't build for imagined future needs | No "multi-currency engine" until there's a second currency | It's fine to keep the design open; just don't build it |

> **Watch out:** over-applying SOLID is a real problem: an interface for every class, ten tiny classes for a 20-line feature. Apply the principles where change is **likely** or testing is **hard**. KISS and YAGNI balance SOLID.

## Interview answers
**Explain each SOLID principle with a C# example.**
Single responsibility: a class has one reason to change, for example splitting an `OrderService` that also sends emails into an `OrderService` plus an `IEmailSender`. Open/closed: add behaviour by adding classes, for example new `IDiscount` implementations instead of growing a switch. Liskov substitution: a subclass must work wherever its base is expected, so `CashOnDelivery` shouldn't inherit a `Refund` it can't support. Interface segregation: prefer small interfaces like `ITextSender` and `IHtmlSender` over one fat `INotificationSender`. Dependency inversion: `CheckoutService` depends on `IPaymentGateway`, and the concrete Razorpay or Stripe gateway is injected.

**How does DI relate to dependency inversion?**
Dependency inversion is the design principle that high-level modules and low-level details should both depend on abstractions. Dependency injection is the technique that realises it: instead of a class creating its dependencies with `new`, they're provided from outside, usually through the constructor, typed as interfaces. ASP.NET Core's DI container wires those interfaces to implementations at the composition root, which also makes classes easy to unit test with fakes.

**What is a violation of Liskov substitution, and how do you fix it?**
A subclass that can't honour its base class's contract, typically overriding a method to throw `NotSupportedException`, do nothing, or require stricter input, so code written for the base type breaks when given the subclass. Fix it by modelling capabilities more precisely, such as moving the method to a separate interface only capable types implement, or using composition instead of inheritance.

**Can SOLID be overdone?**
Yes. Creating interfaces and layers for code that has a single implementation and no realistic chance of change adds indirection without benefit. SOLID should be applied where change is expected or where testing needs seams, balanced with KISS and YAGNI; refactoring towards SOLID when a second variation actually appears is often the right time.
