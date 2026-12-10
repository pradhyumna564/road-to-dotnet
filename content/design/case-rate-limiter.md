## The problem
**In plain words:** Design a **rate limiter** that caps how many requests a client may make in a time window (e.g. "5 OTP requests per phone number per hour", "100 API calls per minute per API key") and works across **many API servers**.

> **Real life:** A nightclub bouncer with a clicker who lets in at most 50 people per 10 minutes. With several doors, all bouncers must share one count, or each door lets in 50 and the club overflows. That shared count is the hard part.

**Why QuickBite needs it:**
- **Cost and abuse:** every OTP SMS costs money; bots requesting OTPs in a loop can run up a huge bill ("SMS pumping").
- **Security:** slow down password and coupon-code guessing.
- **Fairness:** one partner's buggy integration shouldn't slow the API for everyone.
- **Protection:** shed load before it reaches the database during spikes.

The algorithms themselves are introduced in *API design → Rate limiting algorithms*. This case study is about **building a distributed one**.

## Step 1: Requirements
**Functional:**
- Limit requests by a **key**: user id, API key, IP address, phone number, or a combination.
- **Different rules per endpoint:** `/otp`: 5 per hour per phone; `/search`: 60 per minute per user; partner API: 1,000 per minute per key.
- Over the limit → reject with **`429 Too Many Requests`** and a `Retry-After` header.

**Non-functional:**
- **Low latency:** the check adds at most ~1–2 ms to every request.
- **Accurate across servers:** the limit applies to the total, not per server.
- **Highly available:** if the limiter breaks, the API must not go down with it.
- **Memory-efficient:** millions of keys.

## Step 2: Where does the limiter run?
| Location | Pros | Cons |
|---|---|---|
| **Client** | Saves requests | Can't be trusted: anyone can bypass it |
| **API gateway / edge** (API Management, Front Door, Nginx, Cloudflare) | One place for all services; blocks traffic before it reaches your code | Coarse rules; less business context |
| **Middleware in each service** (ASP.NET Core rate limiter) | Full context (user, plan, endpoint) | Needs a **shared store** to be accurate across instances |

Real systems often do **both**: a coarse per-IP limit at the edge to stop floods, and fine-grained per-user/per-plan limits in the application backed by Redis.

## Step 3: Choosing the algorithm
| Algorithm | Accuracy | Memory per key | Bursts | Verdict |
|---|---|---|---|---|
| Fixed window counter | Allows up to 2× at window edges | 1 counter | Edge bursts | Fine for coarse limits |
| Sliding window log | Exact | One entry **per request** | None | Too much memory for high limits |
| Sliding window counter | Close approximation | 2 counters | Smoothed | Good general choice |
| **Token bucket** | Exact average with controlled bursts | 2 values (tokens, last refill time) | Allowed up to bucket size | **Most common choice** |

> **Real life (fixed window edge problem):** a "100 per minute" limit resets at each new minute. A client sends 100 at 10:00:59 and another 100 at 10:01:00: 200 requests in two seconds, all allowed.

**Sliding window counter, the maths:** count requests in the current minute and the previous minute, and weight the previous one by how much of it still overlaps the last 60 seconds.

```text
At 10:01:15 (25% into the current minute):
  previous window (10:00) = 80 requests, current window (10:01) = 30 requests
  estimate = 30 + 80 × 0.75 = 90   → under the limit of 100, allow
```

## Step 4: Making it distributed with Redis
**The problem:** QuickBite runs 20 API instances. An in-memory counter per instance would allow 20× the limit. All instances need **one shared counter** with **atomic** updates, which is exactly what Redis is good at: in-memory, ~1 ms, single-threaded command execution.

**Naive approach (has a race condition):**
```text
count = GET key          ← two servers both read 99
if count < 100: INCR key ← both increment → 101 requests allowed
```

**Fix 1, fixed window, atomic:** use `INCR` (atomic) and check its result.

