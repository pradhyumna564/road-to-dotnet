## Why we write tests
**In plain words:** A **test** is code that runs your code and checks the result automatically. Once you have good tests, you can change things (fix bugs, refactor, upgrade .NET) and know within seconds whether you broke something, instead of clicking through the app by hand or hearing about it from users.

> **Real life:** A restaurant tastes each dish before it leaves the kitchen (unit tests), does a full trial service before opening night (integration tests), and has a mystery diner order through the app end to end (end-to-end tests).

```text
                 ▲  fewer, slower, more realistic
        /\       │
       /E2E\     │  End-to-end: real browser/app → API → database (Playwright)
      /──────\   │
     /Integr- \  │  Integration: real HTTP pipeline + real database (WebApplicationFactory, Testcontainers)
    /  ation   \ │
   /────────────\│
  /    Unit      \  Unit: one class or method, no database or network, milliseconds each (xUnit)
 /────────────────\ ▼  many, fast, cheap
```

| Type | Tests | Speed | Catches |
|---|---|---|---|
| Unit | One class/method, dependencies faked | Milliseconds | Logic bugs: wrong price, wrong rule |
| Integration | Several real parts together (HTTP, DI, database) | Seconds | Wiring, SQL, configuration, serialisation |
| End-to-end | The whole system like a user | Slowest | Broken user journeys |

> Remember: many fast unit tests, fewer integration tests, a handful of end-to-end tests.

> **In real projects:** Tests run automatically on every pull request in CI; a PR can't be merged until they pass.

## xUnit basics
**In plain words:** **xUnit** is the most popular .NET test framework. A test is a method with **`[Fact]`** (one case) or **`[Theory]`** with **`[InlineData]`** (the same test with several inputs). An **assertion** checks the result; if it's wrong, the test fails with a clear message.

```csharp
// The code under test
public class DeliveryFeeCalculator
{
    public decimal FeeFor(decimal orderTotal, double distanceKm)
    {
        if (distanceKm > 12) throw new ArgumentOutOfRangeException(nameof(distanceKm), "Too far to deliver");
        if (orderTotal >= 500) return 0m;
        return distanceKm <= 3 ? 30m : 50m;
    }
}

// The tests (project: QuickBite.UnitTests, created with: dotnet new xunit)
public class DeliveryFeeCalculatorTests
{
    private readonly DeliveryFeeCalculator _sut = new();      // sut = "system under test"

    [Fact]
    public void Orders_of_500_or_more_get_free_delivery()
    {
        var fee = _sut.FeeFor(orderTotal: 650m, distanceKm: 5);
        Assert.Equal(0m, fee);
    }

    [Theory]
    [InlineData(200, 2, 30)]
    [InlineData(200, 3, 30)]
    [InlineData(200, 3.1, 50)]
    [InlineData(499.99, 10, 50)]
    public void Small_orders_pay_by_distance(decimal total, double km, decimal expected) =>
        Assert.Equal(expected, _sut.FeeFor(total, km));

    [Fact]
    public void Throws_when_too_far() =>
        Assert.Throws<ArgumentOutOfRangeException>(() => _sut.FeeFor(200m, 15));
}
```

```text
dotnet test
Passed!  - Failed: 0, Passed: 6, Skipped: 0, Total: 6, Duration: 41 ms
```

| xUnit | Meaning |
|---|---|
| `[Fact]` | A single test |
| `[Theory]` + `[InlineData]` / `[MemberData]` | Parameterised test |
| Constructor | Runs before **each** test (fresh object each time) |
| `IDisposable.Dispose` | Runs after each test |
| `IClassFixture<T>` | Share one expensive object across a class's tests |
| `Assert.Equal`, `True`, `Null`, `Throws`, `Contains` | Built-in assertions |

Libraries like **Shouldly** or **AwesomeAssertions** read more naturally: `fee.ShouldBe(0m)`.

> **Watch out:** Test **behaviour**, not implementation details. Name tests after the rule they check (`Orders_of_500_or_more_get_free_delivery`), so a failure tells you which business rule broke.

> Remember: [Fact] = one case, [Theory] + [InlineData] = many cases; each test gets a fresh class instance.

## Arrange, Act, Assert
**In plain words:** Every good test has **three parts**: **Arrange** (set up the objects and data), **Act** (do the one thing being tested), **Assert** (check the outcome). Keeping them separate makes tests easy to read.

