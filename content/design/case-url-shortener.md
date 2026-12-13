## The problem
**In plain words:** Build a service like bit.ly or tinyurl. A user gives a long URL (`https://quickbite.com/offers/diwali-2026?utm_source=instagram&utm_campaign=...`) and gets a short one (`qb.it/aZ3kP9x`). Anyone opening the short link is **redirected** to the long one.

> **Real life:** A cloakroom token. You hand over a big bag (the long URL) and get a small numbered token (the short code). Show the token later and you get the bag back. The token must be unique, small, and quick to look up.

This is usually the **first** system design question people practise, because it touches every basic: estimates, ID generation, a read-heavy database, caching and HTTP redirects. Follow the 6-step method from *Fundamentals*.

## Step 1: Requirements
**Functional (what it does):**
- Create a short URL for a long URL; optionally a **custom alias** (`qb.it/diwali`) and an **expiry date**.
- Opening the short URL redirects to the long URL.
- (Nice to have) click analytics: count, country, device.

**Non-functional (how well it does it):**
- **Very fast redirects** (p99 under ~50 ms): people are clicking links.
- **Highly available:** a broken link in a printed poster or an SMS can't be fixed later.
- **Short codes must not be guessable in sequence** (so people can't walk through everyone's links).
- **Read-heavy:** one link created, clicked many times.

**Out of scope (say it explicitly):** user accounts and a dashboard UI, link editing, spam detection details.

> Remember: always split requirements into functional and non-functional, and say what's out of scope.

## Step 2: Back-of-the-envelope estimates
| Quantity | Assumption | Result |
|---|---|---|
| New URLs | 100 million per month | 100M ÷ (30 × 86,400 s) ≈ **40 writes/s** (peak ~200/s) |
| Redirects | 100 reads per write | ≈ **4,000 reads/s** (peak ~20,000/s) |
| Total URLs | 5 years | 100M × 60 = **6 billion** rows |
| Storage | ~500 bytes per row (long URL + metadata) | 6B × 500 B ≈ **3 TB** |
| Cache | 20% of URLs get 80% of clicks; cache a day's hot set | Tens of GB: fits in a Redis cluster |

**How long must the code be?** With **base62** characters (`a–z`, `A–Z`, `0–9`):

| Length | Possible codes |
|---|---|
| 6 | 62⁶ ≈ 57 billion |
| 7 | 62⁷ ≈ **3.5 trillion** |

6 billion URLs fit easily into 7 characters with lots of headroom.

> Remember: ~40 writes/s, ~4,000 reads/s, 6 billion rows, 7-character base62 codes. Read-heavy → caching matters most.

## Step 3: API
```text
POST /api/urls
  body:  { "longUrl": "https://...", "customAlias": "diwali", "expiresAt": "2027-01-31" }   (alias, expiry optional)
  201:   { "shortUrl": "https://qb.it/aZ3kP9x", "code": "aZ3kP9x" }
  409:   alias already taken

GET /{code}
  302 Found   Location: https://quickbite.com/offers/diwali-2026?...
  404         unknown code;   410 Gone   expired link
```

**301 or 302 redirect?**

| | 301 Moved Permanently | 302 Found (temporary) |
|---|---|---|
| Browser caches it | Yes: later clicks never reach your server | No: every click comes to you |
| Server load | Lower | Higher |
| Analytics | You lose clicks after the first | You count every click |
| Expiry/edits | Hard (browsers remember) | Easy |

Most commercial shorteners use **302** (or 307) because analytics and control matter. If the system is purely about saving load, 301 is fine.

## Step 4: Generating the short code
This is the heart of the question. Three common approaches:

**Option A: hash the long URL.** `MD5(longUrl)` → take the first 7 base62 characters.
- Same long URL → same code (natural de-duplication).
- **Collisions:** two different URLs can share the first 7 characters. You must check the database and, on a clash, add a salt and re-hash. Gets slower as the table fills.

**Option B: a unique counter, encoded in base62.** Give every new URL the next number (1, 2, 3, …) and convert the number to base62. **No collisions, ever.**
- Problem 1: a single counter is a bottleneck and a single point of failure. Fix: hand out **ranges**. Each app server grabs a block of 1,000,000 ids at a time from a central store (a database row or ZooKeeper/Redis `INCRBY`), then generates codes locally from its block.
- Problem 2: sequential codes are **guessable** (`aZ3kP9x`, then `aZ3kP9y`). Fix: scramble the number first (multiply by a large odd constant modulo 62⁷, or use a reversible permutation) so consecutive ids give unrelated-looking codes.

