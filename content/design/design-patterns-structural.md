## Adapter
Make an incompatible interface fit the one you expect.

```csharp
public class LegacySmsAdapter(LegacySmsApi api) : INotifier
{
    public void Send(string msg) => api.SendText(phone: "...", body: msg);
}
```

```java
public class LegacySmsAdapter implements Notifier {
    private final LegacySmsApi api;
    public LegacySmsAdapter(LegacySmsApi api) { this.api = api; }
    public void send(String msg) { api.sendText("...", msg); }
}
```

```python
class LegacySmsAdapter:                    # satisfies the Notifier interface
    def __init__(self, api: "LegacySmsApi"):
        self.api = api
    def send(self, msg: str) -> None:
        self.api.send_text(phone="...", body=msg)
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

```java
public class CachedProductRepo implements ProductRepo {
    private final ProductRepo inner;
    private final Map<Integer, Product> cache = new ConcurrentHashMap<>();
    public CachedProductRepo(ProductRepo inner) { this.inner = inner; }
    public Product get(int id) { return cache.computeIfAbsent(id, inner::get); }
}
```

```python
class CachedProductRepo:                   # same interface as the repo it wraps
    def __init__(self, inner):
        self.inner, self.cache = inner, {}
    def get(self, id: int):
        if id not in self.cache:
            self.cache[id] = self.inner.get(id)
        return self.cache[id]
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
