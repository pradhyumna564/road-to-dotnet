## Token bucket
Each client has a bucket of N tokens, refilled at R per second; each request takes one; empty → 429. Allows short bursts.

## Sliding window
Count requests in the last 60 seconds using timestamps (sorted set) or a weighted mix of the previous and current fixed windows. More accurate than fixed windows.

## Distributed counters with Redis
All API instances share counters in Redis: `INCR key` + `EXPIRE`, or a Lua script for atomic token-bucket logic. Where to enforce: API gateway (APIM), middleware (`AddRateLimiter` is per-instance unless backed by Redis). Return headers: `X-RateLimit-Remaining`, `Retry-After`.
