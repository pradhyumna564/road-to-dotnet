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

### The code: classes + a `Main` that calls them

`Main` runs two API instances behind a load balancer that share one `FakeRedis`. `EvalTokenBucket` does what the Lua script above does, as one atomic step, so the limit holds across both instances. At the end Redis goes down, and the general API limit fails open while the OTP limit fails closed.

```csharp
using System;
using System.Collections.Generic;

// Stands in for Redis: shared by every API instance; a script runs atomically (one at a time)
public class FakeRedis
{
    private readonly object _gate = new();
    private readonly Dictionary<string, (double Tokens, long LastMs)> _buckets = new();
    public bool Down { get; set; }

    // Same steps as token_bucket.lua: refill, try to take one token, save, all as one atomic step
    public (bool Allowed, int Remaining) EvalTokenBucket(string key, int capacity, double perSecond, long nowMs)
    {
        if (Down) throw new InvalidOperationException("Redis unreachable");
        lock (_gate)
        {
            double tokens = capacity; long last = nowMs;
            if (_buckets.TryGetValue(key, out var b)) (tokens, last) = b;
            tokens = Math.Min(capacity, tokens + (nowMs - last) / 1000.0 * perSecond);
            bool allowed = tokens >= 1;
            if (allowed) tokens -= 1;
            _buckets[key] = (tokens, nowMs);
            return (allowed, (int)Math.Floor(tokens));
        }
    }
}

// One per API instance; every instance talks to the same FakeRedis
public class RateLimiter(string instance, FakeRedis redis)
{
    public string Instance { get; } = instance;

    public (bool Allowed, string Note) TryTake(string key, int capacity, double perSecond, long nowMs, bool failOpen)
    {
        try
        {
            var (allowed, remaining) = redis.EvalTokenBucket(key, capacity, perSecond, nowMs);
            return (allowed, $"remaining {remaining}");
        }
        catch (InvalidOperationException)
        {
            return (failOpen, failOpen ? "Redis down, fail open" : "Redis down, fail closed");
        }
    }
}

public static class Program
{
    static void Request(RateLimiter limiter, string key, long nowMs, bool failOpen)
    {
        var (allowed, note) = limiter.TryTake(key, capacity: 5, perSecond: 1, nowMs, failOpen);
        Console.WriteLine($"  t={nowMs,4} ms {limiter.Instance} {key}: {(allowed ? "200 OK" : "429 rejected")} ({note})");
    }

    public static void Main()
    {
        var redis = new FakeRedis();
        RateLimiter[] api = [new("api-1", redis), new("api-2", redis)];   // two instances behind a load balancer

        Console.WriteLine("User u42: bucket of 5 tokens, refilled at 1 token per second");
        for (int i = 0; i < 7; i++) Request(api[i % 2], "api:u42", 0, failOpen: true);       // alternate instances
        for (int i = 0; i < 3; i++) Request(api[i % 2], "api:u42", 2000, failOpen: true);    // 2 s later: 2 new tokens

        redis.Down = true;
        Console.WriteLine("Redis goes down:");
        Request(api[0], "api:u42", 3000, failOpen: true);            // general API limit: keep serving
        Request(api[1], "otp:9876543210", 3000, failOpen: false);    // sending OTPs: safer to refuse
    }
}
```

