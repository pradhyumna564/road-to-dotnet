## What structural patterns are about
**Structural patterns** are about how classes and objects **fit together**: plugging an awkward class into your code, adding features to an object without editing it, hiding a messy subsystem behind a simple front, or treating a group of things like a single thing.

They all use one simple trick: **wrapping**. One object holds another and sits in front of it. What differs between them is *why* you wrap:

| Pattern | Why you wrap | One-line picture |
|---|---|---|
| **Adapter** | To make something **fit** an interface it doesn't match | A travel plug adapter |
| **Decorator** | To **add behaviour** while keeping the same interface | Toppings on a pizza |
| **Facade** | To make a **complicated system simple** to use | A hotel reception desk |
| **Proxy** | To **control access** to the real object | A security guard at the door |
| **Composite** | To treat **a group** the same as **a single item** | Folders that contain files and folders |

Examples continue with **QuickBite**, the food-delivery app from the Creational lesson.

> Remember: Adapter changes the **interface**, Decorator adds **behaviour**, Proxy controls **access**, Facade **simplifies**, Composite builds **trees**.

## 1. Adapter — "make it fit"
**In plain words:** An adapter is a small class that sits between your code and some other class whose methods don't match what your code expects, and **translates** between them.

> **Real life:** A travel plug adapter. Your Indian charger has round pins; the UK socket has square holes. You don't rewire the charger or the wall. You put an adapter in between.

**The problem in QuickBite.** Your code calculates delivery distance through your own interface:

```csharp
public interface IDistanceService
{
    double GetDistanceKm(double fromLat, double fromLng, double toLat, double toLng);
}
```

Then the company signs a deal with a new maps vendor. Their SDK looks completely different, and you can't change it:

```csharp
// third-party code you don't own
public class GeoMapsClient
{
    public RouteResult CalculateRoute(Coordinate origin, Coordinate destination) { /* ... */ return new RouteResult(); }
}
public record Coordinate(double Latitude, double Longitude);
public class RouteResult { public int DistanceMeters { get; set; } public int DurationSeconds { get; set; } }
```

You don't want `Coordinate`, `RouteResult` and meters spread through your codebase.

**The fix:** an adapter that implements **your** interface and calls **their** SDK inside.

```csharp
public class GeoMapsAdapter : IDistanceService
{
    private readonly GeoMapsClient _client;
    public GeoMapsAdapter(GeoMapsClient client) => _client = client;

    public double GetDistanceKm(double fromLat, double fromLng, double toLat, double toLng)
    {
        var route = _client.CalculateRoute(new Coordinate(fromLat, fromLng), new Coordinate(toLat, toLng));
        return route.DistanceMeters / 1000.0;          // translate their meters into our km
    }
}

// registration — the rest of the app never knows GeoMaps exists:
builder.Services.AddSingleton<GeoMapsClient>();
builder.Services.AddScoped<IDistanceService, GeoMapsAdapter>();
```

```java
public class GeoMapsAdapter implements DistanceService {
    private final GeoMapsClient client;
    public GeoMapsAdapter(GeoMapsClient client) { this.client = client; }

    @Override
    public double getDistanceKm(double fromLat, double fromLng, double toLat, double toLng) {
        RouteResult r = client.calculateRoute(new Coordinate(fromLat, fromLng), new Coordinate(toLat, toLng));
        return r.getDistanceMeters() / 1000.0;
    }
}
```

```python
class GeoMapsAdapter:
    """Gives GeoMapsClient the get_distance_km() method our code expects."""
    def __init__(self, client):
        self.client = client

    def get_distance_km(self, from_lat, from_lng, to_lat, to_lng):
        route = self.client.calculate_route(Coordinate(from_lat, from_lng), Coordinate(to_lat, to_lng))
        return route.distance_meters / 1000
```

If the company switches vendors again next year, you write one new adapter. Nothing else changes.

