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

## State and data binding
React: `const [orders, setOrders] = useState<Order[]>([])` — re-renders when state changes. Angular: signals (`orders = signal<Order[]>([])`) and template binding `{{ }}`, `[prop]`, `(event)`.

## Routing
React Router / Angular Router map URLs to components: `/orders/:id` → `OrderDetails`.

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

## Auth in the SPA
Use OpenID Connect with Authorization Code + PKCE (MSAL for Entra ID, angular-auth-oidc-client). Attach the access token with an HTTP interceptor. Or use the **BFF pattern**: the SPA talks to its own backend with secure cookies, and the backend holds the tokens.
