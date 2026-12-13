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

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;

// OUR interface: what the rest of QuickBite expects
public interface IDistanceService
{
    double GetDistanceKm(double fromLat, double fromLng, double toLat, double toLng);
}

// THEIR code (a third-party maps library you can't change)
public record Coordinate(double Latitude, double Longitude);
public class RouteResult { public int DistanceMeters { get; set; } }
public class GeoMapsClient
{
    public RouteResult CalculateRoute(Coordinate origin, Coordinate destination)
    {
        Console.WriteLine($"GeoMaps called with ({origin.Latitude:0.0000}, {origin.Longitude:0.0000}) -> ({destination.Latitude:0.0000}, {destination.Longitude:0.0000})");
        return new RouteResult { DistanceMeters = 5240 };     // pretend this came from their servers
    }
}

// The adapter: looks like OUR interface, talks to THEIR client
public class GeoMapsAdapter : IDistanceService
{
    private readonly GeoMapsClient _client;
    public GeoMapsAdapter(GeoMapsClient client) => _client = client;

    public double GetDistanceKm(double fromLat, double fromLng, double toLat, double toLng)
    {
        var route = _client.CalculateRoute(new Coordinate(fromLat, fromLng), new Coordinate(toLat, toLng));
        return route.DistanceMeters / 1000.0;                // their meters -> our km
    }
}

// Our own code: only knows IDistanceService
public class DeliveryFeeCalculator
{
    private readonly IDistanceService _distance;
    public DeliveryFeeCalculator(IDistanceService distance) => _distance = distance;

    public double FeeFor(double rLat, double rLng, double cLat, double cLng)
    {
        double km = _distance.GetDistanceKm(rLat, rLng, cLat, cLng);
        Console.WriteLine($"Delivery distance: {km:0.00} km");
        return km * 10;                                      // 10 per km
    }
}

public static class Program
{
    public static void Main()
    {
        IDistanceService distance = new GeoMapsAdapter(new GeoMapsClient());
        var calculator = new DeliveryFeeCalculator(distance);

        double fee = calculator.FeeFor(12.9716, 77.5946, 12.9352, 77.6245);
        Console.WriteLine($"Delivery fee: {fee:0.00}");
    }
}
```

```java
// OUR interface: what the rest of QuickBite expects
interface DistanceService {
    double getDistanceKm(double fromLat, double fromLng, double toLat, double toLng);
}

// THEIR code (a third-party maps library you can't change)
class Coordinate {
    final double latitude, longitude;
    Coordinate(double latitude, double longitude) { this.latitude = latitude; this.longitude = longitude; }
}
class RouteResult { int distanceMeters; }
class GeoMapsClient {
    RouteResult calculateRoute(Coordinate origin, Coordinate destination) {
        System.out.println(String.format("GeoMaps called with (%.4f, %.4f) -> (%.4f, %.4f)",
            origin.latitude, origin.longitude, destination.latitude, destination.longitude));
        RouteResult r = new RouteResult();
        r.distanceMeters = 5240;                              // pretend this came from their servers
        return r;
    }
}

// The adapter: looks like OUR interface, talks to THEIR client
class GeoMapsAdapter implements DistanceService {
    private final GeoMapsClient client;
    GeoMapsAdapter(GeoMapsClient client) { this.client = client; }

    public double getDistanceKm(double fromLat, double fromLng, double toLat, double toLng) {
        RouteResult route = client.calculateRoute(new Coordinate(fromLat, fromLng), new Coordinate(toLat, toLng));
        return route.distanceMeters / 1000.0;                 // their meters -> our km
    }
}

// Our own code: only knows DistanceService
class DeliveryFeeCalculator {
    private final DistanceService distance;
    DeliveryFeeCalculator(DistanceService distance) { this.distance = distance; }

    double feeFor(double rLat, double rLng, double cLat, double cLng) {
        double km = distance.getDistanceKm(rLat, rLng, cLat, cLng);
        System.out.println(String.format("Delivery distance: %.2f km", km));
        return km * 10;                                       // 10 per km
    }
}

public class Main {
    public static void main(String[] args) {
        DistanceService distance = new GeoMapsAdapter(new GeoMapsClient());
        DeliveryFeeCalculator calculator = new DeliveryFeeCalculator(distance);

        double fee = calculator.feeFor(12.9716, 77.5946, 12.9352, 77.6245);
        System.out.println(String.format("Delivery fee: %.2f", fee));
    }
}
```

```python
# THEIR code (a third-party maps library you can't change)
class GeoMapsClient:
    def calculate_route(self, origin, destination):
        print(f"GeoMaps called with ({origin[0]:.4f}, {origin[1]:.4f}) -> ({destination[0]:.4f}, {destination[1]:.4f})")
        return {"distance_meters": 5240}          # pretend this came from their servers