- **Use it when:** you must use a class (third-party SDK, legacy code, old SOAP service) whose interface doesn't match yours, and you can't or shouldn't change it.
- **Avoid it when:** you own both sides; just change the interface.

> Remember: Adapter = **your interface on the outside, their class on the inside**. It translates; it doesn't add features.

> **In real projects:** Wrapping payment SDKs, SMS vendors and maps APIs behind your own interfaces; wrapping a legacy SOAP/WCF service so new code calls a clean `IInventoryService`; `StreamReader` adapting a byte `Stream` into text.

## 2. Decorator — "add a feature by wrapping"
**In plain words:** A decorator wraps an object that has some interface, **implements the same interface**, and adds something extra before or after passing the call on. You can stack several decorators like layers.

> **Real life:** Pizza toppings. A plain margherita is still a pizza. Add cheese → still a pizza (costs more). Add olives on top of that → still a pizza. Each topping wraps the previous pizza and adds to it, and you can pick any combination without a separate class for "pizza with cheese and olives".

**The problem in QuickBite.** Loading a restaurant's menu is slow (database call). You want **caching**. You also want **logging** of how long it takes. You could edit `MenuService`, but then it mixes three jobs (loading, caching, logging), and every new requirement means editing it again. Inheritance is no better: `CachedLoggedMenuService`, `LoggedMenuService`, `CachedMenuService`… one class per combination.

**The fix:** keep `MenuService` focused, and add each extra job as a wrapper with the same interface.

```csharp
public interface IMenuService { Task<List<string>> GetMenuAsync(string restaurantId); }

// 1. the real work, nothing else
public class MenuService : IMenuService
{
    public async Task<List<string>> GetMenuAsync(string restaurantId)
    {
        await Task.Delay(500);                                   // pretend this is the database
        return new() { "Paneer Tikka", "Dal Makhani", "Butter Naan" };
    }
}

// 2. adds caching, same interface
public class CachedMenuService : IMenuService
{
    private readonly IMenuService _inner;
    private readonly Dictionary<string, List<string>> _cache = new();
    public CachedMenuService(IMenuService inner) => _inner = inner;

    public async Task<List<string>> GetMenuAsync(string restaurantId)
    {
        if (_cache.TryGetValue(restaurantId, out var menu)) return menu;   // served from cache
        menu = await _inner.GetMenuAsync(restaurantId);                    // pass on to the wrapped object
        _cache[restaurantId] = menu;
        return menu;
    }
}

// 3. adds timing logs, same interface
public class LoggedMenuService : IMenuService
{
    private readonly IMenuService _inner;
    public LoggedMenuService(IMenuService inner) => _inner = inner;

    public async Task<List<string>> GetMenuAsync(string restaurantId)
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();
        var result = await _inner.GetMenuAsync(restaurantId);
        Console.WriteLine($"Menu for {restaurantId} loaded in {sw.ElapsedMilliseconds} ms");
        return result;
    }
}

// stack them like layers:  Logged → Cached → real
IMenuService menus = new LoggedMenuService(new CachedMenuService(new MenuService()));
```

```java
public interface MenuService { List<String> getMenu(String restaurantId); }

public class CachedMenuService implements MenuService {
    private final MenuService inner;
    private final Map<String, List<String>> cache = new HashMap<>();
    public CachedMenuService(MenuService inner) { this.inner = inner; }

    @Override
    public List<String> getMenu(String restaurantId) {
        return cache.computeIfAbsent(restaurantId, inner::getMenu);   // call inner only on a cache miss
    }
}

// MenuService menus = new LoggedMenuService(new CachedMenuService(new DbMenuService()));
```

```python
class CachedMenuService:
    def __init__(self, inner):
        self.inner, self.cache = inner, {}

    def get_menu(self, restaurant_id):
        if restaurant_id not in self.cache:
            self.cache[restaurant_id] = self.inner.get_menu(restaurant_id)
        return self.cache[restaurant_id]

menus = LoggedMenuService(CachedMenuService(DbMenuService()))

# Python also has "decorators" with @ syntax — the same idea applied to functions:
import functools
@functools.lru_cache(maxsize=100)       # wraps the function and adds caching
def get_menu(restaurant_id): ...
```

