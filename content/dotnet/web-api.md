## What a Web API is
**In plain words:** A **Web API** is a program that other programs talk to over HTTP. The QuickBite phone app sends a request like `GET /restaurants/7/menu`, and the API answers with **data** (usually **JSON**), not a web page. Each URL + HTTP method pair is an **endpoint**: one thing the API can do.

> **Real life:** A restaurant counter with a fixed list of things you can ask for. "GET the menu", "POST a new order", "DELETE my order". You don't walk into the kitchen; you use the counter, and you always get answers in the same format.

| HTTP method | Meaning | QuickBite example | Typical success code |
|---|---|---|---|
| `GET` | Read | `GET /orders/1042` | 200 OK |
| `POST` | Create | `POST /orders` | 201 Created |
| `PUT` | Replace | `PUT /restaurants/7` | 200 OK / 204 No Content |
| `PATCH` | Change part | `PATCH /orders/1042` (status only) | 200 OK |
| `DELETE` | Remove | `DELETE /cart/items/3` | 204 No Content |

| Status code | Means |
|---|---|
| 200 / 201 / 204 | Success / created / success with no body |
| 400 | Your request is invalid (bad input) |
| 401 / 403 | Not logged in / logged in but not allowed |
| 404 | That thing doesn't exist |
| 409 | Conflict with current state (already cancelled, out of stock) |
| 422 | Valid format, but breaks a business rule (some APIs use 400 for this too) |
| 429 | Too many requests (rate limited) |
| 500 | Our bug: something crashed on the server |

ASP.NET Core gives you **two styles** for writing endpoints: **controllers** and **minimal APIs**. Both run on the same engine.

> Remember: a Web API = endpoints (method + URL) that accept and return JSON with meaningful status codes.

## Controllers and [ApiController]
**In plain words:** A **controller** is a class that groups related endpoints. Each public method (an **action**) handles one endpoint. The `[ApiController]` attribute switches on helpful API behaviour: it returns a 400 automatically when the input is invalid, and it reads complex parameters from the JSON body by default.

```csharp
[ApiController]
[Route("api/orders")]                                    // base URL for every action in this class
public class OrdersController(IOrderService orders) : ControllerBase
{
    [HttpGet("{id:int}")]                                // GET api/orders/1042
    public async Task<ActionResult<OrderDto>> Get(int id)
    {
        var order = await orders.FindAsync(id);
        return order is null ? NotFound() : Ok(order);   // 404 or 200 + JSON
    }

    [HttpPost]                                           // POST api/orders
    public async Task<ActionResult<OrderDto>> Create(CreateOrderRequest request)
    {
        var created = await orders.PlaceAsync(request);  // request already validated by [ApiController]
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);   // 201 + Location header
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Cancel(int id) =>
        await orders.CancelAsync(id) ? NoContent() : NotFound();
}

// Program.cs
builder.Services.AddControllers();
app.MapControllers();
```

What `[ApiController]` gives you:

| Feature | Without it | With it |
|---|---|---|
| Invalid model | You must check `ModelState.IsValid` yourself | Automatic **400** with error details |
| Complex parameters | Need `[FromBody]` | Assumed to come from the body |
| Error responses | Plain | `ProblemDetails` format |
| Routing | Conventional allowed | Attribute routing **required** |

> Remember: controller = class of related actions; `[ApiController]` + `ControllerBase` is the standard API setup.

> **In real projects:** Large, established codebases mostly use controllers. Their structure (filters, conventions, one class per resource) suits big teams.

## Minimal APIs
**In plain words:** **Minimal APIs** let you define endpoints with **one line each**, using lambdas, with no controller classes. They're faster to write, slightly faster to run, and they're the default in new .NET templates.