# The adapter: looks like what OUR code expects, talks to THEIR client
class GeoMapsAdapter:
    def __init__(self, client):
        self._client = client

    def get_distance_km(self, from_lat, from_lng, to_lat, to_lng):
        route = self._client.calculate_route((from_lat, from_lng), (to_lat, to_lng))
        return route["distance_meters"] / 1000    # their meters -> our km


# Our own code: only calls get_distance_km
class DeliveryFeeCalculator:
    def __init__(self, distance_service):
        self._distance = distance_service

    def fee_for(self, r_lat, r_lng, c_lat, c_lng):
        km = self._distance.get_distance_km(r_lat, r_lng, c_lat, c_lng)
        print(f"Delivery distance: {km:.2f} km")
        return km * 10                            # 10 per km


if __name__ == "__main__":
    calculator = DeliveryFeeCalculator(GeoMapsAdapter(GeoMapsClient()))
    fee = calculator.fee_for(12.9716, 77.5946, 12.9352, 77.6245)
    print(f"Delivery fee: {fee:.2f}")
```

```cpp
#include <cstdio>

// OUR interface: what the rest of QuickBite expects
class DistanceService {
public:
    virtual ~DistanceService() = default;
    virtual double getDistanceKm(double fromLat, double fromLng, double toLat, double toLng) = 0;
};

// THEIR code (a third-party maps library you can't change)
struct Coordinate { double latitude, longitude; };
struct RouteResult { int distanceMeters; };
class GeoMapsClient {
public:
    RouteResult calculateRoute(Coordinate origin, Coordinate destination) {
        printf("GeoMaps called with (%.4f, %.4f) -> (%.4f, %.4f)\n",
               origin.latitude, origin.longitude, destination.latitude, destination.longitude);
        return RouteResult{5240};                             // pretend this came from their servers
    }
};

// The adapter: looks like OUR interface, talks to THEIR client
class GeoMapsAdapter : public DistanceService {
public:
    explicit GeoMapsAdapter(GeoMapsClient& client) : client_(client) {}
    double getDistanceKm(double fromLat, double fromLng, double toLat, double toLng) override {
        RouteResult route = client_.calculateRoute({fromLat, fromLng}, {toLat, toLng});
        return route.distanceMeters / 1000.0;                 // their meters -> our km
    }
private:
    GeoMapsClient& client_;
};

// Our own code: only knows DistanceService
class DeliveryFeeCalculator {
public:
    explicit DeliveryFeeCalculator(DistanceService& distance) : distance_(distance) {}
    double feeFor(double rLat, double rLng, double cLat, double cLng) {
        double km = distance_.getDistanceKm(rLat, rLng, cLat, cLng);
        printf("Delivery distance: %.2f km\n", km);
        return km * 10;                                       // 10 per km
    }
private:
    DistanceService& distance_;
};

int main() {
    GeoMapsClient client;
    GeoMapsAdapter adapter(client);
    DeliveryFeeCalculator calculator(adapter);

    double fee = calculator.feeFor(12.9716, 77.5946, 12.9352, 77.6245);
    printf("Delivery fee: %.2f\n", fee);
}
```

**Output**

```text
GeoMaps called with (12.9716, 77.5946) -> (12.9352, 77.6245)
Delivery distance: 5.24 km
Delivery fee: 52.40
```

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

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

public interface IMenuService { Task<List<string>> GetMenuAsync(string restaurantId); }

// 1. the real work, nothing else
public class MenuService : IMenuService
{
    public static int DatabaseQueries;
    public async Task<List<string>> GetMenuAsync(string restaurantId)
    {
        DatabaseQueries++;
        Console.WriteLine($"  (database query for {restaurantId})");
        await Task.Delay(100);                                  // pretend this is the database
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
        if (_cache.TryGetValue(restaurantId, out var menu)) return menu;
        menu = await _inner.GetMenuAsync(restaurantId);
        _cache[restaurantId] = menu;
        return menu;
    }
}

// 3. adds logging, same interface
public class LoggedMenuService : IMenuService
{
    private readonly IMenuService _inner;
    public LoggedMenuService(IMenuService inner) => _inner = inner;

    public async Task<List<string>> GetMenuAsync(string restaurantId)
    {
        var result = await _inner.GetMenuAsync(restaurantId);
        Console.WriteLine($"Menu for {restaurantId} loaded ({result.Count} items)");
        return result;
    }
}

public static class Program
{
    public static async Task Main()
    {
        // stack the layers:  Logged -> Cached -> real
        IMenuService menus = new LoggedMenuService(new CachedMenuService(new MenuService()));

        // three customers open menus; the caller doesn't know about caching or logging
        await menus.GetMenuAsync("R12");
        await menus.GetMenuAsync("R12");                        // served from the cache
        await menus.GetMenuAsync("R7");
        Console.WriteLine($"Database queries: {MenuService.DatabaseQueries}");
    }
}
```

