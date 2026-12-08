## IMemoryCache
```csharp
builder.Services.AddMemoryCache();
public class CatalogService(IMemoryCache cache, ShopDb db)
{
    public Task<List<Category>?> GetCategories() =>
        cache.GetOrCreateAsync("categories", e => { e.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10); return db.Categories.ToListAsync(); });
}
```

> **In real projects:** Caching the country/currency list in one API instance for an hour.

## IDistributedCache and Redis
Shared across all server instances, survives app restarts.

```csharp
builder.Services.AddStackExchangeRedisCache(o => o.Configuration = "localhost:6379");
await cache.SetStringAsync("user:42", json, new() { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5) });
```

> **In real projects:** With 5 API instances behind a load balancer, Redis keeps a shared cache and session data.

## HybridCache
.NET 9+ `HybridCache` combines a fast local in-memory layer with a distributed layer and prevents cache stampedes (only one caller rebuilds a missing entry).

```csharp
var product = await hybridCache.GetOrCreateAsync($"product:{id}", async ct => await db.Products.FindAsync([id], ct));
```

> **In real projects:** Fast local memory cache backed by Redis, with protection against many requests rebuilding the same key at once.

## Output caching
Cache whole HTTP responses:

```csharp
builder.Services.AddOutputCache();
app.UseOutputCache();
app.MapGet("/api/categories", GetCategories).CacheOutput(p => p.Expire(TimeSpan.FromMinutes(5)));
```

> **In real projects:** Caching the whole response of a public product-list endpoint for 60 seconds during a sale.

## Cache invalidation strategies
Time-based expiry (TTL), explicit removal on update (`cache.Remove(key)`), tags (output cache `EvictByTagAsync`), or versioned keys (`product:42:v3`).

> **In real projects:** When a price changes, the product's cache key is removed so customers never see the old price for long.

## Interview answers
- **In-memory vs distributed cache?** In-memory lives in one server's RAM — fastest, but each server has its own copy and it's lost on restart. Distributed (Redis) is shared by all instances and survives restarts, at the cost of a network hop.
