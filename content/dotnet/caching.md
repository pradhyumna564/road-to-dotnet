## What caching is
**In plain words:** A **cache** keeps a **copy of data you already fetched or computed** somewhere fast (memory or Redis), so the next request can reuse it instead of hitting the database or a slow API again. Done well, it makes responses much faster and takes load off the database. The hard part is **keeping the copy fresh enough**.

> **Real life:** A restaurant keeps the 10 most-ordered dishes' sauces pre-made at the counter (the cache) instead of cooking each from scratch (the database). Fast, but the sauce must be thrown out and remade when it gets old (expiry) or the recipe changes (invalidation).

```text
 Request: GET /restaurants/7/menu
   │
   ├─ in cache?  YES → return it (≈1 ms)          "cache hit"
   │
   └─ NO → load from the database (≈40 ms) → store in cache for 5 min → return    "cache miss"
```

What to cache, and what not to:

| Good candidates ✅ | Bad candidates ❌ |
|---|---|
| Restaurant menus, city lists, cuisines (read often, change rarely) | Wallet balance, stock counts that must be exact |
| Results of expensive queries or reports | Data unique to each request |
| Responses from slow third-party APIs (exchange rates) | Anything you can't tolerate being slightly stale |
| Computed values (recommendation lists) | Secrets and personal data in a shared cache, unless protected |

> Remember: cache data that's read often, changes rarely and can be a little stale; always decide how it expires.

## IMemoryCache: cache inside the app
**In plain words:** **`IMemoryCache`** stores objects **in the app's own memory**. It's extremely fast, but each server instance has **its own separate cache**, and it's lost when the app restarts.

```csharp
builder.Services.AddMemoryCache();

public class MenuService(IMemoryCache cache, QuickBiteDb db)
{
    public async Task<List<MenuItemDto>> GetMenuAsync(int restaurantId)
    {
        return (await cache.GetOrCreateAsync($"menu:{restaurantId}", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);   // gone after 10 min, no matter what
            entry.SlidingExpiration = TimeSpan.FromMinutes(2);                  // gone if unused for 2 min
            entry.Size = 1;                                                     // counts towards a size limit, if set
            return await db.MenuItems.AsNoTracking()
                .Where(m => m.RestaurantId == restaurantId)
                .Select(m => new MenuItemDto(m.Id, m.Name, m.Price)).ToListAsync();
        }))!;
    }

    public void MenuChanged(int restaurantId) => cache.Remove($"menu:{restaurantId}");   // invalidate on edit
}
```

