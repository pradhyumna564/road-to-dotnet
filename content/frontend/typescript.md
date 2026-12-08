## Types and interfaces
```ts
interface Order { id: number; total: number; status: 'Pending' | 'Shipped' | 'Delivered'; customer?: string; }
const o: Order = { id: 1, total: 499, status: 'Pending' };
function totalOf(orders: Order[]): number { return orders.reduce((s, x) => s + x.total, 0); }
```

> **In real projects:** Typed DTOs on the front end catch "property renamed in the API" errors at compile time.

## Generics
```ts
async function getJson<T>(url: string): Promise<T> { return (await fetch(url)).json() as Promise<T>; }
const orders = await getJson<Order[]>('/api/orders');
```

> **In real projects:** A typed `ApiResponse<T>` wrapper used for every API call.

## Modules
```ts
// api.ts
export async function getOrders() { /* ... */ }
// app.ts
import { getOrders } from './api';
```
Tip: generate TypeScript types from your ASP.NET Core OpenAPI document (NSwag, openapi-typescript) so front end and back end stay in sync.

> **In real projects:** Splitting a large SPA into feature modules that load on demand.
