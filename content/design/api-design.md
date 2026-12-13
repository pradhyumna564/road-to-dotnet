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

### Run it: the complete program

`Main` plays a phone app scrolling a customer's order history, 3 at a time, newest first. Between page 1 and page 2 a new order arrives: offset paging then shows order 5 twice, cursor paging doesn't.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public record PagedResult(List<int> Items, int? NextCursor);

public class OrderStore
{
    public List<int> OrderIds { get; } = Enumerable.Range(1, 7).ToList();     // order ids; higher = newer

    // Cursor: "give me orders older than the last one I saw"
    public PagedResult GetPage(int? afterId, int limit)
    {
        var items = OrderIds.Where(id => afterId is null || id < afterId)
                            .OrderByDescending(id => id)
                            .Take(limit + 1)                  // fetch one extra to know if there's more
                            .ToList();
        bool hasMore = items.Count > limit;
        if (hasMore) items.RemoveAt(items.Count - 1);
        return new PagedResult(items, hasMore ? items[^1] : null);
    }

    // Offset: "skip N rows" (shown for comparison)
    public List<int> GetPageByOffset(int page, int size) =>
        OrderIds.OrderByDescending(id => id).Skip((page - 1) * size).Take(size).ToList();
}

public static class Program
{
    static string Show(PagedResult p) => $"{string.Join(", ", p.Items)} (next cursor: {(p.NextCursor?.ToString() ?? "none")})";

    public static void Main()
    {
        var store = new OrderStore();
        var page1 = store.GetPage(null, 3);
        Console.WriteLine($"Page 1: {Show(page1)}");

        store.OrderIds.Add(8);
        Console.WriteLine("-- new order 8 arrives --");

        var page2 = store.GetPage(page1.NextCursor, 3);
        Console.WriteLine($"Cursor page 2: {Show(page2)}");
        Console.WriteLine($"Offset page 2: {string.Join(", ", store.GetPageByOffset(2, 3))}   <- 5 shown twice");
        Console.WriteLine($"Cursor page 3: {Show(store.GetPage(page2.NextCursor, 3))}");
    }
}
```

```java
import java.util.*;
import java.util.stream.Collectors;

class PagedResult {
    final List<Integer> items; final Integer nextCursor;
    PagedResult(List<Integer> items, Integer nextCursor) { this.items = items; this.nextCursor = nextCursor; }
    public String toString() {
        return items.stream().map(String::valueOf).collect(Collectors.joining(", ")) + " (next cursor: " + (nextCursor == null ? "none" : nextCursor) + ")";
    }
}

class OrderStore {
    final List<Integer> orderIds = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6, 7));   // higher = newer

    // Cursor: "give me orders older than the last one I saw"
    PagedResult getPage(Integer afterId, int limit) {
        List<Integer> items = orderIds.stream()
            .filter(id -> afterId == null || id < afterId)
            .sorted(Comparator.reverseOrder())
            .limit(limit + 1)                                   // fetch one extra to know if there's more
            .collect(Collectors.toCollection(ArrayList::new));
        boolean hasMore = items.size() > limit;
        if (hasMore) items.remove(items.size() - 1);
        return new PagedResult(items, hasMore ? items.get(items.size() - 1) : null);
    }

    // Offset: "skip N rows" (shown for comparison)
    List<Integer> getPageByOffset(int page, int size) {
        return orderIds.stream().sorted(Comparator.reverseOrder()).skip((long) (page - 1) * size).limit(size).collect(Collectors.toList());
    }
}

public class Main {
    public static void main(String[] args) {
        OrderStore store = new OrderStore();
        PagedResult page1 = store.getPage(null, 3);
        System.out.println("Page 1: " + page1);

        store.orderIds.add(8);
        System.out.println("-- new order 8 arrives --");

        PagedResult page2 = store.getPage(page1.nextCursor, 3);
        System.out.println("Cursor page 2: " + page2);
        String offset = store.getPageByOffset(2, 3).stream().map(String::valueOf).collect(Collectors.joining(", "));
        System.out.println("Offset page 2: " + offset + "   <- 5 shown twice");
        System.out.println("Cursor page 3: " + store.getPage(page2.nextCursor, 3));
    }
}
```

```python
class OrderStore:
    def __init__(self):
        self.order_ids = list(range(1, 8))          # order ids; higher = newer

    def get_page(self, after_id, limit):
        """Cursor: 'give me orders older than the last one I saw'."""
        items = sorted((i for i in self.order_ids if after_id is None or i < after_id), reverse=True)[:limit + 1]
        has_more = len(items) > limit               # fetched one extra to know if there's more
        items = items[:limit]
        return items, (items[-1] if has_more else None)

    def get_page_by_offset(self, page, size):
        """Offset: 'skip N rows' (shown for comparison)."""
        return sorted(self.order_ids, reverse=True)[(page - 1) * size:(page - 1) * size + size]