**Option C: random codes.** Generate 7 random base62 characters and insert with a **unique constraint**; on the (rare) clash, try again. With 3.5 trillion possible codes and 6 billion used, a clash happens about once in 580 attempts, so one retry is cheap. Simple, unguessable, no coordination.

| | Hash | Counter + base62 | Random |
|---|---|---|---|
| Collisions | Possible, must check | None | Rare, retry |
| Coordination | None | Range allocator | None |
| Guessable | No | Yes, unless scrambled | No |
| Same URL → same code | Yes | No | No |

A good interview answer: **counter ranges + base62 (scrambled)**, or **random + unique constraint**; explain the trade-offs.

> **Real life:** counter ranges are like a ticket roll at a deli: each counter gets its own roll of numbers (1–1000, 1001–2000…), so no two staff members ever hand out the same number, and nobody has to ask a central person for each ticket.

```csharp
public static class Base62
{
    private const string Alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

    public static string Encode(long n)
    {
        if (n == 0) return "0";
        var chars = new Stack<char>();
        while (n > 0) { chars.Push(Alphabet[(int)(n % 62)]); n /= 62; }
        return new string(chars.ToArray());
    }

    public static long Decode(string s) => s.Aggregate(0L, (acc, c) => acc * 62 + Alphabet.IndexOf(c));
}

// Each server takes a block of ids, so codes are generated without a network call per URL
public class IdRangeAllocator(IIdStore store)          // store.ReserveBlockAsync(size) → first id of a new block (atomic INCRBY)
{
    private const long BlockSize = 1_000_000;
    private long _next, _end;
    private readonly SemaphoreSlim _gate = new(1, 1);

    public async Task<long> NextIdAsync()
    {
        await _gate.WaitAsync();
        try
        {
            if (_next >= _end) { _next = await store.ReserveBlockAsync(BlockSize); _end = _next + BlockSize; }
            return _next++;
        }
        finally { _gate.Release(); }
    }
}
// code = Base62.Encode(Scramble(id)).PadLeft(7, '0')   — Scramble: a reversible mix so codes aren't sequential
```

```java
public final class Base62 {
    private static final String ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

    public static String encode(long n) {
        if (n == 0) return "0";
        StringBuilder sb = new StringBuilder();
        while (n > 0) { sb.append(ALPHABET.charAt((int) (n % 62))); n /= 62; }
        return sb.reverse().toString();
    }

    public static long decode(String s) {
        long n = 0;
        for (char c : s.toCharArray()) n = n * 62 + ALPHABET.indexOf(c);
        return n;
    }
}
```

```python
import secrets, string

ALPHABET = string.digits + string.ascii_lowercase + string.ascii_uppercase   # 62 characters

def encode(n: int) -> str:
    if n == 0:
        return "0"
    out = []
    while n:
        n, r = divmod(n, 62)
        out.append(ALPHABET[r])
    return "".join(reversed(out))

def decode(s: str) -> int:
    n = 0
    for c in s:
        n = n * 62 + ALPHABET.index(c)
    return n

def random_code(length=7) -> str:                      # Option C: insert with a UNIQUE constraint, retry on clash
    return "".join(secrets.choice(ALPHABET) for _ in range(length))
```

**Custom aliases** go through the same table: insert the alias as the code; the unique constraint rejects one that's taken (`409 Conflict`). Reserve words like `api`, `admin`, `login`.

### Run it: the complete program

`Main` plays two app servers. Each reserves a block of ids from a shared counter (Redis `INCRBY` in real life), then turns ids into Base62 codes with no further network calls.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public static class Base62
{
    private const string Alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

    public static string Encode(long n)
    {
        if (n == 0) return "0";
        var chars = new Stack<char>();
        while (n > 0) { chars.Push(Alphabet[(int)(n % 62)]); n /= 62; }
        return new string(chars.ToArray());
    }

    public static long Decode(string s) => s.Aggregate(0L, (acc, c) => acc * 62 + Alphabet.IndexOf(c));
}

public class SharedCounter                         // stands in for Redis: INCRBY is atomic
{
    private long _value = 100_000;
    public long ReserveBlock(long size) { lock (this) { long first = _value; _value += size; return first; } }
}