The calling code only sees `IMenuService`. It doesn't know (or care) how many layers are inside.

**Decorator vs inheritance:**

| | Inheritance | Decorator |
|---|---|---|
| When chosen | At compile time, fixed | At runtime, any combination |
| Combining 3 features | Up to 7 subclasses | 3 small classes, stacked as needed |
| Changes original class | Subclass depends on its internals | No, only uses its public interface |

- **Use it when:** you want to add cross-cutting extras (caching, logging, retries, validation, metrics) without touching the core class, and in any combination.
- **Avoid it when:** the extra behaviour is core to the class; then it belongs inside it.

> **Watch out:** the order of layers matters. `Logged(Cached(real))` logs every call, including cache hits; `Cached(Logged(real))` logs only real database calls.

> Remember: Decorator = **same interface in and out**, adds behaviour, can be stacked.

> **In real projects:** .NET streams (`new GZipStream(new BufferedStream(fileStream))`), `DelegatingHandler` in `HttpClient` (each handler adds retry, auth headers or logging), ASP.NET Core middleware (similar idea), and the Scrutor library's `services.Decorate<IMenuService, CachedMenuService>()`.

## 3. Facade — "one simple front door"
**In plain words:** A facade is a single, simple class that hides a complicated group of classes behind it. Callers use one easy method; the facade coordinates everything behind the scenes.

> **Real life:** A hotel reception desk. To check in, the hotel has to check your booking, assign a room, prepare a key card, take a deposit and tell housekeeping. You don't visit five departments. You talk to reception, and reception does it all.

**The problem in QuickBite.** Placing an order touches many subsystems: check the restaurant is open, check stock, charge the payment, create the order record, request a delivery partner, send a confirmation. If the mobile-app controller, the website controller and the "reorder" feature each do all six steps, the logic is duplicated three times and each copy drifts.

**The fix:** one `OrderFacade` with a single `PlaceOrder` method.

```csharp
public class OrderFacade
{
    private readonly IRestaurantService _restaurants;
    private readonly IInventoryService _inventory;
    private readonly IPaymentService _payments;
    private readonly IOrderRepository _orders;
    private readonly IDeliveryService _delivery;
    private readonly INotifier _notifier;

    public OrderFacade(IRestaurantService r, IInventoryService i, IPaymentService p,
                       IOrderRepository o, IDeliveryService d, INotifier n)
        => (_restaurants, _inventory, _payments, _orders, _delivery, _notifier) = (r, i, p, o, d, n);

    public async Task<string> PlaceOrderAsync(OrderRequest req)
    {
        if (!await _restaurants.IsOpenAsync(req.RestaurantId)) throw new InvalidOperationException("Restaurant is closed.");
        await _inventory.ReserveAsync(req.RestaurantId, req.Items);
        var paymentId = await _payments.ChargeAsync(req.CustomerId, req.Total);
        var orderId = await _orders.CreateAsync(req, paymentId);
        await _delivery.RequestPartnerAsync(orderId, req.Address);
        _notifier.Send(req.CustomerContact, $"Order {orderId} confirmed!");
        return orderId;
    }
}

// a controller stays tiny:
// [HttpPost] public Task<string> Post(OrderRequest req) => _orderFacade.PlaceOrderAsync(req);
```

```java
public class OrderFacade {
    private final RestaurantService restaurants; private final PaymentService payments;
    private final OrderRepository orders; private final DeliveryService delivery;
    // constructor omitted

    public String placeOrder(OrderRequest req) {
        if (!restaurants.isOpen(req.restaurantId())) throw new IllegalStateException("Restaurant is closed.");
        String paymentId = payments.charge(req.customerId(), req.total());
        String orderId = orders.create(req, paymentId);
        delivery.requestPartner(orderId, req.address());
        return orderId;
    }
}
```