```csharp
[Fact]
public void Coupon_reduces_total_but_never_below_zero()
{
    // Arrange
    var cart = new Cart();
    cart.Add(new CartItem("Idli", Price: 60m, Qty: 1));
    var coupon = new FlatCoupon("WELCOME100", amount: 100m);

    // Act
    var total = cart.TotalWith(coupon);

    // Assert
    Assert.Equal(0m, total);
}
```

Good unit tests are **FIRST**: **F**ast, **I**ndependent (no shared state, any order), **R**epeatable (same result every run: no real clock, network or randomness), **S**elf-validating (pass/fail, no reading output), **T**imely (written with the code).

> **Watch out:** Code that calls `DateTime.Now` directly can't be tested reliably ("is the restaurant open?"). Inject **`TimeProvider`** and use a fake time in tests (`FakeTimeProvider` from Microsoft.Extensions.TimeProvider.Testing).

> Remember: Arrange → Act → Assert; one behaviour per test; no hidden dependencies on time, network or order.

## Mocking: fakes for dependencies
**In plain words:** A unit test should test **one class**, not the database or the email server it talks to. You replace those dependencies with **test doubles** (fakes) that you control. **Mocking libraries** such as **NSubstitute** and **Moq** create them for you: you say what they should return, and later check that they were called correctly.

```csharp
public interface IPaymentGateway { Task<bool> ChargeAsync(int customerId, decimal amount); }
public interface INotifier { Task SendAsync(int customerId, string message); }

public class CheckoutService(IPaymentGateway payments, INotifier notifier)
{
    public async Task<string> CheckoutAsync(int customerId, decimal amount)
    {
        if (!await payments.ChargeAsync(customerId, amount)) return "Payment failed";
        await notifier.SendAsync(customerId, $"Order confirmed, paid {amount}");
        return "Confirmed";
    }
}

// NSubstitute
public class CheckoutServiceTests
{
    private readonly IPaymentGateway _payments = Substitute.For<IPaymentGateway>();
    private readonly INotifier _notifier = Substitute.For<INotifier>();

    [Fact]
    public async Task Sends_confirmation_when_payment_succeeds()
    {
        _payments.ChargeAsync(42, 640m).Returns(true);                     // stub: control the answer
        var sut = new CheckoutService(_payments, _notifier);

        var result = await sut.CheckoutAsync(42, 640m);

        Assert.Equal("Confirmed", result);
        await _notifier.Received(1).SendAsync(42, Arg.Is<string>(m => m.Contains("640")));   // verify the call
    }

    [Fact]
    public async Task Does_not_notify_when_payment_fails()
    {
        _payments.ChargeAsync(Arg.Any<int>(), Arg.Any<decimal>()).Returns(false);
        var sut = new CheckoutService(_payments, _notifier);

        Assert.Equal("Payment failed", await sut.CheckoutAsync(42, 640m));
        await _notifier.DidNotReceive().SendAsync(Arg.Any<int>(), Arg.Any<string>());
    }
}
```

```csharp
// The same stub and verify with Moq
var payments = new Mock<IPaymentGateway>();
payments.Setup(p => p.ChargeAsync(42, 640m)).ReturnsAsync(true);
var notifier = new Mock<INotifier>();
var sut = new CheckoutService(payments.Object, notifier.Object);
await sut.CheckoutAsync(42, 640m);
notifier.Verify(n => n.SendAsync(42, It.IsAny<string>()), Times.Once);
```

| Double | What it does |
|---|---|
| Stub | Returns canned answers ("payment succeeds") |
| Mock | Records calls so you can verify them ("notifier called once") |
| Fake | A working light implementation (an in-memory repository) |

**What to mock:** things at the **boundary** of your code that are slow, external or non-deterministic: HTTP APIs, payment gateways, email/SMS, the clock, message queues. **What not to mock:** your own simple classes, value objects, and the database in integration tests (use a real one there).

> **Watch out:** Over-mocking makes tests that only repeat the implementation ("verify method A then B was called"). They break on every refactor and prove little. Prefer asserting **results**, and verify calls only for real side effects (email sent, payment charged).

> Remember: mock external, slow or random dependencies at the boundary; assert outcomes; verify only meaningful side effects.

## Integration tests with WebApplicationFactory
**In plain words:** **`WebApplicationFactory<Program>`** starts your **real API in memory**, with the real pipeline, DI, routing, filters and serialisation, and gives you an **`HttpClient`** to call it. There's no real network port, so it's fast. You can swap individual services (a fake payment gateway, a test database).

