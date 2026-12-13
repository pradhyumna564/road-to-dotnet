## What is caching?
**In plain words:** A **cache** is a small, fast storage area that keeps copies of data you've used recently, so the next time someone asks for it you can answer **without doing the slow work again** (a database query, an API call, a calculation).

> **Real life:** A chef keeps salt, oil and chopped onions right next to the stove instead of walking to the storeroom every time. The storeroom (database) has everything, but it's slow to reach. The counter (cache) is small but instant. The chef refills the counter when something runs out.

**Why it matters in QuickBite:** the restaurant menu page is opened ~6,000 times per second at dinner, but a menu changes maybe twice a day. Reading it from SQL every time (~10 ms and real database load) is wasteful. Reading it from Redis takes ~1 ms; from the server's own memory, microseconds.

**Two numbers to know:**
- **Hit:** the data was in the cache. **Miss:** it wasn't, so we did the slow work.
- **Hit ratio** = hits ÷ total lookups. A good cache often has 90%+. With a 95% hit ratio, the database sees only 5% of the traffic.

**Where caches live (from the user's phone to the database):**

| Layer | Example | What it caches |
|---|---|---|
| Browser / app | HTTP cache, local storage | Images, JS, API responses with `Cache-Control` |
| CDN | Azure Front Door, Cloudflare | Static files, sometimes public API responses |
| Reverse proxy | Nginx, Varnish, output caching | Whole HTTP responses |
| **App memory (local cache)** | `IMemoryCache` | Hot data on **this** server only |
| **Distributed cache** | **Redis** (`IDistributedCache`) | Data shared by **all** servers |
| Database | SQL Server buffer pool | Recently read data pages |

**Local vs distributed cache:**

| | In-memory (`IMemoryCache`) | Distributed (Redis) |
|---|---|---|
| Speed | Fastest (no network) | ~1 ms (one network hop) |
| Shared between servers | No; each server has its own copy | Yes |
| Survives app restart | No | Yes |
| Risk | Servers can disagree after an update | One more system to run |
| Good for | Small, rarely-changing data (config, lookups) | Sessions, menus, user data, rate limits |

Many systems use **both**: check local memory first, then Redis, then the database. .NET 9's **`HybridCache`** does exactly this two-level caching for you.

> Remember: cache = fast copy of slow data. Hit ratio tells you how well it's working.

## Cache-aside (lazy loading) — the default pattern
**In plain words:** The application itself manages the cache: **look in the cache first; if it's not there, read the database, put the result in the cache, and return it.**

> **Real life:** You check your fridge for milk. If it's empty, you go to the shop, buy milk, put it in the fridge, and then drink it. Next time it's already in the fridge.

```text
Read:   App ──► Cache ── hit ──► return
                  │
                 miss
                  ▼
                 DB ──► App writes the value into the cache (with a TTL) ──► return

Write:  App ──► DB (update)  ──► App DELETES the cache key (next read reloads it)
```

```csharp
public class MenuService
{
    private readonly IDistributedCache _cache;       // Redis behind the interface
    private readonly IMenuRepository _db;
    public MenuService(IDistributedCache cache, IMenuRepository db) => (_cache, _db) = (cache, db);

    public async Task<Menu> GetMenuAsync(string restaurantId)
    {
        string key = $"menu:{restaurantId}";
        string? cached = await _cache.GetStringAsync(key);
        if (cached != null) return JsonSerializer.Deserialize<Menu>(cached)!;          // HIT

        Menu menu = await _db.LoadMenuAsync(restaurantId);                              // MISS → database
        await _cache.SetStringAsync(key, JsonSerializer.Serialize(menu),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10) });
        return menu;
    }

    public async Task UpdateMenuAsync(string restaurantId, Menu menu)
    {
        await _db.SaveMenuAsync(restaurantId, menu);       // 1. update the source of truth
        await _cache.RemoveAsync($"menu:{restaurantId}");  // 2. invalidate; the next read reloads it
    }
}
```

```java
public Menu getMenu(String restaurantId) {
    String key = "menu:" + restaurantId;
    String cached = redis.get(key);
    if (cached != null) return json.fromJson(cached, Menu.class);        // hit

    Menu menu = repository.loadMenu(restaurantId);                       // miss
    redis.setex(key, 600, json.toJson(menu));                            // cache for 10 minutes
    return menu;
}

public void updateMenu(String restaurantId, Menu menu) {
    repository.saveMenu(restaurantId, menu);
    redis.del("menu:" + restaurantId);
}
```

```python
def get_menu(restaurant_id):
    key = f"menu:{restaurant_id}"
    cached = redis.get(key)
    if cached:
        return json.loads(cached)                      # hit
    menu = db.load_menu(restaurant_id)                 # miss
    redis.setex(key, 600, json.dumps(menu))            # cache for 10 minutes
    return menu

def update_menu(restaurant_id, menu):
    db.save_menu(restaurant_id, menu)
    redis.delete(f"menu:{restaurant_id}")
```

**Why delete the key on update instead of writing the new value?** If two updates happen at nearly the same time, "write to cache" can leave the *older* value in the cache. Deleting is simpler and safer: the next read always loads the latest data.

**Pros:** simple; only data that's actually requested gets cached; if Redis goes down, the app still works (just slower).
**Cons:** the first request after a miss is slow; data can be stale until the TTL expires or the key is deleted.

### Run it: the complete program

`Main` plays customers opening a menu and the restaurant editing it. Time is a number of minutes so you can see the 10-minute expiry; the "cache" is a dictionary standing in for Redis.

```csharp
using System;
using System.Collections.Generic;

public class FakeDatabase
{
    public int Reads;
    private readonly Dictionary<string, string> _menus = new() { ["R12"] = "Paneer Tikka, Dal Makhani" };
    public string LoadMenu(string id) { Reads++; return _menus[id]; }
    public void SaveMenu(string id, string menu) => _menus[id] = menu;
}

public class FakeCache                                  // stands in for Redis: value + expiry time
{
    private readonly Dictionary<string, (string Value, int ExpiresAt)> _items = new();
    public string? Get(string key, int now) => _items.TryGetValue(key, out var e) && e.ExpiresAt > now ? e.Value : null;
    public void Set(string key, string value, int now, int ttl) => _items[key] = (value, now + ttl);
    public void Remove(string key) => _items.Remove(key);
}

public class MenuService(FakeCache cache, FakeDatabase db)
{
    public string GetMenu(string restaurantId, int now)
    {
        string key = $"menu:{restaurantId}";
        string? cached = cache.Get(key, now);
        if (cached != null) { Console.WriteLine($"t={now}: HIT  -> {cached}"); return cached; }

        string menu = db.LoadMenu(restaurantId);                  // MISS -> database
        cache.Set(key, menu, now, ttl: 10);                         // keep it for 10 minutes
        Console.WriteLine($"t={now}: MISS -> {menu} (loaded from DB)");
        return menu;
    }

    public void UpdateMenu(string restaurantId, string menu, int now)
    {
        db.SaveMenu(restaurantId, menu);                          // 1. update the source of truth
        cache.Remove($"menu:{restaurantId}");                     // 2. delete the cached copy
        Console.WriteLine($"t={now}: menu updated, cache key deleted");
    }
}

public static class Program
{
    public static void Main()
    {
        var db = new FakeDatabase();
        var menus = new MenuService(new FakeCache(), db);

        menus.GetMenu("R12", now: 0);
        menus.GetMenu("R12", now: 1);
        menus.UpdateMenu("R12", "Paneer Tikka, Dal Makhani, Gulab Jamun", now: 2);
        menus.GetMenu("R12", now: 3);
        menus.GetMenu("R12", now: 8);
        menus.GetMenu("R12", now: 14);                             // 11 minutes after it was cached: expired
        Console.WriteLine($"Database reads: {db.Reads} for 5 requests");
    }
}
```

```java
import java.util.HashMap;
import java.util.Map;

class FakeDatabase {
    int reads = 0;
    private final Map<String, String> menus = new HashMap<>(Map.of("R12", "Paneer Tikka, Dal Makhani"));
    String loadMenu(String id) { reads++; return menus.get(id); }
    void saveMenu(String id, String menu) { menus.put(id, menu); }
}

class FakeCache {                                          // stands in for Redis: value + expiry time
    private final Map<String, String> values = new HashMap<>();
    private final Map<String, Integer> expiresAt = new HashMap<>();
    String get(String key, int now) { return values.containsKey(key) && expiresAt.get(key) > now ? values.get(key) : null; }
    void set(String key, String value, int now, int ttl) { values.put(key, value); expiresAt.put(key, now + ttl); }
    void remove(String key) { values.remove(key); expiresAt.remove(key); }
}

class MenuService {
    private final FakeCache cache; private final FakeDatabase db;
    MenuService(FakeCache cache, FakeDatabase db) { this.cache = cache; this.db = db; }

    String getMenu(String restaurantId, int now) {
        String key = "menu:" + restaurantId;
        String cached = cache.get(key, now);
        if (cached != null) { System.out.println("t=" + now + ": HIT  -> " + cached); return cached; }

        String menu = db.loadMenu(restaurantId);                  // MISS -> database
        cache.set(key, menu, now, 10);                              // keep it for 10 minutes
        System.out.println("t=" + now + ": MISS -> " + menu + " (loaded from DB)");
        return menu;
    }

    void updateMenu(String restaurantId, String menu, int now) {
        db.saveMenu(restaurantId, menu);                          // 1. update the source of truth
        cache.remove("menu:" + restaurantId);                     // 2. delete the cached copy
        System.out.println("t=" + now + ": menu updated, cache key deleted");
    }
}

public class Main {
    public static void main(String[] args) {
        FakeDatabase db = new FakeDatabase();
        MenuService menus = new MenuService(new FakeCache(), db);

        menus.getMenu("R12", 0);
        menus.getMenu("R12", 1);
        menus.updateMenu("R12", "Paneer Tikka, Dal Makhani, Gulab Jamun", 2);
        menus.getMenu("R12", 3);
        menus.getMenu("R12", 8);
        menus.getMenu("R12", 14);                                   // 11 minutes after it was cached: expired
        System.out.println("Database reads: " + db.reads + " for 5 requests");
    }
}
```

```python
class FakeDatabase:
    def __init__(self):
        self.reads = 0
        self._menus = {"R12": "Paneer Tikka, Dal Makhani"}
    def load_menu(self, rid):
        self.reads += 1
        return self._menus[rid]
    def save_menu(self, rid, menu):
        self._menus[rid] = menu

class FakeCache:                                   # stands in for Redis: value + expiry time
    def __init__(self):
        self._items = {}
    def get(self, key, now):
        item = self._items.get(key)
        return item[0] if item and item[1] > now else None
    def set(self, key, value, now, ttl):
        self._items[key] = (value, now + ttl)
    def remove(self, key):
        self._items.pop(key, None)

class MenuService:
    def __init__(self, cache, db):
        self.cache, self.db = cache, db

    def get_menu(self, restaurant_id, now):
        key = f"menu:{restaurant_id}"
        cached = self.cache.get(key, now)
        if cached is not None:
            print(f"t={now}: HIT  -> {cached}")
            return cached
        menu = self.db.load_menu(restaurant_id)     # MISS -> database
        self.cache.set(key, menu, now, ttl=10)      # keep it for 10 minutes
        print(f"t={now}: MISS -> {menu} (loaded from DB)")
        return menu

    def update_menu(self, restaurant_id, menu, now):
        self.db.save_menu(restaurant_id, menu)      # 1. update the source of truth
        self.cache.remove(f"menu:{restaurant_id}")  # 2. delete the cached copy
        print(f"t={now}: menu updated, cache key deleted")


if __name__ == "__main__":
    db = FakeDatabase()
    menus = MenuService(FakeCache(), db)

    menus.get_menu("R12", now=0)
    menus.get_menu("R12", now=1)
    menus.update_menu("R12", "Paneer Tikka, Dal Makhani, Gulab Jamun", now=2)
    menus.get_menu("R12", now=3)
    menus.get_menu("R12", now=8)
    menus.get_menu("R12", now=14)                   # 11 minutes after it was cached: expired
    print(f"Database reads: {db.reads} for 5 requests")
```

```cpp
#include <iostream>
#include <map>
#include <optional>
#include <string>
using namespace std;

class FakeDatabase {
public:
    int reads = 0;
    string loadMenu(const string& id) { reads++; return menus_[id]; }
    void saveMenu(const string& id, const string& menu) { menus_[id] = menu; }
private:
    map<string, string> menus_ = {{"R12", "Paneer Tikka, Dal Makhani"}};
};

class FakeCache {                                          // stands in for Redis: value + expiry time
public:
    optional<string> get(const string& key, int now) const {
        auto it = items_.find(key);
        if (it == items_.end() || it->second.second <= now) return nullopt;
        return it->second.first;
    }
    void set(const string& key, const string& value, int now, int ttl) { items_[key] = {value, now + ttl}; }
    void remove(const string& key) { items_.erase(key); }
private:
    map<string, pair<string, int>> items_;
};

class MenuService {
public:
    MenuService(FakeCache& cache, FakeDatabase& db) : cache_(cache), db_(db) {}

    string getMenu(const string& restaurantId, int now) {
        string key = "menu:" + restaurantId;
        if (auto cached = cache_.get(key, now)) { cout << "t=" << now << ": HIT  -> " << *cached << "\n"; return *cached; }

        string menu = db_.loadMenu(restaurantId);                 // MISS -> database
        cache_.set(key, menu, now, 10);                             // keep it for 10 minutes
        cout << "t=" << now << ": MISS -> " << menu << " (loaded from DB)\n";
        return menu;
    }

    void updateMenu(const string& restaurantId, const string& menu, int now) {
        db_.saveMenu(restaurantId, menu);                         // 1. update the source of truth
        cache_.remove("menu:" + restaurantId);                    // 2. delete the cached copy
        cout << "t=" << now << ": menu updated, cache key deleted\n";
    }
private:
    FakeCache& cache_;
    FakeDatabase& db_;
};

int main() {
    FakeDatabase db;
    FakeCache cache;
    MenuService menus(cache, db);

    menus.getMenu("R12", 0);
    menus.getMenu("R12", 1);
    menus.updateMenu("R12", "Paneer Tikka, Dal Makhani, Gulab Jamun", 2);
    menus.getMenu("R12", 3);
    menus.getMenu("R12", 8);
    menus.getMenu("R12", 14);                                       // 11 minutes after it was cached: expired
    cout << "Database reads: " << db.reads << " for 5 requests\n";
}
```

**Output**

```text
t=0: MISS -> Paneer Tikka, Dal Makhani (loaded from DB)
t=1: HIT  -> Paneer Tikka, Dal Makhani
t=2: menu updated, cache key deleted
t=3: MISS -> Paneer Tikka, Dal Makhani, Gulab Jamun (loaded from DB)
t=8: HIT  -> Paneer Tikka, Dal Makhani, Gulab Jamun
t=14: MISS -> Paneer Tikka, Dal Makhani, Gulab Jamun (loaded from DB)
Database reads: 3 for 5 requests
```

> Remember: cache-aside = check cache → miss → load DB → store with TTL. On writes: update the DB, then **delete** the key.

> **In real projects:** This is the pattern behind most `IDistributedCache`/Redis usage in ASP.NET Core apps: product pages, menus, user profiles, permission lists.

## Write-through, write-behind, write-around and read-through
**In plain words:** These patterns differ in **when** the cache and the database are written.

| Pattern | On write | On read | Good for | Risk |
|---|---|---|---|---|
| **Cache-aside** | App writes DB, deletes cache key | App loads on miss | Most read-heavy apps | Short-lived stale data |
| **Read-through** | — | **The cache** loads from the DB on a miss (app only talks to the cache) | Libraries/providers that support it | Needs a smart cache layer |
| **Write-through** | Write cache **and** DB together, synchronously | Always in cache | Data read right after it's written | Slower writes; caches data nobody reads |
| **Write-behind (write-back)** | Write cache now; DB is updated **later** in batches | Always in cache | Very write-heavy data (counters, likes, views) | **Data loss** if the cache dies before flushing |
| **Write-around** | Write DB only; skip the cache | Cache-aside on read | Data written often but rarely read (logs) | First read is a miss |

> **Real life:** **Write-through** is writing a note in your notebook *and* the shared office register at the same moment. **Write-behind** is jotting it in your notebook now and copying everything to the register at the end of the day: fast, but if you lose the notebook before evening, those notes are gone.

**QuickBite examples:**
- Menus and restaurant details → **cache-aside** with a 10-minute TTL.
- "Number of people viewing this restaurant right now" → **write-behind**: increment a Redis counter on every view, save to SQL once a minute. Losing a few seconds of counts is acceptable.
- Order status → **write-through** (or cache-aside with delete): customers refresh it constantly, and it must be correct.

> Remember: cache-aside for most things; write-through when reads follow writes immediately; write-behind for high-volume data you can afford to lose a little of.

## Expiry and eviction: keeping the cache fresh and small
There are two different questions:
1. **Expiry (TTL, time to live):** "How long is this value trustworthy?" After the TTL, it's removed even if there's space.
2. **Eviction:** "The cache is full. Which item do we throw out to make space?"

**Choosing a TTL:**
- Changes rarely, staleness is harmless (city list, categories) → hours.
- Changes sometimes (menus, prices) → minutes, **plus** delete-on-update.
- Must be exact (wallet balance, stock count at checkout) → don't cache, or cache for seconds and re-check at the moment of purchase.

**Eviction policies:**

| Policy | Throws out… | Real-life picture | Good for |
|---|---|---|---|
| **LRU** (least recently used) | The item not used for the longest time | Clearing the clothes you haven't worn in a year | Most workloads (default in many caches) |
| **LFU** (least frequently used) | The item used the fewest times | Removing the apps you've opened only twice | Stable "popular items" workloads |
| **FIFO** | The oldest item added | A queue at the counter | Simple cases |
| **TTL-based** | Items whose time is up | Throwing out milk past its expiry date | Data with a natural freshness |

Redis uses a configurable policy (`maxmemory-policy`, e.g. `allkeys-lru`). `IMemoryCache` can be given a `SizeLimit` and evicts by priority and recency. Implementing an LRU cache yourself is a classic interview question (see *LRU Cache* in DSA and in *LLD practice*).

**Absolute vs sliding expiration (in .NET):**
- **Absolute:** removed X minutes after being added, no matter what.
- **Sliding:** removed X minutes after the **last access**; popular items stay. Combine it with an absolute limit, or a popular item could stay stale forever.

> **Watch out:** "There are only two hard things in computer science: cache invalidation and naming things." Every cache must have an answer to "how does this get updated or removed when the data changes?". Usually: a TTL **and** delete-on-write.

> Remember: TTL controls freshness; eviction (LRU/LFU) controls size.

## Cache stampede, penetration and avalanche
These are the three classic ways a cache can **fail you** under load.

**1. Cache stampede (thundering herd).** A very popular key expires. In the next 50 ms, 2,000 requests miss at the same moment, and all 2,000 query the database for the same data. The database falls over.

> **Real life:** A shop announces "free samples at 5 pm". At 5 pm, everyone rushes the single counter at once, instead of one person collecting a tray for everyone.

**Fixes:**
- **Single flight / locking:** only the **first** request rebuilds the value; the others wait for its result (or get the old value).
- **Early refresh:** refresh a hot key in the background *before* it expires.
- **Stale-while-revalidate:** keep serving the old value while one request fetches the new one.

```csharp
// .NET 9+: HybridCache does local + Redis caching AND stampede protection
// (concurrent misses for the same key run the factory only once)
builder.Services.AddHybridCache();

public class MenuService(HybridCache cache, IMenuRepository db)
{
    public ValueTask<Menu> GetMenuAsync(string restaurantId, CancellationToken ct = default) =>
        cache.GetOrCreateAsync($"menu:{restaurantId}",
            async token => await db.LoadMenuAsync(restaurantId),        // runs once per key, even with 2,000 callers
            new HybridCacheEntryOptions { Expiration = TimeSpan.FromMinutes(10) },
            cancellationToken: ct);
}
```

```java
// Caffeine (Java): a loading cache also loads each key only once at a time
LoadingCache<String, Menu> menus = Caffeine.newBuilder()
    .maximumSize(10_000)
    .expireAfterWrite(Duration.ofMinutes(10))
    .refreshAfterWrite(Duration.ofMinutes(8))        // refresh in the background before expiry
    .build(repository::loadMenu);
```

```python
import asyncio

_locks: dict[str, asyncio.Lock] = {}

async def get_menu(restaurant_id):
    key = f"menu:{restaurant_id}"
    if (cached := await redis.get(key)) is not None:
        return json.loads(cached)
    lock = _locks.setdefault(key, asyncio.Lock())
    async with lock:                                   # only one coroutine rebuilds this key
        if (cached := await redis.get(key)) is not None:
            return json.loads(cached)                  # someone else already rebuilt it
        menu = await db.load_menu(restaurant_id)
        await redis.setex(key, 600, json.dumps(menu))
        return menu
```

**2. Cache penetration.** Requests for data that **doesn't exist** (e.g. `restaurantId=999999`, or an attacker sending random ids) always miss the cache and always hit the database.
**Fixes:** cache the "not found" result too (for a short TTL), validate ids early, or use a **Bloom filter** (a compact structure that can say "definitely not present").

**3. Cache avalanche.** **Many** keys expire at the **same moment** (e.g. all set at startup with a 10-minute TTL), or the whole cache cluster restarts, so a flood of misses hits the database.
**Fixes:** add **random jitter** to TTLs (10 min ± 1 min), warm the cache before traffic arrives, and run Redis with replicas.

> Remember: stampede = one hot key, many misses at once (fix: single flight); penetration = keys that don't exist (fix: cache "not found"); avalanche = many keys expire together (fix: jitter).

> **In real projects:** Flash sales and IPL-final traffic spikes are exactly when stampedes happen. Teams use HybridCache or locks, jittered TTLs and pre-warming scripts before big events.

## CDN and HTTP caching
**In plain words:** Responses can also be cached **outside** your servers: by the browser and by CDN edge servers. You control this with HTTP headers.

| Header | Meaning |
|---|---|
| `Cache-Control: public, max-age=86400` | Anyone (browser, CDN) may cache it for one day |
| `Cache-Control: private, max-age=60` | Only the user's browser may cache it (personal data) |
| `Cache-Control: no-store` | Never cache (bank balances, checkout) |
| `ETag: "v42"` + `If-None-Match` | "Has it changed?" The server replies `304 Not Modified` without the body if not |

```csharp
// ASP.NET Core output caching: cache whole responses on the server
builder.Services.AddOutputCache();
app.UseOutputCache();

app.MapGet("/restaurants/{id}/menu", (string id, MenuService s) => s.GetMenuAsync(id))
   .CacheOutput(p => p.Expire(TimeSpan.FromMinutes(5)).SetVaryByRouteValue("id"));

// Response caching headers for browsers/CDNs on a controller action:
// [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
```

**What a CDN can cache:** images, fonts, JS/CSS bundles (with versioned file names), and **public, identical-for-everyone** API responses (a restaurant's public menu). Never cache personalised responses (my orders, my cart) at a shared CDN.

> Remember: `public` + `max-age` lets CDNs cache; `private` keeps it in the browser only; `no-store` for sensitive data.

## What not to cache, and common mistakes
- **Caching rapidly changing, must-be-correct data** (stock at the moment of checkout, payment status). Read these from the source of truth.
- **No TTL at all**, so stale data lives forever.
- **Caching personal data under a shared key** (e.g. `menu` instead of `menu:{restaurantId}:{language}`), so one user sees another's data.
- **Huge values** (a 5 MB JSON blob). Every read moves 5 MB over the network; cache smaller pieces.
- **Treating the cache as the database.** Redis can lose data on failover; the database is the source of truth.
- **Forgetting the cache is down sometimes.** Wrap cache calls so a Redis outage makes the app slower, not broken.

## Interview answers
**Cache-aside vs write-through?**
In cache-aside, the application reads the cache, and on a miss loads from the database and populates the cache; on writes it updates the database and invalidates the key. It's simple, caches only what's requested, and survives cache outages, but the first read is slow and data can be briefly stale. In write-through, every write goes to the cache and the database synchronously, so reads right after writes are fast and fresh, at the cost of slower writes and caching data that may never be read.

**How do you keep a cache consistent with the database?**
Treat the database as the source of truth: update it first, then delete (not update) the cache key so the next read reloads fresh data, and always set a TTL as a safety net. For stronger needs, publish change events (or use CDC) to invalidate caches across services, and avoid caching data that must be exact at the moment of use, such as stock during checkout.

**What is a cache stampede and how do you prevent it?**
When a hot key expires and many concurrent requests miss at once, all of them hit the database for the same data. Prevent it with single-flight loading (only one request rebuilds the value while others wait or get the stale value), background refresh before expiry, stale-while-revalidate, and jittered TTLs. In .NET 9+, `HybridCache` provides stampede protection out of the box.

**LRU vs LFU eviction?**
LRU evicts the item that hasn't been accessed for the longest time, which suits most workloads where recent data is likely to be used again. LFU evicts the item with the fewest accesses, which keeps long-term popular items but adapts slowly when popularity changes. Redis supports both through `maxmemory-policy`.

**In-memory cache vs distributed cache?**
An in-memory cache (`IMemoryCache`) lives inside one server's process: it's the fastest, but each server has its own copy, which can diverge, and it's lost on restart. A distributed cache like Redis is shared by all servers and survives restarts, at the cost of a network hop. A common approach is two-level caching: local memory for the hottest data, backed by Redis (e.g. .NET 9's `HybridCache`).