```java
import java.util.HashMap;
import java.util.List;
import java.util.Map;

interface MenuService { List<String> getMenu(String restaurantId); }

// 1. the real work, nothing else
class DbMenuService implements MenuService {
    static int databaseQueries = 0;
    public List<String> getMenu(String restaurantId) {
        databaseQueries++;
        System.out.println("  (database query for " + restaurantId + ")");
        return List.of("Paneer Tikka", "Dal Makhani", "Butter Naan");
    }
}

// 2. adds caching, same interface
class CachedMenuService implements MenuService {
    private final MenuService inner;
    private final Map<String, List<String>> cache = new HashMap<>();
    CachedMenuService(MenuService inner) { this.inner = inner; }

    public List<String> getMenu(String restaurantId) {
        return cache.computeIfAbsent(restaurantId, inner::getMenu);   // only calls inner on a miss
    }
}

// 3. adds logging, same interface
class LoggedMenuService implements MenuService {
    private final MenuService inner;
    LoggedMenuService(MenuService inner) { this.inner = inner; }

    public List<String> getMenu(String restaurantId) {
        List<String> result = inner.getMenu(restaurantId);
        System.out.println("Menu for " + restaurantId + " loaded (" + result.size() + " items)");
        return result;
    }
}

public class Main {
    public static void main(String[] args) {
        // stack the layers:  Logged -> Cached -> real
        MenuService menus = new LoggedMenuService(new CachedMenuService(new DbMenuService()));

        // three customers open menus; the caller doesn't know about caching or logging
        menus.getMenu("R12");
        menus.getMenu("R12");                                   // served from the cache
        menus.getMenu("R7");
        System.out.println("Database queries: " + DbMenuService.databaseQueries);
    }
}
```

```python
# 1. the real work, nothing else
class MenuService:
    database_queries = 0
    def get_menu(self, restaurant_id):
        MenuService.database_queries += 1
        print(f"  (database query for {restaurant_id})")
        return ["Paneer Tikka", "Dal Makhani", "Butter Naan"]

# 2. adds caching, same method
class CachedMenuService:
    def __init__(self, inner):
        self._inner, self._cache = inner, {}
    def get_menu(self, restaurant_id):
        if restaurant_id not in self._cache:
            self._cache[restaurant_id] = self._inner.get_menu(restaurant_id)
        return self._cache[restaurant_id]

# 3. adds logging, same method
class LoggedMenuService:
    def __init__(self, inner):
        self._inner = inner
    def get_menu(self, restaurant_id):
        result = self._inner.get_menu(restaurant_id)
        print(f"Menu for {restaurant_id} loaded ({len(result)} items)")
        return result


if __name__ == "__main__":
    # stack the layers:  Logged -> Cached -> real
    menus = LoggedMenuService(CachedMenuService(MenuService()))

    # three customers open menus; the caller doesn't know about caching or logging
    menus.get_menu("R12")
    menus.get_menu("R12")                        # served from the cache
    menus.get_menu("R7")
    print(f"Database queries: {MenuService.database_queries}")
```

```cpp
#include <iostream>
#include <map>
#include <memory>
#include <string>
#include <vector>
using namespace std;

class MenuService {
public:
    virtual ~MenuService() = default;
    virtual vector<string> getMenu(const string& restaurantId) = 0;
};

// 1. the real work, nothing else
class DbMenuService : public MenuService {
public:
    static inline int databaseQueries = 0;
    vector<string> getMenu(const string& restaurantId) override {
        databaseQueries++;
        cout << "  (database query for " << restaurantId << ")\n";
        return {"Paneer Tikka", "Dal Makhani", "Butter Naan"};
    }
};

// 2. adds caching, same interface
class CachedMenuService : public MenuService {
public:
    explicit CachedMenuService(unique_ptr<MenuService> inner) : inner_(move(inner)) {}
    vector<string> getMenu(const string& restaurantId) override {
        auto it = cache_.find(restaurantId);
        if (it != cache_.end()) return it->second;
        return cache_[restaurantId] = inner_->getMenu(restaurantId);
    }
private:
    unique_ptr<MenuService> inner_;
    map<string, vector<string>> cache_;
};

// 3. adds logging, same interface
class LoggedMenuService : public MenuService {
public:
    explicit LoggedMenuService(unique_ptr<MenuService> inner) : inner_(move(inner)) {}
    vector<string> getMenu(const string& restaurantId) override {
        auto result = inner_->getMenu(restaurantId);
        cout << "Menu for " << restaurantId << " loaded (" << result.size() << " items)\n";
        return result;
    }
private:
    unique_ptr<MenuService> inner_;
};

int main() {
    // stack the layers:  Logged -> Cached -> real
    unique_ptr<MenuService> menus =
        make_unique<LoggedMenuService>(make_unique<CachedMenuService>(make_unique<DbMenuService>()));

    // three customers open menus; the caller doesn't know about caching or logging
    menus->getMenu("R12");
    menus->getMenu("R12");                                     // served from the cache
    menus->getMenu("R7");
    cout << "Database queries: " << DbMenuService::databaseQueries << "\n";
}
```