```csharp
// In Program.cs (so the test project can reference it)
public partial class Program { }

public class OrdersApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Get_menu_returns_items_as_json()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/menu/7");

        response.EnsureSuccessStatusCode();
        var items = await response.Content.ReadFromJsonAsync<List<MenuItemDto>>();
        Assert.NotEmpty(items!);
    }

    [Fact]
    public async Task Unknown_restaurant_returns_404_problem_details()
    {
        var client = factory.WithWebHostBuilder(b => b.ConfigureTestServices(services =>
        {
            services.RemoveAll<IPaymentGateway>();
            services.AddSingleton<IPaymentGateway, AlwaysApprovesGateway>();     // swap a real dependency
        })).CreateClient();

        var response = await client.GetAsync("/menu/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }
}
```

> Remember: WebApplicationFactory runs the real app in memory; ConfigureTestServices swaps external dependencies.

## Testcontainers: a real database in tests
**In plain words:** Testing against an in-memory fake database misses real problems: SQL translation, constraints, transactions. **Testcontainers** starts a **real SQL Server or PostgreSQL in Docker** for your tests, and throws it away afterwards.

```csharp
// dotnet add package Testcontainers.MsSql
public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly MsSqlContainer _db = new MsSqlBuilder().WithImage("mcr.microsoft.com/mssql/server:2022-latest").Build();

    public async Task InitializeAsync()
    {
        await _db.StartAsync();                                         // starts a container (a few seconds)
        using var scope = Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<QuickBiteDb>().Database.MigrateAsync();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder) =>
        builder.UseSetting("ConnectionStrings:Db", _db.GetConnectionString());   // point the app at it

    public new Task DisposeAsync() => _db.DisposeAsync().AsTask();
}

public class PlaceOrderTests(ApiFactory api) : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task Placing_an_order_saves_it()
    {
        var client = api.CreateClient();
        var res = await client.PostAsJsonAsync("/api/orders", new { restaurantId = 7, items = new[] { new { menuItemId = 1, qty = 2 } } });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
    }
}
```

| Test database option | Realistic? | Speed | Notes |
|---|---|---|---|
| EF Core InMemory provider | ❌ (no SQL, no constraints) | Fastest | Not recommended for integration tests |
| SQLite in-memory | Partly (different SQL dialect) | Fast | OK for simple cases |
| Testcontainers (real engine) | ✅ | Seconds to start, then fast | Needs Docker; the recommended way |

> **Watch out:** Tests sharing one database can affect each other. Reset data between tests (the **Respawn** library, or a transaction rolled back after each test).

> Remember: integration tests should hit the same database engine as production; Testcontainers makes that easy.

## TDD: test-driven development
**In plain words:** In **TDD** you write the test **first**, watch it **fail**, write just enough code to make it **pass**, then **clean up** the code while the test keeps you safe. This is the **Red → Green → Refactor** loop.

```text
 🔴 Red       write a small failing test:  "orders ≥ 500 get free delivery"   → fails (method doesn't exist yet)
 🟢 Green     write the simplest code that passes:  if (total >= 500) return 0;
 🔵 Refactor  tidy names, remove duplication; tests still green
 ↻ repeat with the next rule:  "under 3 km costs ₹30"
```

Benefits: you only write code you need, every rule is covered by a test, and designs stay testable (small classes, injected dependencies). It works best for business logic with clear rules.

> Remember: Red → Green → Refactor, in tiny steps.

## Interview answers
**Unit vs integration test?**
A unit test checks a single unit (usually one class or method) in isolation, with external dependencies replaced by test doubles. It runs in milliseconds and pinpoints logic errors. An integration test exercises several real components together, such as the HTTP pipeline, DI, EF Core and a real database (via `WebApplicationFactory` and Testcontainers), to catch wiring, configuration, SQL and serialisation problems. It's slower and fewer in number. A healthy suite has many unit tests and a focused set of integration tests.

**What should you mock?**
Dependencies at the boundary of the code under test that are slow, external, non-deterministic or have side effects: third-party HTTP APIs, payment gateways, email/SMS, message brokers, the clock (`TimeProvider`) and randomness. I avoid mocking simple domain classes, value objects or the code under test itself, and I don't mock EF Core's `DbContext` — I use a real database in integration tests. I assert outcomes first, and verify interactions only for meaningful side effects.

**What is TDD?**
Test-driven development: write a failing test for the next small piece of behaviour (red), write the minimum code to pass it (green), then refactor with the tests as a safety net, and repeat. It produces well-tested, testable designs and keeps the scope focused.
