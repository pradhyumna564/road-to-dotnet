## What makes a good API?
**In plain words:** An **API** is the contract that lets one program use another: which requests it accepts, and what it sends back. A good API is **predictable** (it behaves the way people guess), **hard to misuse**, **safe to retry**, and **can evolve** without breaking the apps already using it.

> **Real life:** A restaurant menu is an API. It tells you what you can order, what each item contains and what it costs. A good menu uses clear names, keeps "Paneer Tikka" meaning the same thing every week, and when the recipe changes a lot, it adds "Paneer Tikka (new)" instead of surprising regular customers.

> Remember: design APIs for the **people calling them**: clear names, consistent patterns, helpful errors, and no breaking changes.

## REST basics: resources, verbs and status codes
**In plain words:** **REST** models your system as **resources** (nouns, with URLs) and uses the standard **HTTP methods** (verbs) to act on them.

**Resources are nouns, in the plural:**

| Good | Avoid |
|---|---|
| `GET /restaurants/42/menu` | `GET /getMenuForRestaurant?id=42` |
| `POST /orders` | `POST /createOrder` |
| `GET /customers/7/orders` | `GET /orders/getByCustomer/7` |

**HTTP methods:**

| Method | Meaning | Safe? (no changes) | Idempotent? (repeat = same effect) |
|---|---|---|---|
| `GET` | Read | Yes | Yes |
| `POST` | Create / trigger an action | No | **No** (twice = two orders) |
| `PUT` | Replace the whole resource | No | Yes |
| `PATCH` | Change some fields | No | Usually not guaranteed |
| `DELETE` | Remove | No | Yes |

**Status codes you'll use most:**

| Code | Meaning | QuickBite example |
|---|---|---|
| `200 OK` | Success with a body | Menu returned |
| `201 Created` | Something was created (+ `Location` header) | Order placed |
| `202 Accepted` | Accepted, will be processed later | Refund requested |
| `204 No Content` | Success, nothing to return | Address deleted |
| `400 Bad Request` | The input is invalid | Quantity is −2 |
| `401 Unauthorized` | Not logged in / bad token | Missing JWT |
| `403 Forbidden` | Logged in, but not allowed | Customer tries to edit a restaurant |
| `404 Not Found` | Doesn't exist | Unknown order id |
| `409 Conflict` | Clashes with current state | Cancelling a delivered order |
| `422 Unprocessable Entity` | Valid format, but breaks a business rule | Coupon not valid for this restaurant |
| `429 Too Many Requests` | Rate limit hit | Too many OTP requests |
| `500` / `503` | Server error / temporarily unavailable | Bug / maintenance |

**Errors should be consistent and helpful.** ASP.NET Core uses the standard **Problem Details** format (RFC 9457):

```json
{
  "type": "https://quickbite.com/errors/restaurant-closed",
  "title": "Restaurant is closed",
  "status": 409,
  "detail": "Spice Garden opens at 11:00.",
  "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
}
```

> Remember: nouns in URLs, HTTP verbs for actions, the right status code, and one consistent error format.

> **In real projects:** ASP.NET Core controllers/minimal APIs with `Results.Created`, `Results.Problem`, `AddProblemDetails()`, and OpenAPI (Swagger) documentation generated from the code.

## REST vs gRPC vs GraphQL
**In plain words:** Three popular styles for APIs:
- **REST:** resources over HTTP with JSON. Simple, universal, cache-friendly.
- **gRPC:** you call **methods** on a remote service as if they were local; data is sent as compact binary (Protocol Buffers) over HTTP/2. Very fast, strongly typed.
- **GraphQL:** one endpoint where the **client writes a query** describing exactly which fields it wants, possibly from several related objects, in one request.

> **Real life:** **REST** is ordering from a fixed menu: "Thali No. 3", and you get what's on that plate. **GraphQL** is a build-your-own bowl: you list exactly what you want, no more, no less. **gRPC** is the kitchen's internal ticket system: very fast, written in shorthand only the staff understand.

| | REST | gRPC | GraphQL |
|---|---|---|---|
| Data format | JSON (text) | Protobuf (binary) | JSON |
| Transport | HTTP/1.1 or 2 | HTTP/2 | HTTP |
| Contract | OpenAPI (optional) | `.proto` file (required, strongly typed) | Schema (required) |
| Fetching | Fixed responses per endpoint; may over- or under-fetch | Fixed messages | Client chooses fields; one round trip |
| Streaming | Limited (SSE) | Built in (client, server, both ways) | Subscriptions |
| HTTP caching | Easy | Hard | Hard (usually POST) |
| Browser support | Native | Needs gRPC-Web | Native |
| Best for | Public APIs, web/mobile backends | Service-to-service calls inside your system | Apps whose screens need data from many sources |