**Output**

```text
  (database query for R12)
Menu for R12 loaded (3 items)
Menu for R12 loaded (3 items)
  (database query for R7)
Menu for R7 loaded (3 items)
Database queries: 2
```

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

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;

public record OrderRequest(string CustomerId, string CustomerContact, string RestaurantId,
                           List<string> Items, decimal Total, string Address);

// The subsystems (in a real app each is its own service with a database or an API behind it)
public class RestaurantService { public bool IsOpen(string id) { bool open = id != "R99"; if (open) Console.WriteLine($"1. Restaurant {id} is open"); return open; } }
public class InventoryService  { public void Reserve(string id, List<string> items) => Console.WriteLine($"2. Reserved {items.Count} items at {id}"); }
public class PaymentService    { public string Charge(string customer, decimal amount) { Console.WriteLine($"3. Charged customer {customer}: {amount:0.00}"); return "PAY-77"; } }
public class OrderRepository   { public string Create(OrderRequest r, string paymentId) { Console.WriteLine("4. Created order ORD-1001"); return "ORD-1001"; } }
public class DeliveryService   { public void RequestPartner(string orderId, string address) => Console.WriteLine($"5. Delivery partner requested for {orderId} to {address}"); }
public class SmsNotifier       { public void Send(string to, string msg) => Console.WriteLine($"6. SMS to {to}: {msg}"); }

// The facade: ONE simple method that runs the whole flow in the right order
public class OrderFacade
{
    private readonly RestaurantService _restaurants = new();
    private readonly InventoryService _inventory = new();
    private readonly PaymentService _payments = new();
    private readonly OrderRepository _orders = new();
    private readonly DeliveryService _delivery = new();
    private readonly SmsNotifier _notifier = new();

    public string PlaceOrder(OrderRequest req)
    {
        if (!_restaurants.IsOpen(req.RestaurantId)) throw new InvalidOperationException($"Restaurant {req.RestaurantId} is closed.");
        _inventory.Reserve(req.RestaurantId, req.Items);
        var paymentId = _payments.Charge(req.CustomerId, req.Total);
        var orderId = _orders.Create(req, paymentId);
        _delivery.RequestPartner(orderId, req.Address);
        _notifier.Send(req.CustomerContact, $"Order {orderId} confirmed!");
        return orderId;
    }
}

public static class Program
{
    // Main plays the controller: it makes one call and doesn't know the six steps
    public static void Main()
    {
        var facade = new OrderFacade();

        var ok = new OrderRequest("C42", "+91-98450", "R12", new() { "Paneer Tikka", "Butter Naan" }, 450m, "MG Road 5");
        Console.WriteLine($"Controller got: {facade.PlaceOrder(ok)}");

        try
        {
            facade.PlaceOrder(ok with { RestaurantId = "R99" });
        }
        catch (InvalidOperationException ex)
        {
            Console.WriteLine($"Error: {ex.Message}");
        }
    }
}
```

```java
import java.util.List;

class OrderRequest {
    final String customerId, customerContact, restaurantId, address;
    final List<String> items;
    final double total;
    OrderRequest(String customerId, String customerContact, String restaurantId, List<String> items, double total, String address) {
        this.customerId = customerId; this.customerContact = customerContact; this.restaurantId = restaurantId;
        this.items = items; this.total = total; this.address = address;
    }
}

// The subsystems (in a real app each is its own service with a database or an API behind it)
class RestaurantService { boolean isOpen(String id) { boolean open = !id.equals("R99"); if (open) System.out.println("1. Restaurant " + id + " is open"); return open; } }
class InventoryService  { void reserve(String id, List<String> items) { System.out.println("2. Reserved " + items.size() + " items at " + id); } }
class PaymentService    { String charge(String customer, double amount) { System.out.println("3. Charged customer " + customer + ": " + String.format("%.2f", amount)); return "PAY-77"; } }
class OrderRepository   { String create(OrderRequest r, String paymentId) { System.out.println("4. Created order ORD-1001"); return "ORD-1001"; } }
class DeliveryService   { void requestPartner(String orderId, String address) { System.out.println("5. Delivery partner requested for " + orderId + " to " + address); } }
class SmsNotifier       { void send(String to, String msg) { System.out.println("6. SMS to " + to + ": " + msg); } }