public class IdRangeAllocator(string server, SharedCounter store, long blockSize)
{
    private long _next, _end;
    public long NextId()
    {
        if (_next >= _end)
        {
            _next = store.ReserveBlock(blockSize); _end = _next + blockSize;
            Console.WriteLine($"{server} reserved ids {_next}..{_end - 1}");
        }
        return _next++;
    }
}

public static class Program
{
    public static void Main()
    {
        foreach (long n in new long[] { 61, 62, 1_000_000, 56_800_235_583 })
            Console.WriteLine($"Encode({n}) = {Base62.Encode(n)}");
        Console.WriteLine($"Decode(4c92) = {Base62.Decode("4c92")}");

        var counter = new SharedCounter();
        var serverA = new IdRangeAllocator("server-A", counter, blockSize: 1000);
        var serverB = new IdRangeAllocator("server-B", counter, blockSize: 1000);
        foreach (var (name, alloc) in new[] { ("A", serverA), ("B", serverB), ("A", serverA) })
        {
            long id = alloc.NextId();
            Console.WriteLine($"server-{name}: id {id} -> short.ly/{Base62.Encode(id)}");
        }
    }
}
```

```java
class Base62 {
    private static final String ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

    static String encode(long n) {
        if (n == 0) return "0";
        StringBuilder sb = new StringBuilder();
        while (n > 0) { sb.append(ALPHABET.charAt((int) (n % 62))); n /= 62; }
        return sb.reverse().toString();
    }

    static long decode(String s) {
        long acc = 0;
        for (char c : s.toCharArray()) acc = acc * 62 + ALPHABET.indexOf(c);
        return acc;
    }
}

class SharedCounter {                                  // stands in for Redis: INCRBY is atomic
    private long value = 100_000;
    synchronized long reserveBlock(long size) { long first = value; value += size; return first; }
}

class IdRangeAllocator {
    private final String server; private final SharedCounter store; private final long blockSize;
    private long next, end;
    IdRangeAllocator(String server, SharedCounter store, long blockSize) { this.server = server; this.store = store; this.blockSize = blockSize; }

    synchronized long nextId() {
        if (next >= end) {
            next = store.reserveBlock(blockSize); end = next + blockSize;
            System.out.println(server + " reserved ids " + next + ".." + (end - 1));
        }
        return next++;
    }
}

public class Main {
    public static void main(String[] args) {
        for (long n : new long[] { 61, 62, 1_000_000, 56_800_235_583L })
            System.out.println("Encode(" + n + ") = " + Base62.encode(n));
        System.out.println("Decode(4c92) = " + Base62.decode("4c92"));

        SharedCounter counter = new SharedCounter();
        IdRangeAllocator serverA = new IdRangeAllocator("server-A", counter, 1000);
        IdRangeAllocator serverB = new IdRangeAllocator("server-B", counter, 1000);
        String[] names = { "A", "B", "A" };
        IdRangeAllocator[] allocs = { serverA, serverB, serverA };
        for (int i = 0; i < names.length; i++) {
            long id = allocs[i].nextId();
            System.out.println("server-" + names[i] + ": id " + id + " -> short.ly/" + Base62.encode(id));
        }
    }
}
```

```python
import threading

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(n):
    if n == 0:
        return "0"
    chars = []
    while n > 0:
        n, r = divmod(n, 62)
        chars.append(ALPHABET[r])
    return "".join(reversed(chars))

def decode(s):
    acc = 0
    for c in s:
        acc = acc * 62 + ALPHABET.index(c)
    return acc


class SharedCounter:                               # stands in for Redis: INCRBY is atomic
    def __init__(self):
        self._value, self._lock = 100_000, threading.Lock()
    def reserve_block(self, size):
        with self._lock:
            first = self._value
            self._value += size
            return first

class IdRangeAllocator:
    def __init__(self, server, store, block_size):
        self.server, self.store, self.block_size = server, store, block_size
        self._next = self._end = 0
    def next_id(self):
        if self._next >= self._end:
            self._next = self.store.reserve_block(self.block_size)
            self._end = self._next + self.block_size
            print(f"{self.server} reserved ids {self._next}..{self._end - 1}")
        self._next += 1
        return self._next - 1


