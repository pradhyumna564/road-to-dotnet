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

## Minimal APIs
```csharp
var products = app.MapGroup("/api/products");
products.MapGet("/{id:int}", async (int id, IProductService svc) =>
    await svc.GetAsync(id) is { } p ? Results.Ok(p) : Results.NotFound());
products.MapPost("/", async (CreateProductDto dto, IProductService svc) =>
    Results.Created($"/api/products/{await svc.CreateAsync(dto)}", null));
```

## Attribute routing
`[Route("api/orders/{orderId:int}/items")]`, route constraints (`:int`, `:guid`, `:min(1)`), optional parameters (`{page?}`).

## Model binding
Where values come from: `[FromRoute]`, `[FromQuery]`, `[FromBody]` (JSON), `[FromHeader]`, `[FromForm]`, `[FromServices]`.

```csharp
[HttpGet] public IActionResult Search([FromQuery] string? q, [FromQuery] int page = 1) => Ok();
```

## Validation (DataAnnotations, FluentValidation)
```csharp
public record CreateProductDto([Required, StringLength(100)] string Name, [Range(0, 1_000_000)] decimal Price);

public class CreateProductValidator : AbstractValidator<CreateProductDto>
{
    public CreateProductValidator() { RuleFor(x => x.Name).NotEmpty().MaximumLength(100); RuleFor(x => x.Price).GreaterThanOrEqualTo(0); }
}
```

## DTOs and mapping
Never return EF entities directly. Map to DTOs to control the shape, avoid over-posting and hide internal fields. Map manually, with `Select` projections, or with a mapper (Mapster).

## Filters
Run code around actions: authorization filters, resource filters, action filters (before/after the action), exception filters, result filters.

```csharp
public class LogActionFilter(ILogger<LogActionFilter> log) : IActionFilter
{
    public void OnActionExecuting(ActionExecutingContext c) => log.LogInformation("Running {Action}", c.ActionDescriptor.DisplayName);
    public void OnActionExecuted(ActionExecutedContext c) { }
}
```

## Interview answers
- **Controllers vs minimal APIs?** Controllers: classes, attributes, filters, conventions — good for large APIs. Minimal APIs: lambdas mapped to routes, less ceremony, slightly faster, with endpoint filters and route groups for structure.
- **[FromBody] vs [FromQuery]?** FromBody reads the JSON request body (one per action); FromQuery reads `?key=value` from the URL.