```csharp
// REST (minimal API)
app.MapGet("/restaurants/{id}/menu", (int id, MenuService s) => s.GetMenuAsync(id));
```

```protobuf
// gRPC contract (menu.proto) — code for C#, Java, Python is generated from this
service MenuService {
  rpc GetMenu (GetMenuRequest) returns (Menu);
  rpc WatchPrices (GetMenuRequest) returns (stream PriceUpdate);   // server streaming
}
message GetMenuRequest { int32 restaurant_id = 1; }
message Menu { repeated MenuItem items = 1; }
message MenuItem { string name = 1; int32 price_paise = 2; }
```

```graphql
# GraphQL: the client asks for exactly these fields, across related objects, in one request
query {
  restaurant(id: 42) {
    name
    rating
    menu { name price }
    reviews(first: 3) { stars text }
  }
}
```

**A common combination:** REST (or GraphQL) for the public/mobile API, gRPC between internal services.

> Remember: REST for public and simple APIs; gRPC for fast internal service-to-service calls; GraphQL when clients need flexible, combined data.

> **In real projects:** ASP.NET Core supports all three: minimal APIs/controllers (REST), `Grpc.AspNetCore` (gRPC), and HotChocolate (GraphQL).

## Pagination
**In plain words:** Never return "all orders" in one response; there might be millions. **Pagination** returns results in **pages** and tells the client how to get the next page.

> **Real life:** A search engine shows 10 results per page with a "Next" button, not all 4 million results at once.

**Offset pagination:** `GET /orders?page=3&pageSize=20` → `SKIP 40 TAKE 20`.
- Easy, and lets users jump to "page 50".
- **Slow on deep pages** (the database still walks past all skipped rows).
- **Unstable:** if a new order arrives while you're reading, items shift between pages, so you may see one twice or miss one.

**Cursor (keyset) pagination:** `GET /orders?after=eyJpZCI6MTIzNH0&limit=20`. The cursor encodes the **last item you saw** (e.g. its id or date); the next page is "items after that one".
- **Fast at any depth** (uses an index: `WHERE id < @lastId ORDER BY id DESC`).
- **Stable** while data changes.
- Can't jump to an arbitrary page number.

```csharp
// Cursor pagination with EF Core: newest orders first
public async Task<PagedResult<OrderDto>> GetOrdersAsync(int customerId, long? afterId, int limit = 20)
{
    var query = _db.Orders.Where(o => o.CustomerId == customerId);
    if (afterId is not null) query = query.Where(o => o.Id < afterId);        // continue after the last seen item

    var items = await query.OrderByDescending(o => o.Id)
                           .Take(limit + 1)                                  // fetch one extra to know if there's more
                           .Select(o => new OrderDto(o.Id, o.Total, o.Status))
                           .ToListAsync();

    bool hasMore = items.Count > limit;
    if (hasMore) items.RemoveAt(items.Count - 1);
    return new PagedResult<OrderDto>(items, NextCursor: hasMore ? items[^1].Id : null);
}
```

```java
// Spring Data: keyset query
@Query("SELECT o FROM Order o WHERE o.customerId = :cid AND (:after IS NULL OR o.id < :after) ORDER BY o.id DESC")
List<Order> page(@Param("cid") long customerId, @Param("after") Long afterId, Pageable limit);
// call with PageRequest.of(0, limit + 1); if you got limit + 1 rows, there's a next page
```

```python
def get_orders(conn, customer_id, after_id=None, limit=20):
    sql = "SELECT id, total, status FROM orders WHERE customer_id = %s"
    args = [customer_id]
    if after_id is not None:
        sql += " AND id < %s"
        args.append(after_id)
    sql += " ORDER BY id DESC LIMIT %s"
    args.append(limit + 1)
    rows = conn.execute(sql, args).fetchall()
    has_more = len(rows) > limit
    rows = rows[:limit]
    return {"items": rows, "next_cursor": rows[-1][0] if has_more else None}
```

> Remember: offset pagination for small, admin-style lists with page numbers; cursor pagination for feeds, infinite scroll and large tables.