```csharp
var orders = app.MapGroup("/api/orders")                 // shared prefix and settings
                .WithTags("Orders")
                .RequireAuthorization();

orders.MapGet("/{id:int}", async (int id, IOrderService svc) =>
    await svc.FindAsync(id) is { } order ? Results.Ok(order) : Results.NotFound());

orders.MapPost("/", async (CreateOrderRequest req, IOrderService svc) =>
{
    var created = await svc.PlaceAsync(req);
    return Results.Created($"/api/orders/{created.Id}", created);
});

orders.MapDelete("/{id:int}", async (int id, IOrderService svc) =>
    await svc.CancelAsync(id) ? Results.NoContent() : Results.NotFound());
```

For bigger apps, put each feature's endpoints in its own file with an extension method:

```csharp
public static class OrderEndpoints
{
    public static RouteGroupBuilder MapOrders(this IEndpointRouteBuilder app)
    {
        var g = app.MapGroup("/api/orders").WithTags("Orders");
        g.MapGet("/{id:int}", GetOrder);
        g.MapPost("/", CreateOrder);
        return g;
    }

    static async Task<Results<Ok<OrderDto>, NotFound>> GetOrder(int id, IOrderService svc) =>
        await svc.FindAsync(id) is { } o ? TypedResults.Ok(o) : TypedResults.NotFound();

    static async Task<Created<OrderDto>> CreateOrder(CreateOrderRequest req, IOrderService svc)
    {
        var o = await svc.PlaceAsync(req);
        return TypedResults.Created($"/api/orders/{o.Id}", o);
    }
}

app.MapOrders();
```

| | Controllers | Minimal APIs |
|---|---|---|
| Code | Classes and attributes | Lambdas or static methods |
| Boilerplate | More | Less |
| Filters | Rich MVC filter pipeline | Endpoint filters (simpler) |
| Model validation | Automatic with `[ApiController]` | Built-in validation (.NET 10) or FluentValidation/filters |
| Native AOT | Not supported | Supported |
| Best for | Large existing apps, teams used to MVC | New services, microservices, vertical slices |

> Remember: same engine, two styles; minimal APIs are lighter, controllers are more structured. Pick one style per project.

## Routing
**In plain words:** **Routing** matches the incoming URL to an endpoint. **Route templates** can contain **parameters** in braces, and **constraints** that restrict what matches (only numbers, only a certain length...).

```csharp
[Route("api/restaurants/{restaurantId:int}/menu")]
public class MenuController : ControllerBase
{
    [HttpGet]                                    // GET api/restaurants/7/menu
    public IActionResult List(int restaurantId) => Ok();

    [HttpGet("{itemId:int}")]                    // GET api/restaurants/7/menu/42
    public IActionResult Get(int restaurantId, int itemId) => Ok();

    [HttpGet("search/{term:minlength(2)}")]      // GET api/restaurants/7/menu/search/pan
    public IActionResult Search(int restaurantId, string term) => Ok();
}
```

| Constraint | Matches |
|---|---|
| `{id:int}` | whole numbers only (`/orders/abc` → 404, not a crash) |
| `{id:guid}` | GUIDs |
| `{slug:alpha}` | letters only |
| `{code:length(6)}` | exactly 6 characters |
| `{page:int:min(1)}` | numbers ≥ 1 |
| `{*path}` | catch-all: the rest of the URL |

> **Watch out:** Use constraints to avoid ambiguous routes: `/orders/{id}` and `/orders/recent` both match "/orders/recent" without the `:int` constraint.

> Remember: route templates with {parameters} and :constraints map URLs to endpoints; use nouns and nesting (`/restaurants/7/menu`).

## Model binding: [FromBody], [FromQuery], [FromRoute]...
**In plain words:** **Model binding** fills your method's parameters from the request automatically: the URL path, the query string, headers, the JSON body or form fields. Attributes say exactly **where** each value comes from.

