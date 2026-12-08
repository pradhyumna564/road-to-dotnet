## REST vs gRPC vs GraphQL
- **REST**: resources + HTTP verbs; simple and cacheable — public APIs.
- **gRPC**: binary, contract-first, streaming — internal service calls.
- **GraphQL**: the client asks for exactly the fields it needs — complex UIs that aggregate many sources.

## Pagination
Offset (`?page=3&size=20`) is simple but slow and unstable on big tables. **Cursor/keyset** (`?after=12345`) is fast and stable.

## Idempotency keys
The client sends `Idempotency-Key: <uuid>` on POST; the server stores the key with the result and returns the same result for retries — no double payments.

## Rate limiting algorithms
Token bucket (allows bursts), leaky bucket (smooth output), fixed window (simple, bursty at edges), sliding window (accurate). Return `429` with `Retry-After`.