## Idempotency keys
**The problem:** the customer taps "Pay ₹520". The request reaches the server and the card is charged, but the response is lost (the phone switched from Wi-Fi to mobile data). The app retries. Without protection, the customer is **charged twice**. `POST` isn't idempotent by nature.

**In plain words:** The client generates a unique **idempotency key** (a UUID) for each logical operation and sends it in a header. The server remembers which keys it has processed and their results. If the same key comes again, it returns the **saved result** instead of doing the work again.

> **Real life:** A cheque number. If the same cheque is presented twice, the bank sees the number was already cashed and refuses to pay again.

```text
POST /payments            Idempotency-Key: 6f1c-…-9a2e     → charge card, save (key → result), return 201
POST /payments (retry)    Idempotency-Key: 6f1c-…-9a2e     → key seen: return the saved 201, no new charge
```

```csharp
app.MapPost("/payments", async (PaymentRequest req, [FromHeader(Name = "Idempotency-Key")] string? key,
                                AppDbContext db, IPaymentGateway gateway) =>
{
    if (string.IsNullOrWhiteSpace(key)) return Results.BadRequest("Idempotency-Key header is required.");

    var existing = await db.IdempotencyRecords.FindAsync(key);
    if (existing is not null)
        return Results.Content(existing.ResponseJson, "application/json", statusCode: existing.StatusCode);   // replay

    var result = await gateway.ChargeAsync(req);                 // the real work (pass the key to the gateway too)
    var json = JsonSerializer.Serialize(result);
    db.IdempotencyRecords.Add(new IdempotencyRecord { Key = key, StatusCode = 201, ResponseJson = json,
                                                      ExpiresAt = DateTime.UtcNow.AddHours(24) });
    await db.SaveChangesAsync();                                 // Key is the primary key → a concurrent duplicate fails here
    return Results.Content(json, "application/json", statusCode: 201);
});
```

```java
@PostMapping("/payments")
public ResponseEntity<String> pay(@RequestHeader("Idempotency-Key") String key, @RequestBody PaymentRequest req) {
    return records.findById(key)
        .map(r -> ResponseEntity.status(r.status()).body(r.body()))          // replay saved response
        .orElseGet(() -> {
            String body = toJson(gateway.charge(req));
            records.save(new IdempotencyRecord(key, 201, body));              // primary key = idempotency key
            return ResponseEntity.status(201).body(body);
        });
}
```

```python
@app.post("/payments")
def pay(req: PaymentRequest, idempotency_key: str = Header(...)):
    if saved := store.get(idempotency_key):
        return JSONResponse(saved["body"], status_code=saved["status"])      # replay
    result = gateway.charge(req)
    store.set(idempotency_key, {"status": 201, "body": result}, ttl=86400)
    return JSONResponse(result, status_code=201)
```

**Details that matter:**
- Save the key **atomically** (a primary key/unique constraint) so two simultaneous retries can't both pass.
- Expire keys after a while (24 hours is common).
- If the same key arrives with a **different** request body, reject it (`422`): it's a client bug.
- Pass the key on to downstream providers too; Stripe and Razorpay accept idempotency keys.

> Remember: client sends a unique key per operation; server stores key → result; repeats get the stored result.

