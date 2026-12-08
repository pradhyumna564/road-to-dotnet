## Inventory reservation
On checkout, **reserve** stock with an expiry (e.g. 10 minutes) instead of decrementing immediately; release it if payment doesn't complete. Prevent overselling with an atomic conditional update: `UPDATE Stock SET qty = qty - 1 WHERE sku = @sku AND qty >= 1`.

> **In real projects:** Holding stock for 10 minutes while the customer pays prevents overselling the last item.

## Payment idempotency
Send an idempotency key to the payment provider; store payment state; handle webhooks idempotently; reconcile periodically. Never mark an order paid from the redirect alone — trust the provider's signed webhook.

> **In real projects:** Payment callbacks can arrive twice; idempotent handling stops double-fulfilment.

## Saga across services
Order (Pending) → Inventory reserve → Payment charge → Order confirm. On failure: compensate (release stock, refund) and mark the order Failed. Use the outbox pattern for reliable events.

> **In real projects:** If payment succeeds but shipping fails, compensating steps refund the payment and release stock.

## Flash sales
Expect a 100× spike: a queue/waiting room in front, pre-loaded stock counters in Redis (atomic `DECR`), rate limiting per user, CDN for product pages, and async order processing.

> **In real projects:** Big sale days need queues, pre-warmed caches and stock counters in Redis to survive 100× traffic.