if __name__ == "__main__":
    for n in [61, 62, 1_000_000, 56_800_235_583]:
        print(f"Encode({n}) = {encode(n)}")
    print(f"Decode(4c92) = {decode('4c92')}")

    counter = SharedCounter()
    server_a = IdRangeAllocator("server-A", counter, 1000)
    server_b = IdRangeAllocator("server-B", counter, 1000)
    for name, alloc in [("A", server_a), ("B", server_b), ("A", server_a)]:
        i = alloc.next_id()
        print(f"server-{name}: id {i} -> short.ly/{encode(i)}")
```

```cpp
#include <algorithm>
#include <iostream>
#include <mutex>
#include <string>
#include <vector>
using namespace std;

const string ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

string encode(long long n) {
    if (n == 0) return "0";
    string s;
    while (n > 0) { s += ALPHABET[n % 62]; n /= 62; }
    reverse(s.begin(), s.end());
    return s;
}

long long decode(const string& s) {
    long long acc = 0;
    for (char c : s) acc = acc * 62 + (long long)ALPHABET.find(c);
    return acc;
}

class SharedCounter {                                  // stands in for Redis: INCRBY is atomic
public:
    long long reserveBlock(long long size) { lock_guard<mutex> g(lock_); long long first = value_; value_ += size; return first; }
private:
    long long value_ = 100000;
    mutex lock_;
};

class IdRangeAllocator {
public:
    IdRangeAllocator(string server, SharedCounter& store, long long blockSize) : server_(move(server)), store_(store), blockSize_(blockSize) {}
    long long nextId() {
        if (next_ >= end_) {
            next_ = store_.reserveBlock(blockSize_); end_ = next_ + blockSize_;
            cout << server_ << " reserved ids " << next_ << ".." << end_ - 1 << "\n";
        }
        return next_++;
    }
private:
    string server_; SharedCounter& store_; long long blockSize_, next_ = 0, end_ = 0;
};

int main() {
    for (long long n : {61LL, 62LL, 1000000LL, 56800235583LL})
        cout << "Encode(" << n << ") = " << encode(n) << "\n";
    cout << "Decode(4c92) = " << decode("4c92") << "\n";

    SharedCounter counter;
    IdRangeAllocator serverA("server-A", counter, 1000), serverB("server-B", counter, 1000);
    vector<pair<string, IdRangeAllocator*>> calls = {{"A", &serverA}, {"B", &serverB}, {"A", &serverA}};
    for (auto& [name, alloc] : calls) {
        long long id = alloc->nextId();
        cout << "server-" << name << ": id " << id << " -> short.ly/" << encode(id) << "\n";
    }
}
```

**Output**

```text
Encode(61) = Z
Encode(62) = 10
Encode(1000000) = 4c92
Encode(56800235583) = ZZZZZZ
Decode(4c92) = 1000000
server-A reserved ids 100000..100999
server-A: id 100000 -> short.ly/q0U
server-B reserved ids 101000..101999
server-B: id 101000 -> short.ly/qh2
server-A: id 100001 -> short.ly/q0V
```

> Remember: 7 base62 characters; generate with counter ranges (scrambled) or random + unique constraint.

## Step 5: Storage and caching
**Data model (one main table):**

```sql
CREATE TABLE ShortUrls (
    Code       VARCHAR(10)   NOT NULL PRIMARY KEY,   -- lookups are always by code
    LongUrl    VARCHAR(2048) NOT NULL,
    CreatedAt  DATETIME2     NOT NULL,
    ExpiresAt  DATETIME2     NULL,
    OwnerId    BIGINT        NULL
);
```

**Which database?** Access is a simple **key → value** lookup, there are no joins, and data is large (3 TB) and growing. Both work:
- **A key-value / NoSQL store** (DynamoDB, Cosmos DB, Cassandra) partitioned by `Code`: scales horizontally with no effort.
- **SQL** (Azure SQL / PostgreSQL) with the code as primary key: fine at this size with read replicas, and later sharded by code.

**Caching the redirects (the most important optimisation):** 4,000–20,000 reads/s, and a small set of links gets most clicks (a viral campaign link).
- Use **cache-aside** with Redis: `code → longUrl`, TTL of a day or so.
- With a 90%+ hit ratio, the database sees only a few hundred reads per second.
- Also cache **"not found"** for a short time so random or mistyped codes can't hammer the database (cache penetration).
- Optionally put the redirect behind a **CDN/edge** for the hottest links.

## Step 6: The high-level design and the redirect flow
```text
                   ┌───────────── create ─────────────┐
 Browser ──► Load balancer ──► URL service (stateless, many instances)
                                   │  create: next id → base62 → INSERT
                                   │  redirect:
                                   ├──► Redis cache  (hit → 302 immediately)
                                   └──► Database     (miss → read, fill cache, 302)
                                   │
                                   └──► "Clicked" event ──► queue ──► analytics workers ──► analytics store