// The facade: ONE simple method that runs the whole flow in the right order
class OrderFacade {
    private final RestaurantService restaurants = new RestaurantService();
    private final InventoryService inventory = new InventoryService();
    private final PaymentService payments = new PaymentService();
    private final OrderRepository orders = new OrderRepository();
    private final DeliveryService delivery = new DeliveryService();
    private final SmsNotifier notifier = new SmsNotifier();

    String placeOrder(OrderRequest req) {
        if (!restaurants.isOpen(req.restaurantId)) throw new IllegalStateException("Restaurant " + req.restaurantId + " is closed.");
        inventory.reserve(req.restaurantId, req.items);
        String paymentId = payments.charge(req.customerId, req.total);
        String orderId = orders.create(req, paymentId);
        delivery.requestPartner(orderId, req.address);
        notifier.send(req.customerContact, "Order " + orderId + " confirmed!");
        return orderId;
    }
}

public class Main {
    // main plays the controller: it makes one call and doesn't know the six steps
    public static void main(String[] args) {
        OrderFacade facade = new OrderFacade();

        OrderRequest ok = new OrderRequest("C42", "+91-98450", "R12", List.of("Paneer Tikka", "Butter Naan"), 450, "MG Road 5");
        System.out.println("Controller got: " + facade.placeOrder(ok));

        try {
            facade.placeOrder(new OrderRequest("C42", "+91-98450", "R99", ok.items, 450, "MG Road 5"));
        } catch (IllegalStateException ex) {
            System.out.println("Error: " + ex.getMessage());
        }
    }
}
```

```python
# The subsystems (in a real app each is its own service with a database or an API behind it)
class RestaurantService:
    def is_open(self, rid):
        is_open = rid != "R99"
        if is_open:
            print(f"1. Restaurant {rid} is open")
        return is_open

class InventoryService:
    def reserve(self, rid, items): print(f"2. Reserved {len(items)} items at {rid}")

class PaymentService:
    def charge(self, customer, amount):
        print(f"3. Charged customer {customer}: {amount:.2f}")
        return "PAY-77"

class OrderRepository:
    def create(self, req, payment_id):
        print("4. Created order ORD-1001")
        return "ORD-1001"

class DeliveryService:
    def request_partner(self, order_id, address): print(f"5. Delivery partner requested for {order_id} to {address}")

class SmsNotifier:
    def send(self, to, msg): print(f"6. SMS to {to}: {msg}")


# The facade: ONE simple method that runs the whole flow in the right order
class OrderFacade:
    def __init__(self):
        self.restaurants, self.inventory, self.payments = RestaurantService(), InventoryService(), PaymentService()
        self.orders, self.delivery, self.notifier = OrderRepository(), DeliveryService(), SmsNotifier()

    def place_order(self, req):
        if not self.restaurants.is_open(req["restaurant_id"]):
            raise RuntimeError(f"Restaurant {req['restaurant_id']} is closed.")
        self.inventory.reserve(req["restaurant_id"], req["items"])
        payment_id = self.payments.charge(req["customer_id"], req["total"])
        order_id = self.orders.create(req, payment_id)
        self.delivery.request_partner(order_id, req["address"])
        self.notifier.send(req["customer_contact"], f"Order {order_id} confirmed!")
        return order_id


if __name__ == "__main__":
    # this block plays the controller: one call, no knowledge of the six steps
    facade = OrderFacade()
    ok = {"customer_id": "C42", "customer_contact": "+91-98450", "restaurant_id": "R12",
          "items": ["Paneer Tikka", "Butter Naan"], "total": 450, "address": "MG Road 5"}
    print(f"Controller got: {facade.place_order(ok)}")

    try:
        facade.place_order({**ok, "restaurant_id": "R99"})
    except RuntimeError as ex:
        print(f"Error: {ex}")
```

```cpp
#include <cstdio>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;

struct OrderRequest {
    string customerId, customerContact, restaurantId;
    vector<string> items;
    double total;
    string address;
};

// The subsystems (in a real app each is its own service with a database or an API behind it)
struct RestaurantService { bool isOpen(const string& id) { bool open = id != "R99"; if (open) cout << "1. Restaurant " << id << " is open\n"; return open; } };
struct InventoryService  { void reserve(const string& id, const vector<string>& items) { cout << "2. Reserved " << items.size() << " items at " << id << "\n"; } };
struct PaymentService    { string charge(const string& customer, double amount) { printf("3. Charged customer %s: %.2f\n", customer.c_str(), amount); return "PAY-77"; } };
struct OrderRepository   { string create(const OrderRequest&, const string&) { cout << "4. Created order ORD-1001\n"; return "ORD-1001"; } };
struct DeliveryService   { void requestPartner(const string& orderId, const string& address) { cout << "5. Delivery partner requested for " << orderId << " to " << address << "\n"; } };
struct SmsNotifier       { void send(const string& to, const string& msg) { cout << "6. SMS to " << to << ": " << msg << "\n"; } };