```csharp
// PUT /api/restaurants/7/menu/42?notify=true
// Header: X-Idempotency-Key: 9f1c...
// Body:   { "name": "Paneer Tikka", "price": 259 }
[HttpPut("{itemId:int}")]
public IActionResult Update(
    [FromRoute] int restaurantId,                 // 7        (path)
    [FromRoute] int itemId,                       // 42       (path)
    [FromQuery] bool notify,                      // true     (?notify=true)
    [FromHeader(Name = "X-Idempotency-Key")] string? key,
    [FromBody] UpdateMenuItemRequest body,        // the JSON body
    [FromServices] IMenuService menu)             // from DI, not from the request
    => Ok();
```

| Attribute | Reads from | Typical use |
|---|---|---|
| `[FromRoute]` | URL path segment | ids: `/orders/{id}` |
| `[FromQuery]` | Query string | filters, paging: `?city=Pune&page=2` |
| `[FromBody]` | Request body (JSON) | the object being created/updated |
| `[FromHeader]` | HTTP header | idempotency keys, API versions |
| `[FromForm]` | Form fields / file uploads | uploading a restaurant logo |
| `[FromServices]` | DI container | services (often automatic) |

Rules of thumb: **only one** `[FromBody]` per action (the body is read once). Simple types (`int`, `string`) come from the route or query by default; complex types come from the body (with `[ApiController]` or in minimal APIs).

```csharp
// Many query parameters → bind them into one object
public record OrderSearch(string? City, string? Status, int Page = 1, int PageSize = 20);

app.MapGet("/api/orders", ([AsParameters] OrderSearch search, IOrderService svc) => svc.SearchAsync(search));
// GET /api/orders?city=Pune&status=Delivered&page=2
```

> Remember: route = which thing, query = how to filter it, body = the data you're sending; attributes make the source explicit.

## Validation
**In plain words:** Never trust input. **Validation** checks a request **before** your business code runs, and returns a clear **400** listing what's wrong. There are two common ways: **DataAnnotations** (attributes on properties) and **FluentValidation** (rules written as code).

```csharp
// DataAnnotations: simple rules as attributes
public record CreateOrderRequest(
    [Required] int RestaurantId,
    [Required, MinLength(1), MaxLength(50)] List<OrderItemRequest> Items,
    [StringLength(200)] string? Note);

public record OrderItemRequest([Range(1, int.MaxValue)] int MenuItemId, [Range(1, 20)] int Qty);
```

```csharp
// FluentValidation: complex or conditional rules, easy to unit test
public class CreateOrderValidator : AbstractValidator<CreateOrderRequest>
{
    public CreateOrderValidator()
    {
        RuleFor(x => x.RestaurantId).GreaterThan(0);
        RuleFor(x => x.Items).NotEmpty().Must(i => i.Count <= 50).WithMessage("At most 50 items per order");
        RuleForEach(x => x.Items).ChildRules(item => item.RuleFor(i => i.Qty).InclusiveBetween(1, 20));
        RuleFor(x => x.Note).MaximumLength(200);
    }
}
```

An invalid request gets an automatic response like this:

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Items[0].Qty": ["The field Qty must be between 1 and 20."],
    "Note": ["The field Note must be a string with a maximum length of 200."]
  }
}
```

| | DataAnnotations | FluentValidation |
|---|---|---|
| Where rules live | Attributes on the model | A separate validator class |
| Conditional / cross-field rules | Awkward | Easy (`When`, `Must`) |
| Async rules (check the database) | No | Yes (`MustAsync`) |
| Built in | Yes | NuGet package |

> **Watch out:** Validation of the *shape* of input ("quantity 1–20") belongs at the API edge. Business rules ("restaurant is open", "item in stock") belong in the domain/service layer, because they need current data.

> Remember: validate at the edge, return 400 with field-level errors, keep business rules in the service layer.

## DTOs and mapping
**In plain words:** A **DTO** (Data Transfer Object) is a simple class or record describing exactly **what goes in or out of the API**. Don't return your database entities directly. They may contain secret fields, have relationships that loop forever when converted to JSON, and tie your API contract to your database design.

```csharp
// Database entity: internal shape
public class Order
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;     // navigation: would serialise the whole customer
    public List<OrderLine> Lines { get; set; } = [];
    public decimal Total { get; set; }
    public string InternalFraudScore { get; set; } = ""; // must never leave the server
}