def show(page):
    items, cursor = page
    return f"{', '.join(map(str, items))} (next cursor: {cursor if cursor is not None else 'none'})"


if __name__ == "__main__":
    store = OrderStore()
    page1 = store.get_page(None, 3)
    print(f"Page 1: {show(page1)}")

    store.order_ids.append(8)
    print("-- new order 8 arrives --")

    page2 = store.get_page(page1[1], 3)
    print(f"Cursor page 2: {show(page2)}")
    print(f"Offset page 2: {', '.join(map(str, store.get_page_by_offset(2, 3)))}   <- 5 shown twice")
    print(f"Cursor page 3: {show(store.get_page(page2[1], 3))}")
```

```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <optional>
#include <string>
#include <vector>
using namespace std;

struct PagedResult { vector<int> items; optional<int> nextCursor; };

string join(const vector<int>& v) { string s; for (size_t i = 0; i < v.size(); i++) s += (i ? ", " : "") + to_string(v[i]); return s; }
string show(const PagedResult& p) { return join(p.items) + " (next cursor: " + (p.nextCursor ? to_string(*p.nextCursor) : "none") + ")"; }

class OrderStore {
public:
    vector<int> orderIds = {1, 2, 3, 4, 5, 6, 7};             // order ids; higher = newer

    // Cursor: "give me orders older than the last one I saw"
    PagedResult getPage(optional<int> afterId, int limit) const {
        vector<int> items;
        for (int id : sortedNewestFirst()) if (!afterId || id < *afterId) items.push_back(id);
        bool hasMore = (int)items.size() > limit;
        if ((int)items.size() > limit) items.resize(limit);
        return {items, hasMore ? optional<int>(items.back()) : nullopt};
    }

    // Offset: "skip N rows" (shown for comparison)
    vector<int> getPageByOffset(int page, int size) const {
        vector<int> all = sortedNewestFirst();
        int from = min((int)all.size(), (page - 1) * size), to = min((int)all.size(), from + size);
        return vector<int>(all.begin() + from, all.begin() + to);
    }
private:
    vector<int> sortedNewestFirst() const { vector<int> v = orderIds; sort(v.begin(), v.end(), greater<int>()); return v; }
};

int main() {
    OrderStore store;
    PagedResult page1 = store.getPage(nullopt, 3);
    cout << "Page 1: " << show(page1) << "\n";

    store.orderIds.push_back(8);
    cout << "-- new order 8 arrives --\n";

    PagedResult page2 = store.getPage(page1.nextCursor, 3);
    cout << "Cursor page 2: " << show(page2) << "\n";
    cout << "Offset page 2: " << join(store.getPageByOffset(2, 3)) << "   <- 5 shown twice\n";
    cout << "Cursor page 3: " << show(store.getPage(page2.nextCursor, 3)) << "\n";
}
```

**Output**

```text
Page 1: 7, 6, 5 (next cursor: 5)
-- new order 8 arrives --
Cursor page 2: 4, 3, 2 (next cursor: 2)
Offset page 2: 5, 4, 3   <- 5 shown twice
Cursor page 3: 1 (next cursor: none)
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

### Run it: the complete program

`Main` plays a phone on a bad network: it sends the same payment twice with the same `Idempotency-Key` (the first response was lost). The server charges once and replays the saved response for the retry.

```csharp
using System;
using System.Collections.Generic;

public record Response(int Status, string Body);

public class PaymentGateway
{
    public int Charges;
    public string Charge(decimal amount) { Charges++; return $"PAY-{Charges}"; }
}

public class PaymentsEndpoint(PaymentGateway gateway)
{
    private readonly Dictionary<string, Response> _saved = new();     // in production: a DB table, Key = primary key

    public Response Post(decimal amount, string? idempotencyKey)
    {
        if (string.IsNullOrWhiteSpace(idempotencyKey)) return new Response(400, "Idempotency-Key header is required.");
        if (_saved.TryGetValue(idempotencyKey, out var previous)) return previous with { Body = previous.Body + " (replayed, not charged again)" };

        string paymentId = gateway.Charge(amount);                     // the real work
        var response = new Response(201, paymentId);
        _saved[idempotencyKey] = response;                             // save BEFORE answering
        return response with { Body = paymentId + " (charged)" };
    }
}

public static class Program
{
    public static void Main()
    {
        var gateway = new PaymentGateway();
        var api = new PaymentsEndpoint(gateway);

        foreach (var key in new[] { "k1", "k1", "k2", null })
        {
            var r = api.Post(450, key);
            Console.WriteLine($"POST /payments key={key ?? "(none)"} -> {r.Status} {r.Body}");
        }
        Console.WriteLine($"Gateway charges: {gateway.Charges}");
    }
}
```

