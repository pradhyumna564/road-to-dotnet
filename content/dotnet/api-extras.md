## OpenAPI and Swagger / Scalar
```csharp
builder.Services.AddOpenApi();
app.MapOpenApi();                 // /openapi/v1.json
app.MapScalarApiReference();      // interactive docs UI (Scalar), or use Swagger UI
```

## API versioning
```csharp
builder.Services.AddApiVersioning(o => { o.DefaultApiVersion = new(1); o.ReportApiVersions = true; });
// URL: /api/v1/orders  — or header/query string versions
```
Never break existing clients: add v2 for breaking changes, keep v1 until clients move.

## Rate limiting middleware
```csharp
builder.Services.AddRateLimiter(o => o.AddFixedWindowLimiter("api", l => { l.PermitLimit = 100; l.Window = TimeSpan.FromMinutes(1); }));
app.UseRateLimiter();
app.MapGet("/api/search", Search).RequireRateLimiting("api");   // returns 429 when exceeded
```

## CORS
```csharp
builder.Services.AddCors(o => o.AddPolicy("spa", p => p.WithOrigins("https://shop.example.com").AllowAnyHeader().AllowAnyMethod()));
app.UseCors("spa");
```

## Pagination, filtering, sorting
```csharp
app.MapGet("/api/products", async (ShopDb db, int page = 1, int size = 20, string? q = null) =>
{
    var query = db.Products.AsNoTracking();
    if (!string.IsNullOrWhiteSpace(q)) query = query.Where(p => p.Name.Contains(q));
    var items = await query.OrderBy(p => p.Id).Skip((page - 1) * size).Take(size).ToListAsync();
    return new { page, size, total = await query.CountAsync(), items };
});
```
For big tables, prefer **keyset (cursor) pagination**: `WHERE Id > @lastId ORDER BY Id`.

## Interview answers
- **How do you version an API?** URL segment (`/v1/`), query string or header, using Asp.Versioning. Keep old versions running with a deprecation timeline; only bump for breaking changes.
