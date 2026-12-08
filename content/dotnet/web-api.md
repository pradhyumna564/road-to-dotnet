## Controllers and [ApiController]
```csharp
[ApiController]
[Route("api/[controller]")]
public class ProductsController(IProductService svc) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDto>> Get(int id)
        => await svc.GetAsync(id) is { } p ? Ok(p) : NotFound();

    [HttpPost]
    public async Task<IActionResult> Create(CreateProductDto dto)
    {
        var id = await svc.CreateAsync(dto);
        return CreatedAtAction(nameof(Get), new { id }, null);
    }
}
```
`[ApiController]` gives automatic 400 responses for invalid models and binding-source inference.

> **In real projects:** Most existing enterprise APIs are controller-based; [ApiController] gives automatic 400s for invalid input.

## Minimal APIs
```csharp
var products = app.MapGroup("/api/products");
products.MapGet("/{id:int}", async (int id, IProductService svc) =>
    await svc.GetAsync(id) is { } p ? Results.Ok(p) : Results.NotFound());
products.MapPost("/", async (CreateProductDto dto, IProductService svc) =>
    Results.Created($"/api/products/{await svc.CreateAsync(dto)}", null));
```

> **In real projects:** Small microservices and new projects map endpoints in a few lines.

## Attribute routing
`[Route("api/orders/{orderId:int}/items")]`, route constraints (`:int`, `:guid`, `:min(1)`), optional parameters (`{page?}`).

> **In real projects:** Clean URLs like `GET /api/customers/{id}/orders`.

## Model binding
Where values come from: `[FromRoute]`, `[FromQuery]`, `[FromBody]` (JSON), `[FromHeader]`, `[FromForm]`, `[FromServices]`.

```csharp
[HttpGet] public IActionResult Search([FromQuery] string? q, [FromQuery] int page = 1) => Ok();
```

> **In real projects:** Query strings, route values and JSON bodies become typed parameters automatically.

## Validation (DataAnnotations, FluentValidation)
```csharp
public record CreateProductDto([Required, StringLength(100)] string Name, [Range(0, 1_000_000)] decimal Price);

public class CreateProductValidator : AbstractValidator<CreateProductDto>
{
    public CreateProductValidator() { RuleFor(x => x.Name).NotEmpty().MaximumLength(100); RuleFor(x => x.Price).GreaterThanOrEqualTo(0); }
}
```

> **In real projects:** Rejecting a negative quantity or an invalid email before it reaches the database.

## DTOs and mapping
Never return EF entities directly. Map to DTOs to control the shape, avoid over-posting and hide internal fields. Map manually, with `Select` projections, or with a mapper (Mapster).

> **In real projects:** Never exposing the EF entity (with password hashes or internal fields) directly in API responses.

## Filters
Run code around actions: authorization filters, resource filters, action filters (before/after the action), exception filters, result filters.

```csharp
public class LogActionFilter(ILogger<LogActionFilter> log) : IActionFilter
{
    public void OnActionExecuting(ActionExecutingContext c) => log.LogInformation("Running {Action}", c.ActionDescriptor.DisplayName);
    public void OnActionExecuted(ActionExecutedContext c) { }
}
```

> **In real projects:** An action filter that logs or audits every admin action without repeating code.

## Interview answers
- **Controllers vs minimal APIs?** Controllers: classes, attributes, filters, conventions — good for large APIs. Minimal APIs: lambdas mapped to routes, less ceremony, slightly faster, with endpoint filters and route groups for structure.
- **[FromBody] vs [FromQuery]?** FromBody reads the JSON request body (one per action); FromQuery reads `?key=value` from the URL.