```python
class OrderFacade:
    def __init__(self, restaurants, payments, orders, delivery):
        self.restaurants, self.payments, self.orders, self.delivery = restaurants, payments, orders, delivery

    def place_order(self, req):
        if not self.restaurants.is_open(req.restaurant_id):
            raise RuntimeError("Restaurant is closed.")
        payment_id = self.payments.charge(req.customer_id, req.total)
        order_id = self.orders.create(req, payment_id)
        self.delivery.request_partner(order_id, req.address)
        return order_id
```

The subsystems still exist and can still be used directly when needed. The facade is just the convenient front door for the common case.

- **Use it when:** callers keep repeating the same sequence of calls into several classes, or a library has a complex API and most users need one simple thing.
- **Avoid it when:** the facade starts collecting unrelated methods and becomes a "god class". Keep one facade per use case or area.

> Remember: Facade = **one simple method in front of many complex steps**. It simplifies; it doesn't add or translate.

> **In real projects:** Application/service-layer classes like `OrderService.PlaceOrder()` in clean architecture, SDK clients (`BlobClient.UploadAsync` hides chunking, retries and auth), `HttpClient` hiding sockets and TLS, and `WebApplication.CreateBuilder` setting up configuration, logging and DI in one call.

## 4. Proxy — "a stand-in that controls access"
**In plain words:** A proxy has the **same interface** as the real object and stands in front of it, deciding **whether, when or how** the real object gets called: checking permissions, creating it only when needed, caching, or calling it across the network.

> **Real life:** A credit card is a proxy for your bank account. Shops "use your account" through the card, but the card adds checks (PIN, limit, fraud detection) before any money actually moves.

**Common kinds of proxy:**

| Kind | What it controls | QuickBite example |
|---|---|---|
| **Protection proxy** | *Who* may call | Only admins may change a restaurant's commission |
| **Virtual (lazy) proxy** | *When* the real object is created | Load a restaurant's 500 reviews only when someone opens them |
| **Remote proxy** | *Where* the object lives | A local class that calls the Delivery microservice over HTTP |
| **Caching proxy** | *Whether* the real call is needed | Return the last exchange rate if it's < 1 minute old |

**The problem in QuickBite (protection proxy).** `RestaurantAdminService.SetCommission()` changes how much QuickBite earns. Only admins may call it, but the service itself shouldn't be cluttered with permission checks everywhere.

```csharp
public interface IRestaurantAdmin { void SetCommission(string restaurantId, decimal percent); }

public class RestaurantAdmin : IRestaurantAdmin               // the real object: just business logic
{
    public void SetCommission(string restaurantId, decimal percent)
        => Console.WriteLine($"Commission for {restaurantId} set to {percent}%");
}

public class RestaurantAdminProxy : IRestaurantAdmin          // the proxy: same interface + access control
{
    private readonly IRestaurantAdmin _real;
    private readonly ICurrentUser _user;
    public RestaurantAdminProxy(IRestaurantAdmin real, ICurrentUser user) => (_real, _user) = (real, user);

    public void SetCommission(string restaurantId, decimal percent)
    {
        if (!_user.IsInRole("Admin"))
            throw new UnauthorizedAccessException("Only admins can change commission.");
        _real.SetCommission(restaurantId, percent);           // allowed → forward to the real object
    }
}
```

```java
public class RestaurantAdminProxy implements RestaurantAdmin {
    private final RestaurantAdmin real;
    private final CurrentUser user;
    public RestaurantAdminProxy(RestaurantAdmin real, CurrentUser user) { this.real = real; this.user = user; }

    @Override
    public void setCommission(String restaurantId, double percent) {
        if (!user.hasRole("ADMIN")) throw new SecurityException("Only admins can change commission.");
        real.setCommission(restaurantId, percent);
    }
}
```

