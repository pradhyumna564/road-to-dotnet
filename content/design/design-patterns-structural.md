## Adapter
Make an incompatible interface fit the one you expect.

```csharp
public class LegacySmsAdapter(LegacySmsApi api) : INotifier
{
    public void Send(string msg) => api.SendText(phone: "...", body: msg);
}
```

## Decorator
Wrap an object to add behaviour without changing it.

```csharp
public class CachedProductRepo(IProductRepo inner, IMemoryCache cache) : IProductRepo
{
    public Task<Product?> Get(int id) => cache.GetOrCreateAsync($"p:{id}", _ => inner.Get(id));
}
```
Middleware, `DelegatingHandler` and Polly policies are decorators.

## Facade
One simple interface over a complex subsystem: a `CheckoutService.PlaceOrder()` that coordinates inventory, payment, invoicing and email.

## Proxy
A stand-in that controls access: lazy loading proxies in EF Core, generated gRPC clients, caching proxies.

## Composite
Treat a single item and a group the same way (a menu containing items and sub-menus; a file system of files and folders).

## Interview answers
- **Decorator vs inheritance?** Decorators add behaviour at runtime by composition and can be stacked in any combination (cache → log → retry). Inheritance fixes behaviour at compile time and causes a class explosion for every combination.
