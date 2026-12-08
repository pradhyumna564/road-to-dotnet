## Requirements and estimates
Shorten a long URL, redirect from the short one, optional expiry and custom alias, click analytics. Read-heavy (~100:1). 100M new URLs/month → ~40 writes/s, ~4,000 reads/s; 5 years × 1.2B × 500 B ≈ 3 TB.

> **In real projects:** Estimating 100M links and 10B redirects a month decides storage size and cache needs.

## ID generation (base62)
7 base62 characters (`a-z A-Z 0-9`) = 62⁷ ≈ 3.5 trillion codes. Encode a unique numeric ID (from a counter/range allocator or Snowflake-style IDs) in base62 — no collisions. Hashing the URL (MD5 → first 7 chars) needs collision checks.

```csharp
const string Chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
string ToBase62(long n) { var sb = new StringBuilder(); do { sb.Insert(0, Chars[(int)(n % 62)]); n /= 62; } while (n > 0); return sb.ToString(); }
```

```java
static final String CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
static String toBase62(long n) { StringBuilder sb = new StringBuilder(); do { sb.insert(0, CHARS.charAt((int) (n % 62))); n /= 62; } while (n > 0); return sb.toString(); }
```

```python
CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
def to_base62(n: int) -> str:
    out = ""
    while True:
        n, r = divmod(n, 62)
        out = CHARS[r] + out
        if n == 0:
            return out
```

> **In real projects:** bit.ly-style short codes come from encoding a unique numeric id.

## Storage and caching
Key-value lookup `code → long_url` — a NoSQL store (Cosmos DB) or SQL with an index on `code`. Redis cache in front for hot links (cache-aside).

> **In real projects:** Hot links (a viral tweet) are served from cache; the database only sees cache misses.

## Redirect flow
`GET /abc123` → cache → DB → `301` (permanent, browsers cache it, fewer hits) or `302` (temporary, every click reaches you — needed for analytics). Log clicks asynchronously to a queue for analytics.

> **In real projects:** 301 lets browsers cache the redirect; 302 keeps every click visible for analytics.
