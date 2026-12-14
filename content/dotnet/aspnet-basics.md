## What ASP.NET Core is
**In plain words:** **ASP.NET Core** is .NET's framework for building **web apps and web APIs**. It listens for HTTP requests (a phone app asking "give me the menu of restaurant 7"), runs your C# code, and sends back a response (usually JSON). It handles the hard plumbing for you: networking, routing, security, logging and configuration.

> **Real life:** A restaurant. Customers (browsers and phone apps) send orders (HTTP requests) to the counter. The restaurant has a fixed routine: check the booking, take the order, send it to the right chef, plate the dish, hand it back. ASP.NET Core is that routine; you write the chefs (your endpoints and services).

```text
 QuickBite mobile app                         QuickBite.Api (ASP.NET Core)
 ────────────────────                         ────────────────────────────
 GET /restaurants/7/menu   ─────────────▶     route → endpoint → MenuService → database
                           ◀─────────────     200 OK  { "items": [ ... ] }   (JSON)
```

> Remember: ASP.NET Core turns HTTP requests into calls to your C# code and turns the results back into HTTP responses.

> **In real projects:** Most .NET backend jobs are building and maintaining ASP.NET Core web APIs that mobile apps, single-page apps (React, Angular) and other services call.

## Program.cs: the whole app in one file
**In plain words:** `Program.cs` is where the app starts. It has **two halves**:
1. **Build:** register the *services* your app needs (database, email sender, your own classes), so the framework can create them.
2. **Run:** describe the *pipeline* every request goes through (middleware), map URLs to code (endpoints), then start listening.

```csharp
var builder = WebApplication.CreateBuilder(args);       // 1. host with config, logging and DI ready

// ── Part 1: register services (what the app can USE) ──
builder.Services.AddDbContext<QuickBiteDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("Db")));
builder.Services.AddScoped<IMenuService, MenuService>();
builder.Services.AddProblemDetails();
builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorization();

var app = builder.Build();                               // 2. lock the service list, create the app

// ── Part 2: the request pipeline (what happens to EVERY request, in order) ──
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

// ── Endpoints: which code handles which URL ──
app.MapGet("/restaurants/{id:int}/menu", async (int id, IMenuService menus) =>
    await menus.GetMenuAsync(id) is { } menu ? Results.Ok(menu) : Results.NotFound());

app.Run();                                               // 3. start listening for requests
```

| Phase | Object | What you do there |
|---|---|---|
| Configure | `builder` (`WebApplicationBuilder`) | `builder.Services.Add...`, read `builder.Configuration` |
| Build | `builder.Build()` | Service registrations are frozen |
| Pipeline | `app` (`WebApplication`) | `app.Use...` middleware, `app.Map...` endpoints |
| Run | `app.Run()` | Blocks and serves requests until shutdown |

> **Watch out:** You can't add services after `builder.Build()`. And the order of `app.Use...` lines matters (see the Middleware lesson).

> Remember: Program.cs = register services (builder.Services) → Build() → pipeline (app.Use) + endpoints (app.Map) → Run().

> **In real projects:** Program.cs stays short by moving registrations into extension methods: `builder.Services.AddOrdering()`, `builder.Services.AddInfrastructure(config)`.

## The host and WebApplication
**In plain words:** The **host** is the object that owns everything your app needs while it's alive: configuration, logging, the dependency-injection container, the web server, and any background services. It starts them in the right order and shuts them down cleanly. `WebApplication.CreateBuilder(args)` creates a host with sensible defaults already set up.

What `CreateBuilder` sets up for you:

| Built in | Details |
|---|---|
| Configuration | `appsettings.json`, `appsettings.{Environment}.json`, user secrets (Development), environment variables, command-line args |
| Logging | Console and debug logging, levels from configuration |
| Dependency injection | The service container, with framework services pre-registered |
| Web server | Kestrel |
| Environment | Development / Staging / Production from `ASPNETCORE_ENVIRONMENT` |

**Graceful shutdown:** when the host is told to stop (Ctrl+C, or a container is stopped), it stops accepting new requests, lets the requests already in progress finish (with a timeout), stops background services, then exits.

> Remember: the host = the app's container for config, logging, DI, server and background services; `CreateBuilder` gives you all of it preconfigured.

> **In real projects:** The same generic host runs worker services without any web part (`Host.CreateApplicationBuilder`), for example a queue consumer.

## Kestrel: the web server
**In plain words:** **Kestrel** is the fast, cross-platform web server built into ASP.NET Core. It opens a network port, accepts HTTP connections (HTTP/1.1, HTTP/2, HTTP/3) and hands each request to your pipeline. You don't install it separately; it's part of every ASP.NET Core app.

```text
 Internet ──▶ [ Reverse proxy / load balancer ] ──▶ Kestrel (in your app) ──▶ your pipeline
              Nginx, IIS, Azure Front Door,          port 8080 in a container
              Kubernetes ingress (optional)
              TLS, routing, rate limits
```

Kestrel can face the internet directly, but production setups usually put a **reverse proxy** or load balancer in front to handle HTTPS certificates, spread traffic across several instances, and filter bad traffic.

> **Watch out:** Behind a proxy, your app sees the proxy's IP address and plain HTTP. Add the **Forwarded Headers** middleware so `HttpContext.Connection.RemoteIpAddress` and `Request.Scheme` show the real client values.

> Remember: Kestrel is the built-in web server; a proxy or load balancer in front is common in production.

> **In real projects:** In Docker the app listens on port 8080 (the default since .NET 8), and the platform's load balancer routes traffic to it.

## Environments: Development, Staging, Production
**In plain words:** The same code behaves slightly differently depending on where it's running. The **environment name** comes from the `ASPNETCORE_ENVIRONMENT` variable. It decides which settings file is loaded and lets you turn things on only for developers, such as detailed error pages and Swagger.