```text
count = INCR rl:otp:9876543210:2026-12-11T10     ← returns the new value atomically
if count == 1: EXPIRE rl:otp:9876543210:2026-12-11T10 3600
if count > 5: reject
```

**Fix 2, token bucket, atomic with a Lua script:** a Redis Lua script runs **atomically** (no other command runs in the middle), so read-refill-take-write happens as one step.

```lua
-- KEYS[1] = bucket key; ARGV = capacity, refill_per_sec, now_ms, cost
local cap, rate, now, cost = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3]), tonumber(ARGV[4])
local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1]) or cap                      -- a new bucket starts full
local ts     = tonumber(b[2]) or now
tokens = math.min(cap, tokens + (now - ts) / 1000 * rate)  -- refill for the time that passed
local allowed = 0
if tokens >= cost then tokens = tokens - cost; allowed = 1 end
redis.call('HSET', KEYS[1], 'tokens', tokens, 'ts', now)
redis.call('PEXPIRE', KEYS[1], math.ceil(cap / rate * 1000) * 2)   -- idle buckets disappear on their own
return { allowed, math.floor(tokens) }
```

```csharp
// ASP.NET Core middleware calling the script through StackExchange.Redis
public class RedisRateLimiter(IConnectionMultiplexer redis)
{
    private static readonly string Script = File.ReadAllText("token_bucket.lua");

    public async Task<(bool Allowed, int Remaining)> TryTakeAsync(string key, int capacity, double perSecond)
    {
        try
        {
            var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            var r = (RedisResult[])(await redis.GetDatabase().ScriptEvaluateAsync(Script,
                        new RedisKey[] { $"rl:{key}" }, new RedisValue[] { capacity, perSecond, now, 1 }))!;
            return ((int)r[0] == 1, (int)r[1]);
        }
        catch (RedisException)
        {
            return (true, -1);          // FAIL OPEN: if Redis is down, let traffic through (log + alert)
        }
    }
}

app.Use(async (ctx, next) =>
{
    var limiter = ctx.RequestServices.GetRequiredService<RedisRateLimiter>();
    var user = ctx.User.FindFirst("sub")?.Value ?? ctx.Connection.RemoteIpAddress?.ToString() ?? "anon";
    var (ok, remaining) = await limiter.TryTakeAsync($"api:{user}", capacity: 60, perSecond: 1);
    ctx.Response.Headers["RateLimit-Remaining"] = remaining.ToString();
    if (!ok)
    {
        ctx.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        ctx.Response.Headers.RetryAfter = "1";
        return;
    }
    await next();
});
```

```java
// Spring + Jedis: same Lua script, loaded once
public boolean tryTake(String key, int capacity, double perSecond) {
    try (Jedis jedis = pool.getResource()) {
        List<Long> r = (List<Long>) jedis.evalsha(scriptSha, List.of("rl:" + key),
            List.of(String.valueOf(capacity), String.valueOf(perSecond),
                    String.valueOf(System.currentTimeMillis()), "1"));
        return r.get(0) == 1L;
    } catch (JedisException e) {
        return true;                                  // fail open
    }
}
```

```python
import time, redis

r = redis.Redis()
token_bucket = r.register_script(open("token_bucket.lua").read())

def try_take(key: str, capacity: int, per_second: float) -> bool:
    try:
        allowed, _remaining = token_bucket(keys=[f"rl:{key}"],
                                           args=[capacity, per_second, int(time.time() * 1000), 1])
        return allowed == 1
    except redis.RedisError:
        return True                                   # fail open

# Sliding window LOG variant with a sorted set (exact, more memory):
def sliding_log_allow(key: str, limit: int, window_ms: int) -> bool:
    now = int(time.time() * 1000)
    pipe = r.pipeline()                               # MULTI/EXEC: runs as one transaction
    pipe.zremrangebyscore(key, 0, now - window_ms)    # drop entries older than the window
    pipe.zadd(key, {f"{now}-{time.perf_counter_ns()}": now})
    pipe.zcard(key)
    pipe.pexpire(key, window_ms)
    _, _, count, _ = pipe.execute()
    return count <= limit
```