// The facade: ONE simple method that runs the whole flow in the right order
class OrderFacade {
public:
    string placeOrder(const OrderRequest& req) {
        if (!restaurants_.isOpen(req.restaurantId)) throw runtime_error("Restaurant " + req.restaurantId + " is closed.");
        inventory_.reserve(req.restaurantId, req.items);
        cout.flush();
        string paymentId = payments_.charge(req.customerId, req.total);
        string orderId = orders_.create(req, paymentId);
        delivery_.requestPartner(orderId, req.address);
        notifier_.send(req.customerContact, "Order " + orderId + " confirmed!");
        return orderId;
    }
private:
    RestaurantService restaurants_; InventoryService inventory_; PaymentService payments_;
    OrderRepository orders_; DeliveryService delivery_; SmsNotifier notifier_;
};

int main() {
    // main plays the controller: one call, no knowledge of the six steps
    OrderFacade facade;
    OrderRequest ok{"C42", "+91-98450", "R12", {"Paneer Tikka", "Butter Naan"}, 450, "MG Road 5"};
    string orderId = facade.placeOrder(ok);
    cout << "Controller got: " << orderId << "\n";

    try {
        OrderRequest closed = ok;
        closed.restaurantId = "R99";
        facade.placeOrder(closed);
    } catch (const runtime_error& ex) {
        cout << "Error: " << ex.what() << "\n";
    }
}
```

**Output**

```text
1. Restaurant R12 is open
2. Reserved 2 items at R12
3. Charged customer C42: 450.00
4. Created order ORD-1001
5. Delivery partner requested for ORD-1001 to MG Road 5
6. SMS to +91-98450: Order ORD-1001 confirmed!
Controller got: ORD-1001
Error: Restaurant R99 is closed.
```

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

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;

public interface ICurrentUser { string Name { get; } bool IsInRole(string role); }
public class FakeUser(string name, string role) : ICurrentUser
{
    public string Name => name;
    public bool IsInRole(string r) => r == role;
}

public interface IRestaurantAdmin { void SetCommission(string restaurantId, decimal percent); }

public class RestaurantAdmin : IRestaurantAdmin              // the real object: just business logic
{
    public void SetCommission(string restaurantId, decimal percent)
        => Console.WriteLine($"Commission for {restaurantId} set to {percent}%");
}

public class RestaurantAdminProxy : IRestaurantAdmin         // the proxy: same interface + access control
{
    private readonly IRestaurantAdmin _real;
    private readonly ICurrentUser _user;
    public RestaurantAdminProxy(IRestaurantAdmin real, ICurrentUser user) => (_real, _user) = (real, user);

    public void SetCommission(string restaurantId, decimal percent)
    {
        if (!_user.IsInRole("Admin"))
            throw new UnauthorizedAccessException("Only admins can change commission.");
        _real.SetCommission(restaurantId, percent);
    }
}

public static class Program
{
    public static void Main()
    {
        foreach (ICurrentUser user in new ICurrentUser[] { new FakeUser("Priya", "Admin"), new FakeUser("Kiran", "Support") })
        {
            // the caller only sees IRestaurantAdmin; it can't tell it's talking to a proxy
            IRestaurantAdmin admin = new RestaurantAdminProxy(new RestaurantAdmin(), user);
            try
            {
                Console.Write($"{user.Name}: ");
                admin.SetCommission("R12", 18);
            }
            catch (UnauthorizedAccessException ex)
            {
                Console.WriteLine($"Error: {ex.Message}");
            }
        }
    }
}
```