```java
import java.util.HashMap;
import java.util.Map;

class Response {
    final int status; final String body;
    Response(int status, String body) { this.status = status; this.body = body; }
}

class PaymentGateway {
    int charges = 0;
    String charge(double amount) { charges++; return "PAY-" + charges; }
}

class PaymentsEndpoint {
    private final PaymentGateway gateway;
    private final Map<String, Response> saved = new HashMap<>();      // in production: a DB table, key = primary key
    PaymentsEndpoint(PaymentGateway gateway) { this.gateway = gateway; }

    Response post(double amount, String idempotencyKey) {
        if (idempotencyKey == null || idempotencyKey.isBlank()) return new Response(400, "Idempotency-Key header is required.");
        Response previous = saved.get(idempotencyKey);
        if (previous != null) return new Response(previous.status, previous.body + " (replayed, not charged again)");

        String paymentId = gateway.charge(amount);                     // the real work
        saved.put(idempotencyKey, new Response(201, paymentId));       // save BEFORE answering
        return new Response(201, paymentId + " (charged)");
    }
}

public class Main {
    public static void main(String[] args) {
        PaymentGateway gateway = new PaymentGateway();
        PaymentsEndpoint api = new PaymentsEndpoint(gateway);

        for (String key : new String[] { "k1", "k1", "k2", null }) {
            Response r = api.post(450, key);
            System.out.println("POST /payments key=" + (key == null ? "(none)" : key) + " -> " + r.status + " " + r.body);
        }
        System.out.println("Gateway charges: " + gateway.charges);
    }
}
```

```python
class PaymentGateway:
    def __init__(self):
        self.charges = 0
    def charge(self, amount):
        self.charges += 1
        return f"PAY-{self.charges}"

class PaymentsEndpoint:
    def __init__(self, gateway):
        self.gateway = gateway
        self._saved = {}                           # in production: a DB table, key = primary key

    def post(self, amount, idempotency_key):
        if not idempotency_key:
            return 400, "Idempotency-Key header is required."
        if idempotency_key in self._saved:
            status, body = self._saved[idempotency_key]
            return status, body + " (replayed, not charged again)"
        payment_id = self.gateway.charge(amount)   # the real work
        self._saved[idempotency_key] = (201, payment_id)   # save BEFORE answering
        return 201, payment_id + " (charged)"


if __name__ == "__main__":
    gateway = PaymentGateway()
    api = PaymentsEndpoint(gateway)
    for key in ["k1", "k1", "k2", None]:
        status, body = api.post(450, key)
        print(f"POST /payments key={key or '(none)'} -> {status} {body}")
    print(f"Gateway charges: {gateway.charges}")
```

```cpp
#include <iostream>
#include <map>
#include <optional>
#include <string>
#include <vector>
using namespace std;

struct Response { int status; string body; };

struct PaymentGateway {
    int charges = 0;
    string charge(double) { charges++; return "PAY-" + to_string(charges); }
};

class PaymentsEndpoint {
public:
    explicit PaymentsEndpoint(PaymentGateway& gateway) : gateway_(gateway) {}

    Response post(double amount, const optional<string>& idempotencyKey) {
        if (!idempotencyKey || idempotencyKey->empty()) return {400, "Idempotency-Key header is required."};
        auto it = saved_.find(*idempotencyKey);
        if (it != saved_.end()) return {it->second.status, it->second.body + " (replayed, not charged again)"};

        string paymentId = gateway_.charge(amount);                   // the real work
        saved_[*idempotencyKey] = {201, paymentId};                   // save BEFORE answering
        return {201, paymentId + " (charged)"};
    }
private:
    PaymentGateway& gateway_;
    map<string, Response> saved_;                                    // in production: a DB table, key = primary key
};

int main() {
    PaymentGateway gateway;
    PaymentsEndpoint api(gateway);
    vector<optional<string>> keys = {"k1", "k1", "k2", nullopt};
    for (auto& key : keys) {
        Response r = api.post(450, key);
        cout << "POST /payments key=" << (key ? *key : "(none)") << " -> " << r.status << " " << r.body << "\n";
    }
    cout << "Gateway charges: " << gateway.charges << "\n";
}
```

**Output**

