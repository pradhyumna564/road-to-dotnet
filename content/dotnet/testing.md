## xUnit basics
```csharp
public class PriceCalculatorTests
{
    [Fact]
    public void Applies_ten_percent_discount()
    {
        var calc = new PriceCalculator();
        Assert.Equal(90m, calc.Discounted(100m, 0.10m));
    }

    [Theory]
    [InlineData(100, 0, 100)]
    [InlineData(100, 0.5, 50)]
    public void Discount_cases(decimal price, decimal rate, decimal expected)
        => Assert.Equal(expected, new PriceCalculator().Discounted(price, rate));
}
```

> **In real projects:** Every pull request runs hundreds of unit tests in CI before it can be merged.

## Mocking with Moq or NSubstitute
```csharp
var repo = Substitute.For<IOrderRepo>();
repo.GetAsync(1).Returns(new Order { Id = 1, Total = 500 });
var svc = new OrderService(repo);
var result = await svc.GetTotalAsync(1);
Assert.Equal(500, result);
await repo.Received(1).GetAsync(1);
```

> **In real projects:** Testing order logic without really charging a card, by faking the payment gateway.

## Arrange-act-assert
Set up (arrange), do one thing (act), check (assert). One behaviour per test; name tests after the behaviour.

> **In real projects:** A consistent shape makes tests easy to review and maintain.

## Integration tests with WebApplicationFactory
Spin up the real API in memory and call it over HTTP.

```csharp
public class ProductsApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Get_returns_404_for_missing_product()
    {
        var client = factory.CreateClient();
        var res = await client.GetAsync("/api/products/999");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }
}
```

> **In real projects:** Calling real endpoints in memory catches broken routing, auth and serialization.

## Testcontainers
Start a real SQL Server or Redis in Docker for tests, instead of faking the database.

> **In real projects:** Tests run against a real SQL Server in Docker, catching SQL that works in-memory but fails on the real DB.

## TDD
Red (write a failing test) → Green (simplest code to pass) → Refactor. It forces small, testable designs.

> **In real projects:** Writing the test for a tricky discount rule first makes the expected behaviour explicit.

## Interview answers
- **Unit vs integration test?** A unit test checks one class in isolation with dependencies mocked — fast. An integration test checks several real parts together (API + DB) — slower, catches wiring problems.
- **What should you mock?** External boundaries you don't own or that are slow/non-deterministic: databases, HTTP APIs, clocks, queues. Don't mock the class under test or simple value objects.
