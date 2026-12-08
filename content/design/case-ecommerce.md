## Inventory reservation
On checkout, **reserve** stock with an expiry (e.g. 10 minutes) instead of decrementing immediately; release it if payment doesn't complete. Prevent overselling with an atomic conditional update: `UPDATE Stock SET qty = qty - 1 WHERE sku = @sku AND qty >= 1`.

## Payment idempotency
Send an idempotency key to the payment provider; store payment state; handle webhooks idempotently; reconcile periodically. Never mark an order paid from the redirect alone — trust the provider's signed webhook.

## Saga across services
Order (Pending) → Inventory reserve → Payment charge → Order confirm. On failure: compensate (release stock, refund) and mark the order Failed. Use the outbox pattern for reliable events.

## Flash sales
Expect a 100× spike: a queue/waiting room in front, pre-loaded stock counters in Redis (atomic `DECR`), rate limiting per user, CDN for product pages, and async order processing.
