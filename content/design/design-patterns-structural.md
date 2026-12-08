## Adapter
Make an incompatible interface fit the one you expect.

```csharp
public class LegacySmsAdapter(LegacySmsApi api) : INotifier
{
    public void Send(string msg) => api.SendText(phone: "...", body: msg);
}
```

> **In real projects:** Wrapping a legacy SOAP service or a third-party SDK behind your own clean interface.

## Decorator
Wrap an object to add behaviour without changing it.

```csharp
public class CachedProductRepo(IProductRepo inner, IMemoryCache cache) : IProductRepo
{
    public Task<Product?> Get(int id) => cache.GetOrCreateAsync($"p:{id}", _ => inner.Get(id));
}
```
Middleware, `DelegatingHandler` and Polly policies are decorators.

> **In real projects:** Adding caching or logging around a repository without changing it (Scrutor, HttpClient handlers).

## Facade
One simple interface over a complex subsystem: a `CheckoutService.PlaceOrder()` that coordinates inventory, payment, invoicing and email.

> **In real projects:** A `CheckoutService` hides cart, payment, stock and email calls behind one method.

## Proxy
A stand-in that controls access: lazy loading proxies in EF Core, generated gRPC clients, caching proxies.

> **In real projects:** Lazy-loading proxies in EF Core, or an API gateway in front of services.

## Composite
Treat a single item and a group the same way (a menu containing items and sub-menus; a file system of files and folders).

> **In real projects:** Menus with sub-menus, or product bundles containing other bundles, treated as one item.

## Interview answers
- **Decorator vs inheritance?** Decorators add behaviour at runtime by composition and can be stacked in any combination (cache → log → retry). Inheritance fixes behaviour at compile time and causes a class explosion for every combination.
