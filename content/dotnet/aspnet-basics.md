## Generic host and WebApplication
```csharp
var builder = WebApplication.CreateBuilder(args);   // config, logging, DI container
builder.Services.AddControllers();

var app = builder.Build();                           // the request pipeline
app.UseHttpsRedirection();
app.MapControllers();
app.Run();
```
Everything before `Build()` registers services; everything after configures the pipeline.

> **In real projects:** The same host runs web APIs, worker services and background jobs with DI, config and logging built in.

## Kestrel
The built-in, cross-platform web server. It can face the internet directly, or sit behind a reverse proxy (IIS, Nginx, Azure Front Door).

> **In real projects:** The built-in web server; behind Azure App Service, IIS or nginx it still does the actual HTTP work.

## Environments
`ASPNETCORE_ENVIRONMENT` = `Development`, `Staging` or `Production`. It selects `appsettings.{Env}.json` and lets you branch:

```csharp
if (app.Environment.IsDevelopment()) app.MapOpenApi();
```

> **In real projects:** Development shows detailed errors; Production hides them and uses real connection strings.

## Request lifecycle
Kestrel receives the HTTP request → creates `HttpContext` → middleware run in order → routing picks an endpoint → filters and model binding → your action runs → the response flows back out through the middleware in reverse.

> **In real projects:** Knowing the path request → middleware → routing → endpoint → response is how you debug "why is my filter not running?".

## Interview answers
- **Walk through the pipeline.** Request hits Kestrel → middleware (exception handling, HTTPS, static files, routing, CORS, authentication, authorization) → endpoint (controller action or minimal API) → response passes back through the same middleware in reverse order.
