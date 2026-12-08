## REST vs gRPC vs GraphQL
- **REST**: resources + HTTP verbs; simple and cacheable — public APIs.
- **gRPC**: binary, contract-first, streaming — internal service calls.
- **GraphQL**: the client asks for exactly the fields it needs — complex UIs that aggregate many sources.

> **In real projects:** A public partner API uses REST, internal microservices use gRPC, and a mobile app with many screens may use GraphQL to fetch exactly what it needs.

## Pagination
Offset (`?page=3&size=20`) is simple but slow and unstable on big tables. **Cursor/keyset** (`?after=12345`) is fast and stable.

> **In real projects:** Infinite-scroll feeds use cursor pagination so new posts don't shift pages and cause duplicates.

## Idempotency keys
The client sends `Idempotency-Key: <uuid>` on POST; the server stores the key with the result and returns the same result for retries — no double payments.

> **In real projects:** Stripe and Razorpay accept an idempotency key so a double-clicked "Pay" button charges once.

## Rate limiting algorithms
Token bucket (allows bursts), leaky bucket (smooth output), fixed window (simple, bursty at edges), sliding window (accurate). Return `429` with `Retry-After`.

> **In real projects:** Public APIs like GitHub's return 429 with limit headers to keep one client from hurting everyone.
