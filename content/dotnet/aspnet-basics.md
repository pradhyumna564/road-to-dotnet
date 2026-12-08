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

## Kestrel
The built-in, cross-platform web server. It can face the internet directly, or sit behind a reverse proxy (IIS, Nginx, Azure Front Door).

## Environments
`ASPNETCORE_ENVIRONMENT` = `Development`, `Staging` or `Production`. It selects `appsettings.{Env}.json` and lets you branch:

```csharp
if (app.Environment.IsDevelopment()) app.MapOpenApi();
```

## Request lifecycle
Kestrel receives the HTTP request → creates `HttpContext` → middleware run in order → routing picks an endpoint → filters and model binding → your action runs → the response flows back out through the middleware in reverse.

## Interview answers
- **Walk through the pipeline.** Request hits Kestrel → middleware (exception handling, HTTPS, static files, routing, CORS, authentication, authorization) → endpoint (controller action or minimal API) → response passes back through the same middleware in reverse order.