```text
POST /payments key=k1 -> 201 PAY-1 (charged)
POST /payments key=k1 -> 201 PAY-1 (replayed, not charged again)
POST /payments key=k2 -> 201 PAY-2 (charged)
POST /payments key=(none) -> 400 Idempotency-Key header is required.
Gateway charges: 2
```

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

### Run it: the complete program

A token bucket written by hand: the bucket holds up to 5 tokens and refills 1 token per second. `Main` sends bursts of requests at different times (in seconds); a request that finds no token gets HTTP 429.

```csharp
using System;

public class TokenBucket(int capacity, double refillPerSecond)
{
    private double _tokens = capacity;
    private double _lastRefill;

    public bool TryTake(double now)
    {
        _tokens = Math.Min(capacity, _tokens + (now - _lastRefill) * refillPerSecond);   // add what dripped in since last time
        _lastRefill = now;
        if (_tokens < 1) return false;                                                    // empty -> 429
        _tokens -= 1;
        return true;
    }
}

public static class Program
{
    public static void Main()
    {
        var bucket = new TokenBucket(capacity: 5, refillPerSecond: 1);

        foreach (var (time, count) in new[] { (0.0, 7), (2.0, 3), (10.0, 6) })
        {
            int allowed = 0, rejected = 0;
            for (int i = 0; i < count; i++)
                if (bucket.TryTake(time)) allowed++; else rejected++;
            Console.WriteLine($"t={time}: {count} requests -> {allowed} allowed, {rejected} rejected (429)");
        }
    }
}
```

```java
class TokenBucket {
    private final int capacity; private final double refillPerSecond;
    private double tokens, lastRefill = 0;
    TokenBucket(int capacity, double refillPerSecond) { this.capacity = capacity; this.refillPerSecond = refillPerSecond; this.tokens = capacity; }

    synchronized boolean tryTake(double now) {
        tokens = Math.min(capacity, tokens + (now - lastRefill) * refillPerSecond);   // add what dripped in since last time
        lastRefill = now;
        if (tokens < 1) return false;                                                  // empty -> 429
        tokens -= 1;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        TokenBucket bucket = new TokenBucket(5, 1);
        int[][] bursts = { { 0, 7 }, { 2, 3 }, { 10, 6 } };               // { time, number of requests }
        for (int[] b : bursts) {
            int allowed = 0, rejected = 0;
            for (int i = 0; i < b[1]; i++) if (bucket.tryTake(b[0])) allowed++; else rejected++;
            System.out.println("t=" + b[0] + ": " + b[1] + " requests -> " + allowed + " allowed, " + rejected + " rejected (429)");
        }
    }
}
```

```python
class TokenBucket:
    def __init__(self, capacity, refill_per_second):
        self.capacity, self.refill_per_second = capacity, refill_per_second
        self.tokens, self.last_refill = capacity, 0

    def try_take(self, now):
        # add what dripped in since last time, but never more than the bucket holds
        self.tokens = min(self.capacity, self.tokens + (now - self.last_refill) * self.refill_per_second)
        self.last_refill = now
        if self.tokens < 1:
            return False                           # empty -> 429
        self.tokens -= 1
        return True


if __name__ == "__main__":
    bucket = TokenBucket(capacity=5, refill_per_second=1)
    for time, count in [(0, 7), (2, 3), (10, 6)]:
        results = [bucket.try_take(time) for _ in range(count)]
        allowed = sum(results)
        print(f"t={time}: {count} requests -> {allowed} allowed, {count - allowed} rejected (429)")
```

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class TokenBucket {
public:
    TokenBucket(int capacity, double refillPerSecond) : capacity_(capacity), refill_(refillPerSecond), tokens_(capacity) {}
    bool tryTake(double now) {
        tokens_ = min((double)capacity_, tokens_ + (now - last_) * refill_);   // add what dripped in since last time
        last_ = now;
        if (tokens_ < 1) return false;                                       // empty -> 429
        tokens_ -= 1;
        return true;
    }
private:
    int capacity_; double refill_, tokens_, last_ = 0;
};

int main() {
    TokenBucket bucket(5, 1);
    vector<pair<int, int>> bursts = {{0, 7}, {2, 3}, {10, 6}};               // {time, number of requests}
    for (auto [time, count] : bursts) {
        int allowed = 0, rejected = 0;
        for (int i = 0; i < count; i++) (bucket.tryTake(time) ? allowed : rejected)++;
        cout << "t=" << time << ": " << count << " requests -> " << allowed << " allowed, " << rejected << " rejected (429)\n";
    }
}
```

**Output**

```text
t=0: 7 requests -> 5 allowed, 2 rejected (429)
t=2: 3 requests -> 2 allowed, 1 rejected (429)
t=10: 6 requests -> 5 allowed, 1 rejected (429)
```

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