// DTOs: public contract
public record OrderDto(int Id, string Status, decimal Total, List<OrderLineDto> Lines);
public record OrderLineDto(string Dish, int Qty, decimal Price);

// Manual mapping: explicit, fast, easy to debug
public static class OrderMapping
{
    public static OrderDto ToDto(this Order o) =>
        new(o.Id, o.Status.ToString(), o.Total, o.Lines.Select(l => new OrderLineDto(l.Dish, l.Qty, l.Price)).ToList());
}

// Even better with EF Core: project straight to the DTO in SQL (only needed columns are read)
var dto = await db.Orders.Where(o => o.Id == id)
    .Select(o => new OrderDto(o.Id, o.Status.ToString(), o.Total,
        o.Lines.Select(l => new OrderLineDto(l.Dish, l.Qty, l.Price)).ToList()))
    .SingleOrDefaultAsync();
```

> **Watch out:** Accepting entities as input is just as risky (**over-posting**): a client could send `"InternalFraudScore": "0"` or `"Total": 1` and your code might save it. Input DTOs contain only fields the client is allowed to set.

> Remember: entities stay inside; DTOs (request/response records) form the public contract. Map manually or project with `Select`.

> **In real projects:** Teams use manual mapping or source-generated mappers (Mapperly); reflection-based AutoMapper is less popular now because its mapping errors only show up at run time.

## Filters
**In plain words:** **Filters** run code **before and after an action**, for things that apply to many endpoints but need MVC details: auditing, checking a header, measuring an action's time, changing the result. They can apply globally, per controller or per action.

```csharp
// An action filter that rejects requests without an idempotency key on POST
public class RequireIdempotencyKeyAttribute : ActionFilterAttribute
{
    public override void OnActionExecuting(ActionExecutingContext context)
    {
        if (!context.HttpContext.Request.Headers.ContainsKey("Idempotency-Key"))
            context.Result = new BadRequestObjectResult(new { error = "Idempotency-Key header is required" });   // short-circuit
    }
}

[HttpPost, RequireIdempotencyKey]
public async Task<IActionResult> Pay(PaymentRequest req) => Ok();
```

| Filter type | Runs | Use for |
|---|---|---|
| Authorization | First | Custom access checks |
| Resource | Before model binding | Caching, short-circuiting early |
| Action | Around the action method | Logging arguments, validation, auditing |
| Exception | When the action throws | Mapping exceptions (prefer global handling) |
| Result | Around writing the result | Adding headers, wrapping responses |

> Remember: filters = MVC-level hooks around actions; middleware = HTTP-level hooks around everything.

## Interview answers
**Controllers vs minimal APIs?**
Both run on the same ASP.NET Core routing and hosting. Controllers group actions in classes with attributes, and come with the MVC filter pipeline and automatic model validation through `[ApiController]`. They suit large codebases with established conventions. Minimal APIs define endpoints as lambdas or static methods with less ceremony and slightly better performance, support Native AOT, and organise well with route groups and endpoint filters. They're the default for new services and vertical-slice designs. Choose one style per project for consistency.

**`[FromBody]` vs `[FromQuery]`?**
`[FromBody]` binds a parameter by deserialising the request body, usually JSON. It's used for the object being created or updated, and only one parameter can come from the body. `[FromQuery]` binds from the URL's query string (`?city=Pune&page=2`), typically for filtering, sorting and paging values. Route values identify the resource, query values refine the request, and the body carries the payload.

**Why use DTOs instead of returning entities?**
DTOs decouple the public API contract from the database model, prevent leaking sensitive or internal fields, avoid serialisation problems with navigation properties and cycles, protect against over-posting on input, and let the database schema evolve without breaking clients.