```java
interface CurrentUser { String name(); boolean isInRole(String role); }
class FakeUser implements CurrentUser {
    private final String name, role;
    FakeUser(String name, String role) { this.name = name; this.role = role; }
    public String name() { return name; }
    public boolean isInRole(String r) { return r.equals(role); }
}

interface RestaurantAdmin { void setCommission(String restaurantId, int percent); }

class RealRestaurantAdmin implements RestaurantAdmin {        // the real object: just business logic
    public void setCommission(String restaurantId, int percent) {
        System.out.println("Commission for " + restaurantId + " set to " + percent + "%");
    }
}

class RestaurantAdminProxy implements RestaurantAdmin {       // the proxy: same interface + access control
    private final RestaurantAdmin real;
    private final CurrentUser user;
    RestaurantAdminProxy(RestaurantAdmin real, CurrentUser user) { this.real = real; this.user = user; }

    public void setCommission(String restaurantId, int percent) {
        if (!user.isInRole("Admin")) throw new SecurityException("Only admins can change commission.");
        real.setCommission(restaurantId, percent);
    }
}

public class Main {
    public static void main(String[] args) {
        for (CurrentUser user : new CurrentUser[] { new FakeUser("Priya", "Admin"), new FakeUser("Kiran", "Support") }) {
            // the caller only sees RestaurantAdmin; it can't tell it's talking to a proxy
            RestaurantAdmin admin = new RestaurantAdminProxy(new RealRestaurantAdmin(), user);
            try {
                System.out.print(user.name() + ": ");
                admin.setCommission("R12", 18);
            } catch (SecurityException ex) {
                System.out.println("Error: " + ex.getMessage());
            }
        }
    }
}
```

```python
class FakeUser:
    def __init__(self, name, role):
        self.name, self.role = name, role
    def is_in_role(self, role):
        return role == self.role


class RestaurantAdmin:                         # the real object: just business logic
    def set_commission(self, restaurant_id, percent):
        print(f"Commission for {restaurant_id} set to {percent}%")


class RestaurantAdminProxy:                    # the proxy: same method + access control
    def __init__(self, real, user):
        self._real, self._user = real, user
    def set_commission(self, restaurant_id, percent):
        if not self._user.is_in_role("Admin"):
            raise PermissionError("Only admins can change commission.")
        self._real.set_commission(restaurant_id, percent)


if __name__ == "__main__":
    for user in [FakeUser("Priya", "Admin"), FakeUser("Kiran", "Support")]:
        # the caller can't tell it's talking to a proxy
        admin = RestaurantAdminProxy(RestaurantAdmin(), user)
        try:
            print(f"{user.name}: ", end="")
            admin.set_commission("R12", 18)
        except PermissionError as ex:
            print(f"Error: {ex}")
```

```cpp
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;

struct User { string name, role; bool isInRole(const string& r) const { return r == role; } };

class RestaurantAdmin {
public:
    virtual ~RestaurantAdmin() = default;
    virtual void setCommission(const string& restaurantId, int percent) = 0;
};

class RealRestaurantAdmin : public RestaurantAdmin {          // the real object: just business logic
public:
    void setCommission(const string& restaurantId, int percent) override {
        cout << "Commission for " << restaurantId << " set to " << percent << "%\n";
    }
};

class RestaurantAdminProxy : public RestaurantAdmin {         // the proxy: same interface + access control
public:
    RestaurantAdminProxy(RestaurantAdmin& real, const User& user) : real_(real), user_(user) {}
    void setCommission(const string& restaurantId, int percent) override {
        if (!user_.isInRole("Admin")) throw runtime_error("Only admins can change commission.");
        real_.setCommission(restaurantId, percent);
    }
private:
    RestaurantAdmin& real_;
    const User& user_;
};

int main() {
    RealRestaurantAdmin real;
    vector<User> users = {{"Priya", "Admin"}, {"Kiran", "Support"}};
    for (const auto& user : users) {
        // the caller only sees RestaurantAdmin; it can't tell it's talking to a proxy
        RestaurantAdminProxy proxy(real, user);
        RestaurantAdmin& admin = proxy;
        try {
            cout << user.name << ": ";
            admin.setCommission("R12", 18);
        } catch (const runtime_error& ex) {
            cout << "Error: " << ex.what() << "\n";
        }
    }
}
```

**Output**

```text
Priya: Commission for R12 set to 18%
Kiran: Error: Only admins can change commission.
```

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

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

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
    public decimal Price => _items.Sum(i => i.Price) - Discount;
}

public static class Program
{
    // The cart doesn't care whether an item is a dish or a combo: it just asks for Price
    static decimal CartTotal(IEnumerable<IMenuItem> cart) => cart.Sum(i => i.Price);

