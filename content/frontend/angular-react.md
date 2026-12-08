## Components
A component is a reusable piece of UI with its own template and logic.

```tsx
// React
function OrderRow({ order }: { order: Order }) { return <tr><td>{order.id}</td><td>{order.total}</td></tr>; }
```
```ts
// Angular
@Component({ selector: 'order-row', template: `<td>{{ order.id }}</td><td>{{ order.total }}</td>` })
export class OrderRowComponent { @Input() order!: Order; }
```

> **In real projects:** Enterprise .NET teams commonly pair ASP.NET Core APIs with Angular or React front ends built from reusable components.

## State and data binding
React: `const [orders, setOrders] = useState<Order[]>([])` — re-renders when state changes. Angular: signals (`orders = signal<Order[]>([])`) and template binding `{{ }}`, `[prop]`, `(event)`.

> **In real projects:** A cart badge updates everywhere when an item is added.

## Routing
React Router / Angular Router map URLs to components: `/orders/:id` → `OrderDetails`.

> **In real projects:** /orders/42 opens the order page directly from an email link.

## Calling an ASP.NET Core API
```ts
// Angular
constructor(private http: HttpClient) {}
orders$ = this.http.get<Order[]>('/api/orders');
```
```tsx
// React
useEffect(() => { fetch('/api/orders').then(r => r.json()).then(setOrders); }, []);
```
Enable CORS on the API for the SPA's origin, or proxy `/api` through the dev server.

> **In real projects:** Typed clients generated from your OpenAPI spec call the API with fetch or HttpClient.

## Auth in the SPA
Use OpenID Connect with Authorization Code + PKCE (MSAL for Entra ID, angular-auth-oidc-client). Attach the access token with an HTTP interceptor. Or use the **BFF pattern**: the SPA talks to its own backend with secure cookies, and the backend holds the tokens.

> **In real projects:** MSAL or OIDC libraries log users in and attach tokens to every API call.