**Fail open or fail closed?** If Redis is unreachable:
- **Fail open** (allow): the API stays up; you temporarily lose protection. Usual choice for general API limits.
- **Fail closed** (reject): safer for expensive or sensitive actions such as sending OTPs or payment attempts.

> Remember: one shared, atomic counter in Redis (INCR or a Lua script); decide fail-open vs fail-closed per rule.

## Step 5: Rules, headers and the full design
**Rules as configuration** (not code), so they can change without a deployment:

```json
[
  { "name": "otp",     "match": "POST /otp",    "key": "phone",   "algorithm": "fixed-window", "limit": 5,    "window": "1h", "onError": "closed" },
  { "name": "search",  "match": "GET /search*", "key": "user",    "algorithm": "token-bucket", "capacity": 20, "perSecond": 1 },
  { "name": "partner", "match": "/partner/*",   "key": "apiKey",  "algorithm": "token-bucket", "capacity": 1000, "perSecond": 16.7 }
]
```

**Response headers so clients can behave well:**
- `429 Too Many Requests`
- `Retry-After: 30` (seconds to wait)
- `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`

```text
 Client ──► Edge / gateway (coarse per-IP limit, DDoS protection)
              │
              ▼
          API instances (×20) ── rate-limit middleware ──► Redis cluster (shared counters, Lua scripts)
              │                         ▲
              │                  rules loaded from config, refreshed every minute
              ▼
          Business logic
```

**Scaling it:**
- **Redis Cluster** shards keys across nodes, so millions of keys and 100k+ checks per second are fine.
- **Multi-region:** a separate limiter per region is simpler (each region enforces its share); exact global limits need cross-region sync and usually aren't worth the latency.
- **Hot keys** (one huge partner): a local in-memory token bucket per instance that syncs with Redis every few hundred milliseconds trades a little accuracy for less Redis traffic.

> **Watch out:** limiting by IP alone hurts many real users behind one IP (office networks, mobile carriers' NAT). Prefer user id or API key when the user is known; use IP for anonymous endpoints, with generous limits.

## Interview answers
**How would you design a distributed rate limiter?**
Run a check in middleware or at the gateway for every request, keyed by user, API key or IP according to configurable rules. Store counters in a shared Redis cluster so all instances see the same totals, and update them atomically, using `INCR` with expiry for fixed windows or a Lua script for token buckets. Return 429 with `Retry-After` and rate-limit headers, choose fail-open or fail-closed per rule if Redis is down, and add a coarse per-IP limit at the edge.

**Token bucket vs sliding window?**
A token bucket refills at a fixed rate up to a capacity; each request takes a token. It allows short bursts up to the capacity while enforcing the average rate, and stores only two values per key. A sliding window counter approximates requests in the last N seconds using the current and previous window counts, avoiding fixed-window edge bursts with similarly small memory; a sliding window log is exact but stores every request. Token bucket is the most common default.

**How do you avoid race conditions in a Redis-based limiter?**
Never read, compare and write in separate commands from the application. Use atomic operations: `INCR` returns the new count, which you compare afterwards, or a Lua script, which Redis executes atomically, so the refill, the check and the decrement happen as one step. `MULTI/EXEC` pipelines are an option for the sliding log.

**What happens if Redis goes down?**
Decide per rule. For general API traffic, fail open: allow requests, log and alert, so the limiter's outage doesn't become an API outage. For costly or sensitive operations such as OTP sending or login attempts, fail closed or fall back to a local in-memory limiter. Running Redis with replicas and short client timeouts reduces how often this happens.

**Where should rate limiting happen: gateway or application?**
Both, for different purposes. The gateway or edge stops floods and abusive IPs cheaply before they reach your services. The application knows the user, their plan and the business meaning of the endpoint, so fine-grained limits such as OTPs per phone number or calls per subscription tier belong there, backed by a shared store.