| Expiry option | Meaning |
|---|---|
| Absolute | Expires at a fixed time after being added, even if popular |
| Sliding | Expires after a period of **no use**; each read extends it (combine with absolute so it can't live forever) |
| Size limit + priority | Evicts entries when the cache is full |

> **Watch out:** With 3 servers behind a load balancer there are 3 separate memory caches. After an edit, you remove the entry on **one** server, and the other two still serve the old menu until it expires.

> Remember: IMemoryCache = fastest, per-instance, lost on restart; always set an expiry.

## IDistributedCache and Redis
**In plain words:** A **distributed cache** lives **outside** the app, usually in **Redis**, so **every instance shares the same cache**, and it survives app restarts and deployments. It's slower than memory (a network hop, plus serialising to bytes) but still far faster than a database query.

```csharp
// dotnet add package Microsoft.Extensions.Caching.StackExchangeRedis
builder.Services.AddStackExchangeRedisCache(o =>
{
    o.Configuration = builder.Configuration.GetConnectionString("Redis");   // "localhost:6379"
    o.InstanceName = "quickbite:";                                         // key prefix
});

public class MenuService(IDistributedCache cache, QuickBiteDb db)
{
    public async Task<List<MenuItemDto>> GetMenuAsync(int restaurantId, CancellationToken ct)
    {
        var key = $"menu:{restaurantId}";
        var cached = await cache.GetStringAsync(key, ct);
        if (cached is not null) return JsonSerializer.Deserialize<List<MenuItemDto>>(cached)!;    // hit

        var menu = await db.MenuItems.AsNoTracking().Where(m => m.RestaurantId == restaurantId)
            .Select(m => new MenuItemDto(m.Id, m.Name, m.Price)).ToListAsync(ct);                 // miss
        await cache.SetStringAsync(key, JsonSerializer.Serialize(menu),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10) }, ct);
        return menu;
    }
}
```

| | `IMemoryCache` | `IDistributedCache` (Redis) |
|---|---|---|
| Where | Inside each app instance | Separate server shared by all instances |
| Speed | Nanoseconds | About 1 ms (network) |
| Shared across instances | ❌ | ✅ |
| Survives restart/deploy | ❌ | ✅ |
| Stores | Any object | Bytes/strings (you serialise) |
| Invalidation | Per instance only | Once for everyone |

> Remember: distributed cache = shared and survives restarts, at the cost of a network hop and serialisation.

## HybridCache: the best of both
**In plain words:** **`HybridCache`** (.NET 9+) combines a **fast memory cache (L1)** in each instance with a **shared distributed cache (L2)** like Redis. It also fixes the **stampede** problem: if 500 requests miss the cache at the same moment, only **one** of them loads from the database, and the rest wait for that result.

```csharp
// dotnet add package Microsoft.Extensions.Caching.Hybrid
builder.Services.AddStackExchangeRedisCache(o => o.Configuration = redisConn);   // optional L2
builder.Services.AddHybridCache(o => o.DefaultEntryOptions = new HybridCacheEntryOptions
{
    Expiration = TimeSpan.FromMinutes(10),            // L2 (Redis)
    LocalCacheExpiration = TimeSpan.FromMinutes(1)    // L1 (memory): short, so instances stay close to fresh
});

public class MenuService(HybridCache cache, QuickBiteDb db)
{
    public ValueTask<List<MenuItemDto>> GetMenuAsync(int restaurantId, CancellationToken ct) =>
        cache.GetOrCreateAsync(
            $"menu:{restaurantId}",
            async token => await db.MenuItems.AsNoTracking().Where(m => m.RestaurantId == restaurantId)
                .Select(m => new MenuItemDto(m.Id, m.Name, m.Price)).ToListAsync(token),
            tags: [$"restaurant:{restaurantId}"],                       // group entries for invalidation
            cancellationToken: ct);

    public ValueTask MenuChangedAsync(int restaurantId) =>
        cache.RemoveByTagAsync($"restaurant:{restaurantId}");           // drop everything for this restaurant
}
```

```text
 GetOrCreateAsync("menu:7")
   L1 memory hit? ──yes──▶ return (fastest)
        │ no
   L2 Redis hit?  ──yes──▶ copy into L1 → return
        │ no
   Only ONE caller runs the factory (others wait) → store in L2 + L1 → return to all
```

> Remember: HybridCache = memory L1 + Redis L2 + stampede protection + tags, in one simple API. Prefer it in new .NET code.

## Output caching: cache whole responses
**In plain words:** **Output caching** stores the **entire HTTP response** of an endpoint, so repeated requests don't even run your code. It's ideal for public GET endpoints that return the same answer to everyone.

```csharp
builder.Services.AddOutputCache(o =>
{
    o.AddBasePolicy(b => b.Expire(TimeSpan.FromSeconds(30)));
    o.AddPolicy("menu", b => b.Expire(TimeSpan.FromMinutes(5)).SetVaryByRouteValue("id").Tag("menus"));
});

var app = builder.Build();
app.UseOutputCache();

app.MapGet("/restaurants/{id:int}/menu", (int id, MenuService s, CancellationToken ct) => s.GetMenuAsync(id, ct))
   .CacheOutput("menu");

app.MapPut("/restaurants/{id:int}/menu", async (int id, IOutputCacheStore store, CancellationToken ct) =>
{
    // ... save changes ...
    await store.EvictByTagAsync("menus", ct);                  // clear cached menu responses
    return Results.NoContent();
});
```

| Layer | What's cached | Where |
|---|---|---|
| Browser/CDN caching (`Cache-Control` headers) | Response, at the client or edge | Outside your servers |
| Output caching | Full response | Your app (memory or Redis) |
| Data caching (Memory/Hybrid cache) | Objects your code uses | Your app / Redis |

> **Watch out:** By default output caching **skips authenticated requests** and responses that set cookies, so you don't serve one user's data to another. Never cache per-user responses under a shared key.

> Remember: output caching = whole responses for public GETs, varied by route/query, evicted by tag.

## Cache invalidation and expiry strategies
**In plain words:** "There are only two hard things in computer science: cache invalidation and naming things." When the real data changes, the cached copy becomes **stale**. You need a plan for how long staleness is acceptable and how to refresh.

| Strategy | How | Trade-off |
|---|---|---|
| **TTL** (time to live) | Entries expire after N minutes | Simple; data can be up to N minutes stale |
| **Explicit removal** | On update, remove the key or tag | Fresh, but you must remember every place that changes the data |
| **Write-through** | On update, write to the database **and** refresh the cache | Cache always warm; more work on writes |
| **Event-based** | Publish "MenuChanged" → every instance evicts | Works across services; needs messaging |
| **Versioned keys** | `menu:7:v42`; bump the version on change | Old entries just expire unused |

**Cache-aside** (the pattern in all the examples above): the app checks the cache, loads on a miss and stores the result. It's the most common approach.

**Stampede protection:** when a popular key expires, hundreds of requests hit the database together. Fix it with HybridCache (built in), a lock per key, or jittered expiry times (add a random ± few seconds).

> **Watch out:** Combine short TTLs **and** explicit invalidation. If an invalidation is ever missed, the TTL still limits how long the wrong data lives.

> Remember: every cached value needs an expiry and an invalidation plan; cache-aside + TTL + removal on write covers most cases.

## Interview answers
**In-memory vs distributed cache?**
An in-memory cache (`IMemoryCache`) stores objects inside each app instance's process memory. It's the fastest option with no serialisation, but every instance has its own copy, invalidation only affects one instance, and the data is lost on restart. A distributed cache (`IDistributedCache`, usually Redis) is a separate shared store, so all instances see the same data, invalidation happens once, and the cache survives deployments, at the cost of a network round trip and serialisation. In .NET 9+ `HybridCache` combines both: a local L1, a distributed L2, stampede protection and tag-based invalidation.

**What is a cache stampede and how do you prevent it?**
When a popular entry expires or is missing, many concurrent requests miss at once and all hit the database to rebuild it, which can overload it. You prevent it by letting only one caller rebuild the value while the others wait (HybridCache does this automatically, or use a per-key lock), and by adding random jitter to expiry times so many keys don't expire together.

**How do you keep cached data fresh?**
Give every entry a TTL that matches how stale the data is allowed to be. Explicitly remove or refresh entries when the underlying data changes (by key or by tag, or by events for other services), and use short local TTLs in multi-instance setups. Data that must always be exact, like balances or stock, isn't cached.