```java
import java.util.HashMap;
import java.util.Map;

// Stands in for Redis: shared by every API instance; a script runs atomically (one at a time)
class FakeRedis {
    private final Map<String, double[]> buckets = new HashMap<>();   // key -> {tokens, lastMs}
    boolean down = false;

    // Same steps as token_bucket.lua: refill, try to take one token, save, all as one atomic step
    synchronized int[] evalTokenBucket(String key, int capacity, double perSecond, long nowMs) {
        if (down) throw new IllegalStateException("Redis unreachable");
        double[] b = buckets.getOrDefault(key, new double[] { capacity, nowMs });
        double tokens = Math.min(capacity, b[0] + (nowMs - b[1]) / 1000.0 * perSecond);
        boolean allowed = tokens >= 1;
        if (allowed) tokens -= 1;
        buckets.put(key, new double[] { tokens, nowMs });
        return new int[] { allowed ? 1 : 0, (int) Math.floor(tokens) };
    }
}

// One per API instance; every instance talks to the same FakeRedis
class RateLimiter {
    final String instance;
    private final FakeRedis redis;
    RateLimiter(String instance, FakeRedis redis) { this.instance = instance; this.redis = redis; }

    record Decision(boolean allowed, String note) {}

    Decision tryTake(String key, int capacity, double perSecond, long nowMs, boolean failOpen) {
        try {
            int[] r = redis.evalTokenBucket(key, capacity, perSecond, nowMs);
            return new Decision(r[0] == 1, "remaining " + r[1]);
        } catch (IllegalStateException e) {
            return new Decision(failOpen, failOpen ? "Redis down, fail open" : "Redis down, fail closed");
        }
    }
}

public class Main {
    static void request(RateLimiter limiter, String key, long nowMs, boolean failOpen) {
        RateLimiter.Decision d = limiter.tryTake(key, 5, 1, nowMs, failOpen);
        System.out.println(String.format("  t=%4d ms %s %s: %s (%s)", nowMs, limiter.instance, key,
            d.allowed() ? "200 OK" : "429 rejected", d.note()));
    }

    public static void main(String[] args) {
        FakeRedis redis = new FakeRedis();
        RateLimiter[] api = { new RateLimiter("api-1", redis), new RateLimiter("api-2", redis) };   // two instances

        System.out.println("User u42: bucket of 5 tokens, refilled at 1 token per second");
        for (int i = 0; i < 7; i++) request(api[i % 2], "api:u42", 0, true);        // alternate instances
        for (int i = 0; i < 3; i++) request(api[i % 2], "api:u42", 2000, true);     // 2 s later: 2 new tokens

        redis.down = true;
        System.out.println("Redis goes down:");
        request(api[0], "api:u42", 3000, true);             // general API limit: keep serving
        request(api[1], "otp:9876543210", 3000, false);     // sending OTPs: safer to refuse
    }
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <map>
#include <mutex>
#include <stdexcept>
#include <string>
using namespace std;

// Stands in for Redis: shared by every API instance; a script runs atomically (one at a time)
class FakeRedis {
    mutex gate;
    map<string, pair<double, long long>> buckets;              // key -> {tokens, lastMs}
public:
    bool down = false;

    struct Result { bool allowed; int remaining; };

    // Same steps as token_bucket.lua: refill, try to take one token, save, all as one atomic step
    Result evalTokenBucket(const string& key, int capacity, double perSecond, long long nowMs) {
        if (down) throw runtime_error("Redis unreachable");
        lock_guard lock(gate);
        auto [tokens, last] = buckets.count(key) ? buckets[key] : pair<double, long long>{capacity, nowMs};
        tokens = min((double)capacity, tokens + (nowMs - last) / 1000.0 * perSecond);
        bool allowed = tokens >= 1;
        if (allowed) tokens -= 1;
        buckets[key] = {tokens, nowMs};
        return {allowed, (int)floor(tokens)};
    }
};

// One per API instance; every instance talks to the same FakeRedis
class RateLimiter {
    FakeRedis& redis;
public:
    string instance;
    RateLimiter(string name, FakeRedis& r) : redis(r), instance(move(name)) {}

    pair<bool, string> tryTake(const string& key, int capacity, double perSecond, long long nowMs, bool failOpen) {
        try {
            auto r = redis.evalTokenBucket(key, capacity, perSecond, nowMs);
            return {r.allowed, "remaining " + to_string(r.remaining)};
        } catch (const runtime_error&) {
            return {failOpen, failOpen ? "Redis down, fail open" : "Redis down, fail closed"};
        }
    }
};

void request(RateLimiter& limiter, const string& key, long long nowMs, bool failOpen) {
    auto [allowed, note] = limiter.tryTake(key, 5, 1, nowMs, failOpen);
    printf("  t=%4lld ms %s %s: %s (%s)\n", nowMs, limiter.instance.c_str(), key.c_str(),
           allowed ? "200 OK" : "429 rejected", note.c_str());
}

int main() {
    FakeRedis redis;
    RateLimiter api[] = {RateLimiter("api-1", redis), RateLimiter("api-2", redis)};   // two instances

    printf("User u42: bucket of 5 tokens, refilled at 1 token per second\n");
    for (int i = 0; i < 7; i++) request(api[i % 2], "api:u42", 0, true);           // alternate instances
    for (int i = 0; i < 3; i++) request(api[i % 2], "api:u42", 2000, true);        // 2 s later: 2 new tokens

    redis.down = true;
    printf("Redis goes down:\n");
    request(api[0], "api:u42", 3000, true);              // general API limit: keep serving
    request(api[1], "otp:9876543210", 3000, false);      // sending OTPs: safer to refuse
}
```

**Output**

```text
User u42: bucket of 5 tokens, refilled at 1 token per second
  t=   0 ms api-1 api:u42: 200 OK (remaining 4)
  t=   0 ms api-2 api:u42: 200 OK (remaining 3)
  t=   0 ms api-1 api:u42: 200 OK (remaining 2)
  t=   0 ms api-2 api:u42: 200 OK (remaining 1)
  t=   0 ms api-1 api:u42: 200 OK (remaining 0)
  t=   0 ms api-2 api:u42: 429 rejected (remaining 0)
  t=   0 ms api-1 api:u42: 429 rejected (remaining 0)
  t=2000 ms api-1 api:u42: 200 OK (remaining 1)
  t=2000 ms api-2 api:u42: 200 OK (remaining 0)
  t=2000 ms api-1 api:u42: 429 rejected (remaining 0)
Redis goes down:
  t=3000 ms api-1 api:u42: 200 OK (Redis down, fail open)
  t=3000 ms api-2 otp:9876543210: 429 rejected (Redis down, fail closed)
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
