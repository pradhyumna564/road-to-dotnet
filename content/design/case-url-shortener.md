## Requirements and estimates
Shorten a long URL, redirect from the short one, optional expiry and custom alias, click analytics. Read-heavy (~100:1). 100M new URLs/month → ~40 writes/s, ~4,000 reads/s; 5 years × 1.2B × 500 B ≈ 3 TB.

## ID generation (base62)
7 base62 characters (`a-z A-Z 0-9`) = 62⁷ ≈ 3.5 trillion codes. Encode a unique numeric ID (from a counter/range allocator or Snowflake-style IDs) in base62 — no collisions. Hashing the URL (MD5 → first 7 chars) needs collision checks.

```csharp
const string Chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
string ToBase62(long n) { var sb = new StringBuilder(); do { sb.Insert(0, Chars[(int)(n % 62)]); n /= 62; } while (n > 0); return sb.ToString(); }
```

## Storage and caching
Key-value lookup `code → long_url` — a NoSQL store (Cosmos DB) or SQL with an index on `code`. Redis cache in front for hot links (cache-aside).

## Redirect flow
`GET /abc123` → cache → DB → `301` (permanent, browsers cache it, fewer hits) or `302` (temporary, every click reaches you — needed for analytics). Log clicks asynchronously to a queue for analytics.