```

**Redirect flow, step by step:**
1. `GET qb.it/aZ3kP9x` reaches any URL-service instance through the load balancer.
2. Look up `aZ3kP9x` in Redis. **Hit** → go to step 4.
3. **Miss** → read the database; if not found (or expired), return 404/410; otherwise store it in Redis.
4. Publish a small "clicked" event to a queue (**asynchronously**; never slow the redirect down for analytics).
5. Return `302` with the `Location` header.

```csharp
app.MapGet("/{code}", async (string code, IDistributedCache cache, UrlRepository repo, IClickPublisher clicks, HttpContext ctx) =>
{
    var longUrl = await cache.GetStringAsync($"url:{code}");
    if (longUrl is null)
    {
        var row = await repo.FindAsync(code);
        if (row is null) return Results.NotFound();
        if (row.ExpiresAt < DateTime.UtcNow) return Results.StatusCode(StatusCodes.Status410Gone);
        longUrl = row.LongUrl;
        await cache.SetStringAsync($"url:{code}", longUrl,
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24) });
    }
    _ = clicks.PublishAsync(code, ctx.Request.Headers.UserAgent.ToString());   // fire-and-forget to a queue
    return Results.Redirect(longUrl, permanent: false);                         // 302
});
```

**Analytics:** the click events flow through a queue (Kafka/Event Hubs) into an analytics store; dashboards read **pre-aggregated** counts (clicks per link per day), never by scanning raw events.

**Expired links:** filtered at read time; a nightly job deletes old rows (and could recycle codes, though most services don't).

## Bottlenecks and follow-ups
- **Hot links** (a link in a TV advert): Redis absorbs them; add a short in-process cache or edge caching for the very top links.
- **Database growth:** shard by `Code` (hash), which is evenly distributed.
- **Availability:** multiple app instances behind the load balancer, Redis with replicas, database replicas, multi-region deployment with geo-DNS for redirects.
- **Abuse:** rate-limit link creation per user/IP; check long URLs against malware/phishing lists; allow reporting.
- **Same long URL twice:** return the existing code (store `hash(longUrl) → code` in an index) or create a new one; ask what the interviewer prefers.

> Remember: the interview is won on ID generation trade-offs, caching the read path, and keeping analytics off the redirect path.

## Interview answers
**How do you generate short codes?**
Encode a unique number in base62: 7 characters give about 3.5 trillion codes. To avoid a central bottleneck, each server reserves a block of ids from an atomic counter and generates codes locally; the number is scrambled with a reversible mix so codes aren't sequential. Alternatively, generate random 7-character codes and rely on a unique constraint with a retry, since collisions are rare. Hashing the long URL works too but needs collision handling.

**301 vs 302 for the redirect?**
A 301 is permanent and cached by browsers, so later clicks skip the server: less load, but no analytics and no way to change or expire the link. A 302 is temporary, so every click reaches the service, which allows counting clicks, expiry and edits. Most shorteners use 302.

**How do you make redirects fast at 20,000 requests per second?**
The redirect path is a key lookup, so put a Redis cache in front of the database using cache-aside with a long TTL; popular links will almost always be hits. Cache "not found" results briefly to prevent penetration, keep app servers stateless behind a load balancer, push click tracking to a queue asynchronously, and for extreme hot links use an in-memory or edge cache.

**SQL or NoSQL for the URL table?**
Access is a single key lookup with no joins, high read volume and billions of rows, which suits a key-value or wide-column store partitioned by code. A relational database also works at a few terabytes with the code as primary key and read replicas, sharded by code later. I'd choose based on the team's operational experience; either is defensible if the access pattern is explained.

**How do you estimate the scale of a URL shortener?**
Start from writes: 100 million new URLs per month is about 40 per second. With a 100:1 read ratio that's about 4,000 redirects per second, with peaks five times higher. Over five years that's about 6 billion URLs; at roughly 500 bytes each that's about 3 TB. Since 62 to the power 7 is about 3.5 trillion, 7-character codes are enough.