```python
class LazyReviews:
    """Virtual proxy: the expensive load happens on first access, not at creation."""
    def __init__(self, restaurant_id, repo):
        self.restaurant_id, self.repo, self._reviews = restaurant_id, repo, None

    def all(self):
        if self._reviews is None:                       # load only when someone actually asks
            self._reviews = self.repo.load_reviews(self.restaurant_id)
        return self._reviews
```

**Proxy vs Decorator — they look identical in code. The difference is intent:**

| | Decorator | Proxy |
|---|---|---|
| Purpose | **Add** features | **Control access** to the real object |
| Who creates the inner object | Usually the caller, stacking layers | Often the proxy itself (lazy/remote) |
| Stacking | Designed for many layers | Usually one |

- **Use it when:** you need lazy loading, access checks, caching, or a local stand-in for something remote, without the caller knowing.
- **Avoid it when:** a simple `if` inside the real class is clearer and only used once.

> Remember: Proxy = **same interface, stands in front, decides whether and when the real call happens**.

> **In real projects:** EF Core **lazy-loading proxies** (navigation properties load on first access), typed `HttpClient`s and gRPC/WCF clients (remote proxies for another service), Castle DynamicProxy used by mocking libraries like Moq, and API gateways acting as a proxy for many services.

## 5. Composite — "a group behaves like a single item"
**In plain words:** Composite lets you build **tree structures** where a container (a group) and a single item share the same interface, so code can treat "one thing" and "a group of things" exactly the same way.

> **Real life:** Folders on your computer. A folder can contain files *and* other folders. Ask any folder "how big are you?" and it adds up everything inside it, however deeply nested. You ask a file or a folder the same question.

**The problem in QuickBite.** The menu has single dishes (Butter Naan ₹40), combo meals (Thali = Dal + Rice + 2 Naan), and even combos inside combos (Family Pack = 2 Thalis + Dessert). The cart must calculate a price for each. Without a pattern you end up with `if (item is Combo) { loop... if (inner is Combo) { loop again... } }`.

**The fix:** one interface, `IMenuItem`, implemented by both a single dish and a combo; the combo's price is the sum of its children's prices.

```csharp
public interface IMenuItem
{
    string Name { get; }
    decimal Price { get; }
}

public class Dish : IMenuItem                                // a leaf: no children
{
    public string Name { get; }
    public decimal Price { get; }
    public Dish(string name, decimal price) => (Name, Price) = (name, price);
}

public class Combo : IMenuItem                               // a composite: holds other items
{
    private readonly List<IMenuItem> _items = new();
    public string Name { get; }
    public decimal Discount { get; }
    public Combo(string name, decimal discount = 0) => (Name, Discount) = (name, discount);

    public Combo Add(IMenuItem item) { _items.Add(item); return this; }

    public decimal Price => _items.Sum(i => i.Price) - Discount;   // works for dishes AND nested combos
}

var naan = new Dish("Butter Naan", 40);
var thali = new Combo("Thali", discount: 20)
    .Add(new Dish("Dal Makhani", 180)).Add(new Dish("Jeera Rice", 120)).Add(naan).Add(naan);
var familyPack = new Combo("Family Pack", discount: 50)
    .Add(thali).Add(thali).Add(new Dish("Gulab Jamun", 90));

Console.WriteLine(thali.Price);        // 180 + 120 + 40 + 40 - 20 = 360
Console.WriteLine(familyPack.Price);   // 360 + 360 + 90 - 50 = 760
```

```java
interface MenuItem { String name(); double price(); }

record Dish(String name, double price) implements MenuItem { }

class Combo implements MenuItem {
    private final String name; private final double discount;
    private final List<MenuItem> items = new ArrayList<>();
    Combo(String name, double discount) { this.name = name; this.discount = discount; }
    Combo add(MenuItem item) { items.add(item); return this; }
    public String name() { return name; }
    public double price() { return items.stream().mapToDouble(MenuItem::price).sum() - discount; }
}
```

