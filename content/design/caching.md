## Cache-aside, write-through, write-behind
- **Cache-aside** (most common): read cache → on miss read DB and fill the cache; on write update DB and **delete** the cache key.
- **Write-through**: write to cache and DB together — the cache is always fresh, writes are slower.
- **Write-behind**: write to cache, flush to DB later — fast writes, risk of data loss.

## Eviction: LRU, LFU, TTL
LRU drops the least recently used; LFU the least frequently used; TTL expires entries after a time. Redis supports all three.

## Cache stampede
A popular key expires and thousands of requests hit the DB at once. Fixes: a lock so only one request rebuilds (HybridCache does this), early random refresh, jittered TTLs.

## CDN caching
Set `Cache-Control: public, max-age=3600` on static and rarely changing responses; version file names (`app.3f9a.js`) to bust the cache.

## Interview answers
- **Cache-aside vs write-through?** Cache-aside loads data lazily on a miss and invalidates on write — simple and resilient, but the first read is slow. Write-through updates the cache on every write — always fresh, but every write pays the extra cost and caches data that may never be read.