> **In real projects:** Payments (Stripe's `Idempotency-Key` header is the best-known example), order placement, money transfers, and any `POST` a mobile app may retry on a bad network.

## Rate limiting algorithms
**In plain words:** **Rate limiting** caps how many requests a client can make in a period of time (e.g. 100 per minute per user). It protects the system from abuse, bugs (a client stuck in a loop), brute-force attacks and noisy neighbours, and keeps things fair.

> **Real life:** An ATM lets you withdraw at most ₹25,000 a day. Not because the bank is out of money, but to limit damage if your card is stolen, and to keep cash available for everyone.

| Algorithm | How it works | Pros | Cons |
|---|---|---|---|
| **Fixed window** | Count requests per clock window (10:00:00–10:00:59); reset each window | Simplest, tiny memory | Bursts at edges: 100 at 10:00:59 + 100 at 10:01:00 = 200 in 2 seconds |
| **Sliding window log** | Store each request's timestamp; count those in the last 60 s | Exact | Memory per request |
| **Sliding window counter** | Blend current and previous window counts by overlap | Smooth, cheap | Approximate |
| **Token bucket** | A bucket refills at N tokens/sec up to a max; each request takes a token | Allows short **bursts**, smooth average; very popular | Two parameters to tune |
| **Leaky bucket** | Requests queue and are processed at a constant rate | Perfectly smooth output | Bursts wait in the queue (latency) |

> **Real life (token bucket):** an arcade gives you a token every 6 seconds, and your pocket holds at most 10. You can play 10 games quickly if you saved up tokens (a burst), but over time you can't average more than 10 per minute.

```csharp
// ASP.NET Core built-in rate limiting (.NET 7+)
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddTokenBucketLimiter("per-user", opt =>
    {
        opt.TokenLimit = 20;                                   // bucket size (max burst)
        opt.TokensPerPeriod = 10;                              // refill 10 tokens…
        opt.ReplenishmentPeriod = TimeSpan.FromSeconds(1);     // …every second
        opt.QueueLimit = 0;                                    // reject instead of waiting
    });
});
app.UseRateLimiter();
app.MapPost("/otp", SendOtp).RequireRateLimiting("per-user");
// (Partition per user/IP with RateLimitPartition.GetTokenBucketLimiter in a global limiter.)
```

The *Case study: rate limiter* lesson builds a **distributed** rate limiter with Redis, needed when you have many API servers.

**Tell clients what's going on:** return `429` with a `Retry-After` header, and optionally `RateLimit-Limit` / `RateLimit-Remaining` headers so well-behaved clients can slow down.

> Remember: token bucket = smooth limit with bursts (the usual choice); fixed window = simplest but bursty at the edges; return 429 + `Retry-After`.

## Versioning and evolving an API
**In plain words:** Once apps use your API, you can't just change it: old mobile app versions stay installed for months. **Additive changes are safe; breaking changes need a new version.**

| Safe (non-breaking) | Breaking |
|---|---|
| Adding a new endpoint | Removing or renaming a field or endpoint |
| Adding an **optional** field to a request | Making an optional field required |
| Adding a field to a response | Changing a field's type or meaning |
| | Changing status codes or error formats |

**Ways to version:**
- **URL:** `/v1/orders`, `/v2/orders`. Most common, obvious, easy to route.
- **Header:** `Api-Version: 2`. Cleaner URLs, less visible.
- **Query string:** `/orders?api-version=2`. Used by Azure's own APIs.

**Deprecate politely:** announce it, return a `Deprecation`/`Sunset` header, monitor who still calls v1, and remove it only after usage drops.

> Remember: add, don't change. Breaking changes go in a new version, and old versions are retired slowly.

> **In real projects:** the `Asp.Versioning.Http` package for ASP.NET Core, Azure API Management versions and revisions, and OpenAPI docs per version.

## Interview answers
**REST vs gRPC vs GraphQL?**
REST exposes resources over HTTP with JSON: simple, universal and cache-friendly, which makes it the default for public and mobile APIs. gRPC uses Protocol Buffers over HTTP/2 with generated, strongly typed clients and built-in streaming: very efficient for internal service-to-service calls, but harder to use from browsers and to cache. GraphQL lets the client request exactly the fields it needs across related data in one round trip, which suits complex UIs, at the cost of harder caching and query-cost control.

**Offset vs cursor pagination?**
Offset pagination (`page`, `pageSize` → `SKIP/TAKE`) is simple and supports jumping to page numbers, but gets slow on deep pages and can skip or repeat items when data changes. Cursor (keyset) pagination returns an opaque cursor for the last item and fetches rows after it with an indexed `WHERE id < @last`, so it's fast at any depth and stable, but can't jump to arbitrary pages. I use cursors for feeds and large lists, offsets for small admin grids.

**What are idempotency keys and why do they matter?**
A client-generated unique key sent with a non-idempotent request such as `POST /payments`. The server stores each key with the result of processing it; a retry with the same key gets the stored response instead of repeating the operation. This makes retries after timeouts or lost responses safe, preventing double charges or duplicate orders. The key must be stored atomically and expire after a while.

**Compare rate limiting algorithms.**
Fixed window counts requests per clock window: simplest, but allows up to double the limit around window boundaries. Sliding window log is exact but stores every timestamp; sliding window counter approximates it cheaply. Token bucket refills tokens at a steady rate up to a cap, allowing short bursts while enforcing the average, which is why it's the most common choice. Leaky bucket processes requests at a constant rate, smoothing output but adding queueing delay.

**How do you version an API without breaking clients?**
Make additive, backward-compatible changes whenever possible: new endpoints, new optional fields, new response fields. For breaking changes, publish a new version (usually in the URL, like `/v2`, or a header), run both versions side by side, signal deprecation with headers and documentation, monitor usage of the old version, and retire it only after clients have moved.