```python
class Dish:
    def __init__(self, name, price):
        self.name, self._price = name, price
    def price(self):
        return self._price

class Combo:
    def __init__(self, name, discount=0):
        self.name, self.discount, self.items = name, discount, []
    def add(self, item):
        self.items.append(item); return self
    def price(self):
        return sum(i.price() for i in self.items) - self.discount   # recursion happens naturally

naan = Dish("Butter Naan", 40)
thali = Combo("Thali", 20).add(Dish("Dal Makhani", 180)).add(Dish("Jeera Rice", 120)).add(naan).add(naan)
print(thali.price())   # 360
```

The cart just calls `item.Price` on everything. It never checks whether an item is a dish or a combo.

- **Use it when:** your data is naturally a **tree** (menus, folders, org charts, UI layouts, permission groups) and you want to treat leaves and groups uniformly.
- **Avoid it when:** the structure is flat; a list is enough.

> Remember: Composite = **leaf and group share one interface**; the group's answer is built from its children's answers.

> **In real projects:** UI control trees (a Blazor/WPF panel containing controls and other panels), `IConfiguration` sections containing values and sub-sections, org charts and category trees in e-commerce, file systems, and permission groups containing users and other groups.

## Choosing the right structural pattern
| Your situation | Pattern |
|---|---|
| "This class does what I need, but its methods don't match my interface." | **Adapter** |
| "I want to add caching/logging/retry to an object without editing it." | **Decorator** |
| "Callers keep doing the same 6 steps across 6 services." | **Facade** |
| "I need to check permissions, load lazily, or call something remote, transparently." | **Proxy** |
| "I have a tree of things, and groups should behave like single items." | **Composite** |

## Common mistakes
- **Confusing Adapter and Facade.** Adapter makes **one** class fit **an existing interface**. Facade gives a **new, simpler** interface to **many** classes.
- **Decorators that change the interface.** A decorator must look exactly like what it wraps, or callers can't swap it in.
- **Facade becoming a god class** with dozens of unrelated methods. Split by use case.
- **Proxies that hide expensive calls.** A lazy-loading proxy can cause the "N+1 queries" problem (e.g. EF lazy loading in a loop). Know when the real call happens.
- **Forgetting to register the wrapper in DI**, so the app silently uses the unwrapped class.

## Interview answers
**Decorator vs inheritance?**
Inheritance adds behaviour at compile time and needs a subclass for every combination (cached, logged, cached+logged…). A decorator wraps an object behind the same interface and adds behaviour at runtime, so you can stack any combination of small, single-purpose wrappers without touching the original class. That follows the open/closed principle: extend without modifying.

**Adapter vs Facade vs Proxy vs Decorator?**
All four wrap something. Adapter **translates** an incompatible interface into the one you expect. Facade **simplifies** a complex subsystem behind one easy method. Proxy keeps the **same** interface and **controls access** (permissions, lazy loading, remote calls, caching). Decorator keeps the **same** interface and **adds** behaviour, and is designed to be stacked.

**Give .NET examples of the Decorator pattern.**
Streams: `GZipStream` and `BufferedStream` wrap another `Stream` and add compression or buffering. `HttpClient` message handlers: each `DelegatingHandler` wraps the next one to add retries, logging or auth headers. Scrutor's `services.Decorate<,>()` lets you register decorators in DI.

**Where is the Proxy pattern used in .NET?**
EF Core lazy-loading proxies create a subclass of your entity that loads navigation properties on first access. Mocking libraries like Moq generate proxy objects at runtime. gRPC and typed HTTP clients are remote proxies: they look like local objects but send calls over the network.

**When would you use Composite?**
For tree structures where groups and single items should be handled the same way, such as menus with combos inside combos, folder/file systems, org charts or nested UI panels. The client calls one method (`Price`, `Size`, `Render`) and the composite computes its result from its children recursively.
