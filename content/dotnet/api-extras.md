## Production polish for public APIs
**In plain words:** An API that "works" isn't finished. Before other teams, mobile apps or outside partners rely on it, it needs:
- **documentation** they can read and try,
- **versioning**, so you can change it without breaking them,
- **rate limiting**, so one client can't overload it,
- **CORS**, so browsers are allowed to call it,
- and **pagination, filtering and sorting**, so big lists stay fast.

> **Real life:** Opening a restaurant to the public means more than cooking well: you need a printed menu (docs), a way to change the menu without confusing regulars (versioning), a limit on how many orders one table can place per minute (rate limiting), rules on which delivery partners may collect food (CORS), and serving big orders in courses (pagination).

## OpenAPI, Swagger and Scalar
**In plain words:** **OpenAPI** is a standard JSON/YAML document that describes every endpoint of your API: URLs, parameters, request and response shapes, status codes, auth. From that one file, tools can generate **interactive documentation** (Swagger UI, Scalar), **client code** (C#, TypeScript), and tests. .NET 9+ generates the OpenAPI document **built in**.

```csharp
builder.Services.AddOpenApi();                         // .NET 9+: built-in document generation

var app = builder.Build();
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();                                  // serves /openapi/v1.json
    app.MapScalarApiReference();                       // interactive docs at /scalar (Scalar.AspNetCore package)
}

app.MapGet("/api/orders/{id:int}", GetOrder)
   .WithName("GetOrder")
   .WithSummary("Get one order")
   .WithDescription("Returns the order with its lines. Customers can only see their own orders.")
   .Produces<OrderDto>(StatusCodes.Status200OK)
   .ProducesProblem(StatusCodes.Status404NotFound);
```

Using `TypedResults` (for example `Results<Ok<OrderDto>, NotFound>`) lets the generator discover the response types automatically. For controllers, `[ProducesResponseType]` attributes and XML comments do the same job.

| Tool | What it is |
|---|---|
| OpenAPI | The standard document (the "spec") |
| Swagger UI | Classic interactive web page for an OpenAPI document |
| Scalar | Modern alternative UI, commonly used with .NET 9+ |
| NSwag / Kiota / openapi-generator | Generate typed client code from the document |

> **Watch out:** Interactive docs in production expose your whole API surface. Show them only in development or behind authentication for public APIs.

> Remember: OpenAPI = machine-readable description of the API → docs UIs and generated clients. Built into .NET 9+ with AddOpenApi/MapOpenApi.

> **In real projects:** Frontend teams generate their TypeScript API client from your OpenAPI file in CI, so a breaking change shows up as a compile error on their side.

## API versioning
**In plain words:** Once apps depend on your API, you **can't change it freely**. Removing a field or renaming an endpoint breaks every mobile app already installed on phones. **Versioning** lets you release a new version (`v2`) with the changes while old clients keep using `v1` until they upgrade.

What counts as **breaking** (needs a new version) vs **safe**:

| Breaking ❌ | Safe ✅ |
|---|---|
| Removing or renaming a field or endpoint | Adding a new endpoint |
| Changing a field's type (`price` string → number) | Adding an optional field to a response |
| Making an optional input field required | Adding an optional input field |
| Changing status codes or error format | Performance improvements |
| Changing what a value means | Bug fixes that match the documentation |

Ways to put the version in a request:

| Style | Example | Notes |
|---|---|---|
| URL path | `/api/v1/orders` | Most common: visible, easy to route and cache |
| Query string | `/api/orders?api-version=1.0` | Used by Azure APIs |
| Header | `X-Api-Version: 1` | Clean URLs; harder to try in a browser |
| Media type | `Accept: application/vnd.quickbite.v1+json` | Strict REST style, rarely used |

```csharp
// dotnet add package Asp.Versioning.Http
builder.Services.AddApiVersioning(o =>
{
    o.DefaultApiVersion = new ApiVersion(1);
    o.AssumeDefaultVersionWhenUnspecified = true;
    o.ReportApiVersions = true;                         // response header lists supported versions
}).AddApiExplorer(o => o.GroupNameFormat = "'v'V");

var versions = app.NewApiVersionSet().HasApiVersion(new ApiVersion(1)).HasApiVersion(new ApiVersion(2)).Build();
var orders = app.MapGroup("/api/v{version:apiVersion}/orders").WithApiVersionSet(versions);

orders.MapGet("/{id:int}", (int id) => new { id, total = 640 }).MapToApiVersion(1);                     // v1: total as number
orders.MapGet("/{id:int}", (int id) => new { id, total = new { amount = 640, currency = "INR" } }).MapToApiVersion(2);   // v2: money object
```

> **Watch out:** Don't create a new version for every small change. Add fields compatibly instead. Versions are expensive to run in parallel, so announce a **deprecation date** for old ones (a `Sunset` header) and remove them on schedule.

> Remember: version only for breaking changes; URL versioning (`/api/v1/`) is the most common; deprecate old versions with a date.

## Rate limiting
**In plain words:** **Rate limiting** caps how many requests a client can make in a time window: "100 requests per minute per user". It protects the API from abuse, buggy clients stuck in loops and traffic spikes, and keeps it fair for everyone. Clients over the limit get **429 Too Many Requests**. ASP.NET Core has rate limiting middleware built in.

```csharp
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.OnRejected = (ctx, _) =>
    {
        ctx.HttpContext.Response.Headers.RetryAfter = "60";
        return ValueTask.CompletedTask;
    };

    // Per user (or per IP for anonymous callers): 100 requests per minute
    o.AddPolicy("per-user", http => RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: http.User.Identity?.Name ?? http.Connection.RemoteIpAddress?.ToString() ?? "anon",
        factory: _ => new FixedWindowRateLimiterOptions { PermitLimit = 100, Window = TimeSpan.FromMinutes(1) }));

    // Strict limit for login: stop password guessing
    o.AddSlidingWindowLimiter("login", l => { l.PermitLimit = 5; l.Window = TimeSpan.FromMinutes(5); l.SegmentsPerWindow = 5; });
});

var app = builder.Build();
app.UseRateLimiter();

app.MapGroup("/api").RequireRateLimiting("per-user");
app.MapPost("/auth/login", Login).RequireRateLimiting("login");
```

| Algorithm | How it counts | Good for |
|---|---|---|
| Fixed window | N requests per clock minute | Simple quotas (allows a burst at window edges) |
| Sliding window | N requests in the last minute, in segments | Smoother limits, login protection |
| Token bucket | Tokens refill steadily; each request spends one | Allowing short bursts but a steady average |
| Concurrency | At most N requests **in progress** at once | Protecting slow resources (report generation) |

> **Watch out:** The built-in limiter counts **per instance**. With 4 instances behind a load balancer, "100/min" really allows 400/min. For exact global limits, use a shared store (Redis) or limit at the API gateway.

> Remember: rate limiting → 429 + Retry-After; partition by user or IP; stricter limits on sensitive endpoints like login and OTP.

## CORS
**In plain words:** Browsers have a safety rule, the **same-origin policy**: JavaScript on `https://quickbite.app` may **not** read responses from a *different* origin like `https://api.quickbite.app`, unless that API **explicitly allows it**. **CORS** (Cross-Origin Resource Sharing) is how the API says "these websites may call me". It only affects **browsers**; mobile apps, Postman and servers ignore it.

```text
 Browser at https://quickbite.app
   1. Preflight:  OPTIONS /api/orders
                  Origin: https://quickbite.app
                  Access-Control-Request-Method: POST
   2. API answers: Access-Control-Allow-Origin: https://quickbite.app
                   Access-Control-Allow-Methods: GET, POST
   3. Browser now sends the real POST /api/orders
   (If step 2 doesn't allow it → "blocked by CORS policy" in the browser console)
```

```csharp
builder.Services.AddCors(o => o.AddPolicy("web", p => p
    .WithOrigins("https://quickbite.app", "https://admin.quickbite.app")   // exact origins
    .WithMethods("GET", "POST", "PUT", "DELETE")
    .WithHeaders("Content-Type", "Authorization")
    .AllowCredentials()));                                                    // cookies; needs exact origins

var app = builder.Build();
app.UseCors("web");                 // after routing, BEFORE authentication/authorization
```

> **Watch out:** `AllowAnyOrigin()` combined with credentials is forbidden by browsers, and a wildcard in production lets any website call your API with users' cookies. List exact origins. CORS is **not** a security feature for your API itself: non-browser clients can still call it, so you still need authentication.

> Remember: CORS = the API telling browsers which other websites may call it; list exact origins; UseCors before auth.

## Pagination, filtering and sorting
**In plain words:** Never return "all orders": there could be millions. Return one **page** at a time, let clients **filter** (only Pune, only delivered) and **sort** (newest first), and tell them how to get the next page.

**Offset pagination** (`?page=3&pageSize=20`) is simple, and lets users jump to any page:

```csharp
public record OrderQuery(string? City, string? Status, string? Sort = "-placedAt", int Page = 1, int PageSize = 20);
public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount);

app.MapGet("/api/orders", async ([AsParameters] OrderQuery q, QuickBiteDb db) =>
{
    var pageSize = Math.Clamp(q.PageSize, 1, 100);                      // never trust the client's page size
    IQueryable<Order> query = db.Orders.AsNoTracking();

    if (q.City is not null)   query = query.Where(o => o.City == q.City);        // filtering
    if (q.Status is not null) query = query.Where(o => o.Status == q.Status);

    query = q.Sort switch                                                 // sorting: whitelist, never raw SQL
    {
        "total"     => query.OrderBy(o => o.Total).ThenBy(o => o.Id),
        "-total"    => query.OrderByDescending(o => o.Total).ThenBy(o => o.Id),
        "placedAt"  => query.OrderBy(o => o.PlacedAt).ThenBy(o => o.Id),
        _           => query.OrderByDescending(o => o.PlacedAt).ThenBy(o => o.Id),
    };

    var total = await query.CountAsync();
    var items = await query.Skip((q.Page - 1) * pageSize).Take(pageSize)
        .Select(o => new OrderSummaryDto(o.Id, o.City, o.Status, o.Total)).ToListAsync();
    return new PagedResult<OrderSummaryDto>(items, q.Page, pageSize, total);
});
// GET /api/orders?city=Pune&status=Delivered&sort=-total&page=2&pageSize=20
```

**Cursor (keyset) pagination** (`?after=eyJpZCI6...`) remembers *where you stopped*. It stays fast on huge tables and doesn't skip or repeat rows when new data arrives:

```csharp
// "Give me 20 orders older than the last one I saw"
var page = await db.Orders
    .Where(o => o.PlacedAt < cursor.PlacedAt || (o.PlacedAt == cursor.PlacedAt && o.Id < cursor.Id))
    .OrderByDescending(o => o.PlacedAt).ThenByDescending(o => o.Id)
    .Take(21)                                   // one extra tells us if there's a next page
    .ToListAsync();
```

| | Offset (`page=3`) | Cursor (`after=...`) |
|---|---|---|
| Jump to page 50 | ✅ | ❌ (next/previous only) |
| Speed on deep pages | Slows down (database skips N rows) | Constant |
| New rows while paging | Items can repeat or be skipped | Stable |
| Total count | Easy (extra COUNT query) | Usually omitted |
| Best for | Admin tables with page numbers | Feeds, infinite scroll, sync APIs |

> **Watch out:** Always add a unique **tie-breaker** (`ThenBy(o => o.Id)`) to sorting, or rows with equal values can appear on two pages. And never build `ORDER BY` from raw user input; map allowed sort names to expressions.

> Remember: always page (with a maximum page size), filter and sort on the server through a whitelist; cursors for big or live lists.

## Interview answers
**How do you version an API?**
I only introduce a new version for breaking changes: removing or renaming fields, changing types or semantics. Additive changes are made compatibly. In ASP.NET Core I use the Asp.Versioning package, most often with the version in the URL path (`/api/v1/orders`), though query-string or header versioning are alternatives. Each endpoint is mapped to the versions it supports, the OpenAPI documents are generated per version, supported versions are reported in response headers, and old versions are deprecated with an announced sunset date so they can be removed.

**What is CORS and when do you need it?**
CORS is a browser mechanism that relaxes the same-origin policy. The API returns `Access-Control-Allow-*` headers, often in response to an `OPTIONS` preflight, telling the browser which other origins, methods and headers may call it. You need it when a browser app on one origin calls an API on another. It doesn't protect the API from non-browser clients, so authentication is still required.

**Offset vs cursor pagination?**
Offset pagination uses page number and size (Skip/Take). It's simple and allows jumping to any page, but gets slower on deep pages and can repeat or skip items when data changes. Cursor (keyset) pagination continues from the last seen sort key with a `WHERE` condition. It stays fast on large tables and is stable under inserts, but only supports next and previous, so it fits feeds and infinite scroll.

**How do you protect an API from too many requests?**
With rate limiting: ASP.NET Core's rate limiter middleware partitions limits per user, API key or IP using fixed window, sliding window, token bucket or concurrency algorithms, and rejects excess requests with 429 and a Retry-After header. Login and OTP endpoints get stricter limits, and limits that must be exact across many instances go in a shared store or the API gateway.
