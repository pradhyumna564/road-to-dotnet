## GET, POST, PUT, PATCH, DELETE
| Method | Meaning | Example |
|---|---|---|
| GET | Read | `GET /api/orders/7` |
| POST | Create | `POST /api/orders` with a body |
| PUT | Replace the whole resource | `PUT /api/orders/7` with the full order |
| PATCH | Change some fields | `PATCH /api/orders/7` with `{ "status": "Shipped" }` |
| DELETE | Remove | `DELETE /api/orders/7` |

> **In real projects:** An e-commerce API: GET /products, POST /orders, PATCH /orders/42 to change the address, DELETE /cart/items/7.

## Status codes 2xx to 5xx
- **2xx success**: 200 OK, 201 Created, 204 No Content
- **3xx redirect**: 301 Moved Permanently, 304 Not Modified
- **4xx client error**: 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable, 429 Too Many Requests
- **5xx server error**: 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable

> Remember: 4xx = the caller did something wrong, 5xx = the server did.

> **In real projects:** Front ends rely on them: 401 → redirect to login, 404 → "not found" page, 409 → "someone else edited this", 500 → alert the on-call engineer.

## Headers, cookies, CORS
Headers carry metadata: `Content-Type`, `Authorization: Bearer <token>`, `Cache-Control`. **Cookies** are small values the browser stores and sends back automatically. **CORS** is a browser rule: a page on `site-a.com` can only call `api.site-b.com` if that API replies with `Access-Control-Allow-Origin` allowing it.

> **In real projects:** A React app on app.example.com calling api.example.com fails until the API sends the right CORS headers.

## Idempotency and safety
- **Safe**: doesn't change data (GET, HEAD).
- **Idempotent**: calling it once or ten times leaves the same result (GET, PUT, DELETE). POST is not idempotent — two calls create two orders.

> **In real projects:** Payment APIs accept an Idempotency-Key header so a retried "pay" request never charges the card twice.

## REST constraints and resource naming
Use nouns, plural, nested for ownership; let the HTTP method be the verb.

```
GET    /api/customers/5/orders     ✔
POST   /api/createOrder            ✘ (verb in URL)
```

> **In real projects:** Consistent URLs like /customers/12/orders make a public API predictable for partner teams.

## JSON and content negotiation
JSON is the default format. The client says what it wants with `Accept: application/json`; the server says what it sent with `Content-Type`.

> **In real projects:** Most APIs speak JSON, but an export endpoint may return CSV when the client sends `Accept: text/csv`.

## Interview answers
- **PUT vs PATCH?** PUT replaces the whole resource (missing fields become empty); PATCH updates only the fields sent.
- **Which methods are idempotent?** GET, HEAD, PUT, DELETE, OPTIONS. POST and (usually) PATCH are not.
- **401 vs 403?** 401 = we don't know who you are (missing or invalid token). 403 = we know who you are, but you're not allowed.