    public static void Main()
    {
        var naan = new Dish("Butter Naan", 40);
        var thali = new Combo("Thali", discount: 20)
            .Add(new Dish("Dal Makhani", 180)).Add(new Dish("Jeera Rice", 120)).Add(naan).Add(naan);
        var familyPack = new Combo("Family Pack", discount: 50)
            .Add(thali).Add(thali).Add(new Dish("Gulab Jamun", 90));

        Console.WriteLine($"{thali.Name}: {thali.Price}");
        Console.WriteLine($"{familyPack.Name}: {familyPack.Price}");

        var cart = new List<IMenuItem> { familyPack, new Dish("Masala Chai", 30) };
        Console.WriteLine($"Cart total: {CartTotal(cart)}");
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;

interface MenuItem {
    String name();
    int price();
}

class Dish implements MenuItem {                             // a leaf: no children
    private final String name; private final int price;
    Dish(String name, int price) { this.name = name; this.price = price; }
    public String name() { return name; }
    public int price() { return price; }
}

class Combo implements MenuItem {                            // a composite: holds other items
    private final List<MenuItem> items = new ArrayList<>();
    private final String name; private final int discount;
    Combo(String name, int discount) { this.name = name; this.discount = discount; }

    Combo add(MenuItem item) { items.add(item); return this; }
    public String name() { return name; }
    public int price() { return items.stream().mapToInt(MenuItem::price).sum() - discount; }
}

public class Main {
    // The cart doesn't care whether an item is a dish or a combo: it just asks for price()
    static int cartTotal(List<MenuItem> cart) { return cart.stream().mapToInt(MenuItem::price).sum(); }

    public static void main(String[] args) {
        Dish naan = new Dish("Butter Naan", 40);
        Combo thali = new Combo("Thali", 20)
            .add(new Dish("Dal Makhani", 180)).add(new Dish("Jeera Rice", 120)).add(naan).add(naan);
        Combo familyPack = new Combo("Family Pack", 50)
            .add(thali).add(thali).add(new Dish("Gulab Jamun", 90));

        System.out.println(thali.name() + ": " + thali.price());
        System.out.println(familyPack.name() + ": " + familyPack.price());

        List<MenuItem> cart = List.of(familyPack, new Dish("Masala Chai", 30));
        System.out.println("Cart total: " + cartTotal(cart));
    }
}
```

```python
class Dish:                                    # a leaf: no children
    def __init__(self, name, price):
        self.name, self._price = name, price
    @property
    def price(self):
        return self._price


class Combo:                                   # a composite: holds other items
    def __init__(self, name, discount=0):
        self.name, self.discount, self._items = name, discount, []
    def add(self, item):
        self._items.append(item)
        return self
    @property
    def price(self):
        return sum(i.price for i in self._items) - self.discount


def cart_total(cart):                          # doesn't care whether an item is a dish or a combo
    return sum(i.price for i in cart)


if __name__ == "__main__":
    naan = Dish("Butter Naan", 40)
    thali = Combo("Thali", discount=20).add(Dish("Dal Makhani", 180)).add(Dish("Jeera Rice", 120)).add(naan).add(naan)
    family_pack = Combo("Family Pack", discount=50).add(thali).add(thali).add(Dish("Gulab Jamun", 90))

    print(f"{thali.name}: {thali.price}")
    print(f"{family_pack.name}: {family_pack.price}")
    print(f"Cart total: {cart_total([family_pack, Dish('Masala Chai', 30)])}")
```

```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>
using namespace std;

class MenuItem {
public:
    virtual ~MenuItem() = default;
    virtual string name() const = 0;
    virtual int price() const = 0;
};

class Dish : public MenuItem {                               // a leaf: no children
public:
    Dish(string name, int price) : name_(move(name)), price_(price) {}
    string name() const override { return name_; }
    int price() const override { return price_; }
private:
    string name_; int price_;
};

class Combo : public MenuItem {                              // a composite: holds other items
public:
    Combo(string name, int discount = 0) : name_(move(name)), discount_(discount) {}
    Combo& add(shared_ptr<MenuItem> item) { items_.push_back(move(item)); return *this; }
    string name() const override { return name_; }
    int price() const override {
        int sum = 0;
        for (const auto& i : items_) sum += i->price();      // works for dishes AND nested combos
        return sum - discount_;
    }
private:
    vector<shared_ptr<MenuItem>> items_;
    string name_; int discount_;
};

// The cart doesn't care whether an item is a dish or a combo: it just asks for price()
int cartTotal(const vector<shared_ptr<MenuItem>>& cart) {
    int sum = 0;
    for (const auto& i : cart) sum += i->price();
    return sum;
}

int main() {
    auto naan = make_shared<Dish>("Butter Naan", 40);
    auto thali = make_shared<Combo>("Thali", 20);
    thali->add(make_shared<Dish>("Dal Makhani", 180)).add(make_shared<Dish>("Jeera Rice", 120)).add(naan).add(naan);
    auto familyPack = make_shared<Combo>("Family Pack", 50);
    familyPack->add(thali).add(thali).add(make_shared<Dish>("Gulab Jamun", 90));

    cout << thali->name() << ": " << thali->price() << "\n";
    cout << familyPack->name() << ": " << familyPack->price() << "\n";

    vector<shared_ptr<MenuItem>> cart = {familyPack, make_shared<Dish>("Masala Chai", 30)};
    cout << "Cart total: " << cartTotal(cart) << "\n";
}
```

**Output**

```text
Thali: 360
Family Pack: 760
Cart total: 790
```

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