```csharp
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();                       // API docs only for developers
}
else
{
    app.UseHsts();                          // force HTTPS in browsers, only in real environments
}
```

| Environment | Typical settings |
|---|---|
| Development (your laptop) | Detailed errors, local database, user secrets, Swagger UI |
| Staging (test server) | Same as production but test data; final checks before release |
| Production (real users) | No detailed errors, real secrets from a vault, HTTPS strict |

In development, the environment usually comes from `Properties/launchSettings.json`. On servers it's set as an environment variable. If nothing is set, the default is **Production**.

> **Watch out:** Never show detailed exception pages in Production; they reveal code paths and sometimes connection strings to attackers.

> Remember: ASPNETCORE_ENVIRONMENT picks appsettings.{Env}.json and lets you switch features per environment; default is Production.

> **In real projects:** CI/CD pipelines deploy the same build to Staging and then Production; only configuration and the environment name change.

## The request lifecycle, step by step
**In plain words:** Every request takes the same trip: in through Kestrel, **down** the middleware pipeline, into **routing** which picks an endpoint, through any **filters**, into **your code**, and then the response travels back **up** the same pipeline in reverse.

```text
 Request: POST /orders  (JSON body, Bearer token)
   │
   ▼  Kestrel parses the HTTP request into an HttpContext
   ▼  Exception handler        (wraps everything below: turns crashes into a 500 ProblemDetails)
   ▼  HTTPS redirection
   ▼  Routing                  (matches "POST /orders" → CreateOrder endpoint)
   ▼  Authentication           (reads the token → who is this user?)
   ▼  Authorization            (is this user allowed to call CreateOrder?)
   ▼  Endpoint: model binding  (JSON body → CreateOrderRequest object) + validation
   ▼  Your code                (OrderService.PlaceAsync → database)
   ▲  Result → JSON            (201 Created { "id": 1042 })
   ▲  ...each middleware can add headers / log / time the response on the way back
 Response
```

**`HttpContext`** is the object that represents one request and its response while it's being handled. It has `Request` (path, headers, body), `Response` (status code, headers, body), `User` (who is logged in), `RequestServices` (the scoped DI container) and `RequestAborted` (a cancellation token that fires if the client disconnects).

> **Real life:** A parcel going through a sorting centre: security scan, address check, sorting belt to the right truck, delivery; the signed receipt comes back through the same desks.

> Remember: Kestrel → middleware (in order) → routing → auth → binding/validation → your endpoint → response back up the pipeline.

> **In real projects:** When a request "does nothing" or returns 401/404 unexpectedly, walk through this list: usually middleware order, routing, or auth is the cause.

## Minimal hosting in practice: a tiny complete API
**In plain words:** This is a complete small ASP.NET Core app. Create it with `dotnet new web`, paste this into `Program.cs` and run `dotnet run`. Then open `/menu/7` in a browser.

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<MenuStore>();                     // our "database"
var app = builder.Build();

app.MapGet("/", () => "QuickBite API is running");
app.MapGet("/menu/{restaurantId:int}", (int restaurantId, MenuStore store) =>
    store.Find(restaurantId) is { } items ? Results.Ok(items) : Results.NotFound(new { error = $"No menu for {restaurantId}" }));
app.MapPost("/menu/{restaurantId:int}", (int restaurantId, MenuItem item, MenuStore store) =>
{
    store.Add(restaurantId, item);
    return Results.Created($"/menu/{restaurantId}", item);
});

app.Run();

public record MenuItem(string Name, decimal Price);

public class MenuStore
{
    private readonly Dictionary<int, List<MenuItem>> _menus = new()
    {
        [7] = [new("Masala Dosa", 120m), new("Filter Coffee", 40m)]
    };
    public List<MenuItem>? Find(int id) => _menus.GetValueOrDefault(id);
    public void Add(int id, MenuItem item) => (_menus.TryGetValue(id, out var list) ? list : _menus[id] = []).Add(item);
}
```

```text
GET  /menu/7   → 200 [{"name":"Masala Dosa","price":120},{"name":"Filter Coffee","price":40}]
GET  /menu/9   → 404 {"error":"No menu for 9"}
POST /menu/9   {"name":"Idli","price":60}  → 201 Created
```

> Remember: a whole working API fits in one file; larger apps just organise the same pieces into more files.

## Interview answers
**Walk through the ASP.NET Core request pipeline.**
Kestrel receives the HTTP request and creates an `HttpContext`. The request then passes through the middleware pipeline in the order it was registered: typically exception handling, HTTPS redirection, static files, routing, CORS, authentication, authorization, and any custom middleware. Routing selects the endpoint. For controllers, filters run around the action, and model binding and validation turn the request into parameters. The endpoint runs your code, which usually calls services resolved from DI, and returns a result. That result is written to the response, and the response travels back up through the middleware in reverse order, so each one can add headers, log or measure timing. Any middleware can also short-circuit and return early (for example, authorization returning 401).

**What does `WebApplication.CreateBuilder` do?**
It creates a host preconfigured with configuration sources (appsettings files, environment-specific files, user secrets in development, environment variables, command line), logging, the dependency-injection container, Kestrel, and the environment name. You then register services on `builder.Services` and call `Build()` to get the `WebApplication`, where you configure middleware and endpoints.

**What is Kestrel and do you need IIS or Nginx?**
Kestrel is ASP.NET Core's built-in, cross-platform web server. It can serve traffic directly, but production deployments often put a reverse proxy or load balancer in front of it, to handle TLS, load balancing and protection, and add the forwarded-headers middleware so the app sees the real client IP and scheme.
