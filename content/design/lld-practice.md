## How to approach a low-level design (LLD) question
**In plain words:** In an LLD round you're asked to design the **classes** of a small system: their names, fields, methods and relationships, plus some working code. The interviewer is checking whether you can turn fuzzy requirements into **clean, extensible object-oriented code**, not whether you remember a "correct" answer.

> **Real life:** An architect designing one house (rooms, doors, wiring) rather than a whole city. High-level design is the city map; low-level design is the floor plan of one building.

**A repeatable 5-step method (about 45 minutes):**

| Step | Time | What you do |
|---|---|---|
| 1. Clarify requirements | 5 min | Ask what must be supported, list it as bullets, agree on what's **out of scope** |
| 2. Find the nouns (entities) | 5 min | Nouns in the requirements become classes: `ParkingLot`, `Spot`, `Ticket` |
| 3. Find the verbs (behaviour) | 5 min | Verbs become methods: `park()`, `unpark()`, `calculateFee()` |
| 4. Draw relationships | 5 min | Has-a (composition), is-a (inheritance), which class owns which |
| 5. Code the core flow | 20 min | Write the main classes and the happy path; mention edge cases and concurrency |

**What interviewers look for:**
- **SOLID principles:** small classes with one job; new behaviour by adding classes, not editing old ones.
- **Design patterns where they fit naturally:** Strategy (pricing rules), Factory (creating vehicles/spots), Observer (notifications), State (elevator, order status), Singleton (sparingly).
- **Enums** for fixed sets (`VehicleType`, `SeatStatus`).
- **Thread safety** for shared resources (two cars taking the same spot, two people booking the same seat).

> **Watch out:** don't start coding immediately, and don't design 25 classes. Agree on the scope, then build a small, clean core you can extend.

> Remember: clarify → nouns become classes → verbs become methods → relationships → code the main flow.

## Parking lot
**Requirements (agreed with the interviewer):**
- Several floors; each has spots of sizes **Small** (bikes), **Medium** (cars), **Large** (trucks).
- A vehicle gets the **first free spot that fits**; the driver receives a **ticket**.
- On exit, the fee is calculated by **hours parked** and vehicle type; the spot is freed.
- Pricing rules may change (weekend rates), so make pricing pluggable.

> **Real life:** A mall parking garage: the barrier gives you a ticket, a display shows free spots per floor, and you pay at the exit based on how long you stayed.

**Classes:**

```text
ParkingLot ──has──► Floor[] ──has──► ParkingSpot[] (size, isFree, vehicle)
     │
     ├── park(vehicle) → Ticket
     └── unpark(ticket) → fee            uses ──► IPricingStrategy (HourlyPricing, WeekendPricing…)

Vehicle (plate, type)      Ticket (id, vehicle, spot, entryTime)
```

```csharp
public enum VehicleType { Bike, Car, Truck }
public enum SpotSize { Small, Medium, Large }

public record Vehicle(string Plate, VehicleType Type);

public class ParkingSpot(int id, SpotSize size)
{
    public int Id { get; } = id;
    public SpotSize Size { get; } = size;
    public Vehicle? Vehicle { get; private set; }
    public bool IsFree => Vehicle is null;

    public bool Fits(Vehicle v) => IsFree && (int)Size >= (int)v.Type;   // a car fits Medium or Large
    public void Park(Vehicle v) => Vehicle = v;
    public void Free() => Vehicle = null;
}

public record Ticket(Guid Id, Vehicle Vehicle, ParkingSpot Spot, DateTime EntryTime);

public interface IPricingStrategy { decimal Calculate(Ticket ticket, DateTime exitTime); }

public class HourlyPricing : IPricingStrategy
{
    private static readonly Dictionary<VehicleType, decimal> Rate = new()
        { [VehicleType.Bike] = 10, [VehicleType.Car] = 40, [VehicleType.Truck] = 100 };

    public decimal Calculate(Ticket t, DateTime exit)
    {
        var hours = (decimal)Math.Ceiling((exit - t.EntryTime).TotalHours);   // part of an hour counts as a full hour
        return Math.Max(1, hours) * Rate[t.Vehicle.Type];
    }
}

public class ParkingLot(List<List<ParkingSpot>> floors, IPricingStrategy pricing)
{
    private readonly object _lock = new();
    private readonly Dictionary<Guid, Ticket> _active = new();

    public Ticket? Park(Vehicle v)
    {
        lock (_lock)                                       // two cars must not get the same spot
        {
            var spot = floors.SelectMany(f => f).FirstOrDefault(s => s.Fits(v));
            if (spot is null) return null;                 // lot full for this vehicle size
            spot.Park(v);
            var ticket = new Ticket(Guid.NewGuid(), v, spot, DateTime.UtcNow);
            _active[ticket.Id] = ticket;
            return ticket;
        }
    }

    public decimal Unpark(Guid ticketId)
    {
        lock (_lock)
        {
            if (!_active.Remove(ticketId, out var t)) throw new InvalidOperationException("Unknown ticket");
            t.Spot.Free();
            return pricing.Calculate(t, DateTime.UtcNow);
        }
    }
}
```

**Extensions to mention:** a display board per floor (Observer on spot changes); EV-charging spots (a new spot type); multiple entry gates (the lock, or a per-size free-spot queue, prevents double allocation); a faster lookup with a min-heap or queue of free spots per size instead of scanning.

### Run it: the complete program

`Main` plays the entry and exit gates. Times are passed in as minutes so the output is always the same; real code would use `DateTime.UtcNow`.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public enum VehicleType { Bike, Car, Truck }
public enum SpotSize { Small, Medium, Large }

public record Vehicle(string Plate, VehicleType Type);

public class ParkingSpot(int id, SpotSize size)
{
    public int Id { get; } = id;
    public SpotSize Size { get; } = size;
    public Vehicle? Vehicle { get; private set; }
    public bool IsFree => Vehicle is null;

    public bool Fits(Vehicle v) => IsFree && (int)Size >= (int)v.Type;   // a car fits Medium or Large
    public void Park(Vehicle v) => Vehicle = v;
    public void Free() => Vehicle = null;
}

public record Ticket(string Id, Vehicle Vehicle, ParkingSpot Spot, int EntryMinute);

public interface IPricingStrategy { decimal Calculate(Ticket ticket, int exitMinute); }

public class HourlyPricing : IPricingStrategy
{
    private static readonly Dictionary<VehicleType, decimal> Rate = new()
        { [VehicleType.Bike] = 10, [VehicleType.Car] = 40, [VehicleType.Truck] = 100 };

    public decimal Calculate(Ticket t, int exitMinute)
    {
        int hours = (int)Math.Ceiling((exitMinute - t.EntryMinute) / 60.0);  // part of an hour counts as a full hour
        return Math.Max(1, hours) * Rate[t.Vehicle.Type];
    }
}

public class ParkingLot(List<List<ParkingSpot>> floors, IPricingStrategy pricing)
{
    private readonly object _lock = new();
    private readonly Dictionary<string, Ticket> _active = new();
    private int _nextTicket = 1;

    public Ticket? Park(Vehicle v, int minute)
    {
        lock (_lock)                                       // two cars must not get the same spot
        {
            var spot = floors.SelectMany(f => f).FirstOrDefault(s => s.Fits(v));
            if (spot is null) return null;                 // lot full for this vehicle size
            spot.Park(v);
            var ticket = new Ticket($"T{_nextTicket++}", v, spot, minute);
            _active[ticket.Id] = ticket;
            return ticket;
        }
    }

    public decimal Unpark(string ticketId, int minute)
    {
        lock (_lock)
        {
            if (!_active.Remove(ticketId, out var t)) throw new InvalidOperationException("Unknown ticket");
            t.Spot.Free();
            return pricing.Calculate(t, minute);
        }
    }
}

public static class Program
{
    public static void Main()
    {
        var floors = new List<List<ParkingSpot>>
        {
            new() { new ParkingSpot(1, SpotSize.Small), new ParkingSpot(2, SpotSize.Medium) },   // ground floor
            new() { new ParkingSpot(3, SpotSize.Large) },                                        // first floor
        };
        var lot = new ParkingLot(floors, new HourlyPricing());

        void Enter(Vehicle v, int minute)
        {
            var t = lot.Park(v, minute);
            Console.WriteLine(t is null ? $"{v.Plate} -> lot full" : $"{v.Plate} -> spot {t.Spot.Id} (ticket {t.Id})");
        }

        Enter(new Vehicle("BIKE-1", VehicleType.Bike), 0);
        Enter(new Vehicle("CAR-1", VehicleType.Car), 0);
        Enter(new Vehicle("TRUCK-1", VehicleType.Truck), 10);
        Enter(new Vehicle("CAR-2", VehicleType.Car), 20);           // no Medium/Large spot left

        decimal fee = lot.Unpark("T2", 150);                          // CAR-1 leaves after 2h30m
        Console.WriteLine($"CAR-1 leaves after 150 minutes, pays {fee}");
        Enter(new Vehicle("CAR-2", VehicleType.Car), 155);            // tries again
    }
}
```

```java
import java.util.*;

enum VehicleType { BIKE, CAR, TRUCK }
enum SpotSize { SMALL, MEDIUM, LARGE }

class Vehicle {
    final String plate; final VehicleType type;
    Vehicle(String plate, VehicleType type) { this.plate = plate; this.type = type; }
}

class ParkingSpot {
    final int id; final SpotSize size; private Vehicle vehicle;
    ParkingSpot(int id, SpotSize size) { this.id = id; this.size = size; }
    boolean isFree() { return vehicle == null; }
    boolean fits(Vehicle v) { return isFree() && size.ordinal() >= v.type.ordinal(); }   // a car fits Medium or Large
    void park(Vehicle v) { vehicle = v; }
    void free() { vehicle = null; }
}

class Ticket {
    final String id; final Vehicle vehicle; final ParkingSpot spot; final int entryMinute;
    Ticket(String id, Vehicle vehicle, ParkingSpot spot, int entryMinute) { this.id = id; this.vehicle = vehicle; this.spot = spot; this.entryMinute = entryMinute; }
}

interface PricingStrategy { int calculate(Ticket ticket, int exitMinute); }

class HourlyPricing implements PricingStrategy {
    private static final Map<VehicleType, Integer> RATE = Map.of(VehicleType.BIKE, 10, VehicleType.CAR, 40, VehicleType.TRUCK, 100);
    public int calculate(Ticket t, int exitMinute) {
        int hours = (int) Math.ceil((exitMinute - t.entryMinute) / 60.0);   // part of an hour counts as a full hour
        return Math.max(1, hours) * RATE.get(t.vehicle.type);
    }
}

class ParkingLot {
    private final List<List<ParkingSpot>> floors;
    private final PricingStrategy pricing;
    private final Map<String, Ticket> active = new HashMap<>();
    private int nextTicket = 1;

    ParkingLot(List<List<ParkingSpot>> floors, PricingStrategy pricing) { this.floors = floors; this.pricing = pricing; }

    synchronized Ticket park(Vehicle v, int minute) {          // synchronized: two cars must not get the same spot
        for (List<ParkingSpot> floor : floors)
            for (ParkingSpot s : floor)
                if (s.fits(v)) {
                    s.park(v);
                    Ticket t = new Ticket("T" + nextTicket++, v, s, minute);
                    active.put(t.id, t);
                    return t;
                }
        return null;                                            // lot full for this vehicle size
    }

    synchronized int unpark(String ticketId, int minute) {
        Ticket t = active.remove(ticketId);
        if (t == null) throw new IllegalStateException("Unknown ticket");
        t.spot.free();
        return pricing.calculate(t, minute);
    }
}

public class Main {
    static ParkingLot lot;

    static void enter(Vehicle v, int minute) {
        Ticket t = lot.park(v, minute);
        System.out.println(t == null ? v.plate + " -> lot full" : v.plate + " -> spot " + t.spot.id + " (ticket " + t.id + ")");
    }

    public static void main(String[] args) {
        List<List<ParkingSpot>> floors = List.of(
            List.of(new ParkingSpot(1, SpotSize.SMALL), new ParkingSpot(2, SpotSize.MEDIUM)),   // ground floor
            List.of(new ParkingSpot(3, SpotSize.LARGE)));                                       // first floor
        lot = new ParkingLot(floors, new HourlyPricing());

        enter(new Vehicle("BIKE-1", VehicleType.BIKE), 0);
        enter(new Vehicle("CAR-1", VehicleType.CAR), 0);
        enter(new Vehicle("TRUCK-1", VehicleType.TRUCK), 10);
        enter(new Vehicle("CAR-2", VehicleType.CAR), 20);            // no Medium/Large spot left

        int fee = lot.unpark("T2", 150);                               // CAR-1 leaves after 2h30m
        System.out.println("CAR-1 leaves after 150 minutes, pays " + fee);
        enter(new Vehicle("CAR-2", VehicleType.CAR), 155);             // tries again
    }
}
```

```python
import math
import threading
from enum import IntEnum

class VehicleType(IntEnum):
    BIKE = 0; CAR = 1; TRUCK = 2

class SpotSize(IntEnum):
    SMALL = 0; MEDIUM = 1; LARGE = 2

class Vehicle:
    def __init__(self, plate, vtype):
        self.plate, self.type = plate, vtype

class ParkingSpot:
    def __init__(self, sid, size):
        self.id, self.size, self.vehicle = sid, size, None
    def fits(self, v):
        return self.vehicle is None and self.size >= v.type    # a car fits Medium or Large

class Ticket:
    def __init__(self, tid, vehicle, spot, entry_minute):
        self.id, self.vehicle, self.spot, self.entry_minute = tid, vehicle, spot, entry_minute

class HourlyPricing:
    RATE = {VehicleType.BIKE: 10, VehicleType.CAR: 40, VehicleType.TRUCK: 100}
    def calculate(self, t, exit_minute):
        hours = math.ceil((exit_minute - t.entry_minute) / 60)  # part of an hour counts as a full hour
        return max(1, hours) * self.RATE[t.vehicle.type]

class ParkingLot:
    def __init__(self, floors, pricing):
        self.floors, self.pricing = floors, pricing
        self._lock, self._active, self._next = threading.Lock(), {}, 1

    def park(self, v, minute):
        with self._lock:                                       # two cars must not get the same spot
            for floor in self.floors:
                for spot in floor:
                    if spot.fits(v):
                        spot.vehicle = v
                        t = Ticket(f"T{self._next}", v, spot, minute)
                        self._next += 1
                        self._active[t.id] = t
                        return t
            return None                                        # lot full for this vehicle size

    def unpark(self, ticket_id, minute):
        with self._lock:
            t = self._active.pop(ticket_id)
            t.spot.vehicle = None
            return self.pricing.calculate(t, minute)


if __name__ == "__main__":
    floors = [[ParkingSpot(1, SpotSize.SMALL), ParkingSpot(2, SpotSize.MEDIUM)],   # ground floor
              [ParkingSpot(3, SpotSize.LARGE)]]                                    # first floor
    lot = ParkingLot(floors, HourlyPricing())

    def enter(v, minute):
        t = lot.park(v, minute)
        print(f"{v.plate} -> lot full" if t is None else f"{v.plate} -> spot {t.spot.id} (ticket {t.id})")

    enter(Vehicle("BIKE-1", VehicleType.BIKE), 0)
    enter(Vehicle("CAR-1", VehicleType.CAR), 0)
    enter(Vehicle("TRUCK-1", VehicleType.TRUCK), 10)
    enter(Vehicle("CAR-2", VehicleType.CAR), 20)             # no Medium/Large spot left

    fee = lot.unpark("T2", 150)                                # CAR-1 leaves after 2h30m
    print(f"CAR-1 leaves after 150 minutes, pays {fee}")
    enter(Vehicle("CAR-2", VehicleType.CAR), 155)            # tries again
```

```cpp
#include <algorithm>
#include <cmath>
#include <iostream>
#include <map>
#include <memory>
#include <mutex>
#include <string>
#include <vector>
using namespace std;

enum class VehicleType { Bike, Car, Truck };
enum class SpotSize { Small, Medium, Large };

struct Vehicle { string plate; VehicleType type; };

struct ParkingSpot {
    int id; SpotSize size; const Vehicle* vehicle = nullptr;
    bool fits(const Vehicle& v) const { return !vehicle && (int)size >= (int)v.type; }   // a car fits Medium or Large
};

struct Ticket { string id; Vehicle vehicle; ParkingSpot* spot; int entryMinute; };

class PricingStrategy {
public:
    virtual ~PricingStrategy() = default;
    virtual int calculate(const Ticket& t, int exitMinute) const = 0;
};

class HourlyPricing : public PricingStrategy {
public:
    int calculate(const Ticket& t, int exitMinute) const override {
        static const map<VehicleType, int> rate = {{VehicleType::Bike, 10}, {VehicleType::Car, 40}, {VehicleType::Truck, 100}};
        int hours = (int)ceil((exitMinute - t.entryMinute) / 60.0);   // part of an hour counts as a full hour
        return max(1, hours) * rate.at(t.vehicle.type);
    }
};

class ParkingLot {
public:
    ParkingLot(vector<vector<ParkingSpot>>& floors, const PricingStrategy& pricing) : floors_(floors), pricing_(pricing) {}

    const Ticket* park(const Vehicle& v, int minute) {
        lock_guard<mutex> guard(lock_);                        // two cars must not get the same spot
        for (auto& floor : floors_)
            for (auto& s : floor)
                if (s.fits(v)) {
                    Ticket t{"T" + to_string(next_++), v, &s, minute};
                    auto& stored = active_[t.id] = t;
                    s.vehicle = &stored.vehicle;
                    return &stored;
                }
        return nullptr;                                        // lot full for this vehicle size
    }

    int unpark(const string& ticketId, int minute) {
        lock_guard<mutex> guard(lock_);
        Ticket t = active_.at(ticketId);
        active_.erase(ticketId);
        t.spot->vehicle = nullptr;
        return pricing_.calculate(t, minute);
    }
private:
    vector<vector<ParkingSpot>>& floors_;
    const PricingStrategy& pricing_;
    map<string, Ticket> active_;
    int next_ = 1;
    mutex lock_;
};

int main() {
    vector<vector<ParkingSpot>> floors = {
        {{1, SpotSize::Small}, {2, SpotSize::Medium}},         // ground floor
        {{3, SpotSize::Large}},                                // first floor
    };
    HourlyPricing pricing;
    ParkingLot lot(floors, pricing);

    auto enter = [&](const Vehicle& v, int minute) {
        const Ticket* t = lot.park(v, minute);
        if (!t) cout << v.plate << " -> lot full\n";
        else cout << v.plate << " -> spot " << t->spot->id << " (ticket " << t->id << ")\n";
    };

    enter({"BIKE-1", VehicleType::Bike}, 0);
    enter({"CAR-1", VehicleType::Car}, 0);
    enter({"TRUCK-1", VehicleType::Truck}, 10);
    enter({"CAR-2", VehicleType::Car}, 20);                   // no Medium/Large spot left

    int fee = lot.unpark("T2", 150);                           // CAR-1 leaves after 2h30m
    cout << "CAR-1 leaves after 150 minutes, pays " << fee << "\n";
    enter({"CAR-2", VehicleType::Car}, 155);                  // tries again
}
```

**Output**

```text
BIKE-1 -> spot 1 (ticket T1)
CAR-1 -> spot 2 (ticket T2)
TRUCK-1 -> spot 3 (ticket T3)
CAR-2 -> lot full
CAR-1 leaves after 150 minutes, pays 120
CAR-2 -> spot 2 (ticket T4)
```

> Remember: Spot/Floor/Lot as composition, an enum for sizes, Strategy for pricing, a lock around allocation.

## LRU cache
**Requirements:** a cache with a fixed **capacity**. `Get(key)` returns the value or −1; `Put(key, value)` inserts or updates. When full, evict the **least recently used** key. **Both operations in O(1).**

> **Real life:** A small desk that holds 5 files. Every file you touch goes on top of the pile. When a 6th file arrives, the one at the bottom (untouched for the longest) goes back to the cabinet.

**The idea:** combine two structures:
- A **hash map** `key → node` for O(1) lookup.
- A **doubly linked list** ordered by recency: most recent at the head, least recent at the tail. Moving or removing a node is O(1) because each node knows its neighbours.

```text
map:  { 1 → n1, 2 → n2, 3 → n3 }
list: head ⇄ [3] ⇄ [1] ⇄ [2] ⇄ tail          Get(2) → move [2] to the front
                                              Put(4) when full → remove the node before tail, delete it from the map
```

```csharp
public class LRUCache
{
    private class Node { public int Key, Val; public Node? Prev, Next; }

    private readonly int _capacity;
    private readonly Dictionary<int, Node> _map = new();
    private readonly Node _head = new(), _tail = new();         // sentinels: no null checks needed

    public LRUCache(int capacity)
    {
        _capacity = capacity;
        _head.Next = _tail; _tail.Prev = _head;
    }

    public int Get(int key)
    {
        if (!_map.TryGetValue(key, out var node)) return -1;
        Remove(node); AddFront(node);                           // mark as most recently used
        return node.Val;
    }

    public void Put(int key, int value)
    {
        if (_map.TryGetValue(key, out var node))
        {
            node.Val = value; Remove(node); AddFront(node);
            return;
        }
        if (_map.Count == _capacity)
        {
            var lru = _tail.Prev!;                              // least recently used
            Remove(lru); _map.Remove(lru.Key);
        }
        node = new Node { Key = key, Val = value };
        _map[key] = node; AddFront(node);
    }

    private void Remove(Node n) { n.Prev!.Next = n.Next; n.Next!.Prev = n.Prev; }
    private void AddFront(Node n) { n.Next = _head.Next; n.Prev = _head; _head.Next!.Prev = n; _head.Next = n; }
}
```

```java
// Java's LinkedHashMap can keep access order and evict for you
class LRUCache extends LinkedHashMap<Integer, Integer> {
    private final int capacity;
    LRUCache(int capacity) { super(capacity, 0.75f, true); this.capacity = capacity; }   // true = access order
    public int get(int key) { return super.getOrDefault(key, -1); }
    public void put(int key, int value) { super.put(key, value); }
    @Override protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) { return size() > capacity; }
}
```

```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.cap, self.data = capacity, OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.data:
            return -1
        self.data.move_to_end(key)                 # most recently used at the end
        return self.data[key]

    def put(self, key: int, value: int) -> None:
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.cap:
            self.data.popitem(last=False)          # evict the least recently used
```

**Follow-ups:** make it thread-safe (a lock, or striped locks per key range); add TTL per entry; LFU instead (needs frequency buckets). Interviewers often want the hand-written map + list version, so know it even if your language has a shortcut.

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;

public class LRUCache
{
    private class Node { public int Key, Val; public Node? Prev, Next; }

    private readonly int _capacity;
    private readonly Dictionary<int, Node> _map = new();
    private readonly Node _head = new(), _tail = new();         // sentinels: no null checks needed

    public LRUCache(int capacity)
    {
        _capacity = capacity;
        _head.Next = _tail; _tail.Prev = _head;
    }

    public int Get(int key)
    {
        if (!_map.TryGetValue(key, out var node)) return -1;
        Remove(node); AddFront(node);                           // mark as most recently used
        return node.Val;
    }

    public void Put(int key, int value)
    {
        if (_map.TryGetValue(key, out var node))
        {
            node.Val = value; Remove(node); AddFront(node);
            return;
        }
        if (_map.Count == _capacity)
        {
            var lru = _tail.Prev!;                              // least recently used
            Remove(lru); _map.Remove(lru.Key);
            Console.WriteLine($"  evicted key {lru.Key}");
        }
        node = new Node { Key = key, Val = value };
        _map[key] = node; AddFront(node);
    }

    private void Remove(Node n) { n.Prev!.Next = n.Next; n.Next!.Prev = n.Prev; }
    private void AddFront(Node n) { n.Next = _head.Next; n.Prev = _head; _head.Next!.Prev = n; _head.Next = n; }
}

public static class Program
{
    public static void Main()
    {
        var cache = new LRUCache(2);                            // room for 2 entries
        cache.Put(1, 100);
        cache.Put(2, 200);
        Console.WriteLine($"get(1) = {cache.Get(1)}");          // 1 is now the most recent
        cache.Put(3, 300);                                      // full: evicts 2 (least recent)
        Console.WriteLine($"get(2) = {cache.Get(2)}");
        cache.Put(4, 400);                                      // evicts 1
        Console.WriteLine($"get(1) = {cache.Get(1)}");
        Console.WriteLine($"get(3) = {cache.Get(3)}");
        Console.WriteLine($"get(4) = {cache.Get(4)}");
    }
}
```

```java
import java.util.HashMap;
import java.util.Map;

class LRUCache {
    private static class Node { int key, val; Node prev, next; }

    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(), tail = new Node();     // sentinels: no null checks needed

    LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail; tail.prev = head;
    }

    int get(int key) {
        Node node = map.get(key);
        if (node == null) return -1;
        remove(node); addFront(node);                            // mark as most recently used
        return node.val;
    }

    void put(int key, int value) {
        Node node = map.get(key);
        if (node != null) { node.val = value; remove(node); addFront(node); return; }
        if (map.size() == capacity) {
            Node lru = tail.prev;                                // least recently used
            remove(lru); map.remove(lru.key);
            System.out.println("  evicted key " + lru.key);
        }
        node = new Node(); node.key = key; node.val = value;
        map.put(key, node); addFront(node);
    }

    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
}

public class Main {
    public static void main(String[] args) {
        LRUCache cache = new LRUCache(2);                        // room for 2 entries
        cache.put(1, 100);
        cache.put(2, 200);
        System.out.println("get(1) = " + cache.get(1));         // 1 is now the most recent
        cache.put(3, 300);                                       // full: evicts 2 (least recent)
        System.out.println("get(2) = " + cache.get(2));
        cache.put(4, 400);                                       // evicts 1
        System.out.println("get(1) = " + cache.get(1));
        System.out.println("get(3) = " + cache.get(3));
        System.out.println("get(4) = " + cache.get(4));
    }
}
```

```python
class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val, self.prev, self.next = key, val, None, None


class LRUCache:
    def __init__(self, capacity):
        self.capacity, self.map = capacity, {}
        self.head, self.tail = Node(), Node()        # sentinels: no None checks needed
        self.head.next, self.tail.prev = self.tail, self.head

    def get(self, key):
        node = self.map.get(key)
        if node is None:
            return -1
        self._remove(node); self._add_front(node)    # mark as most recently used
        return node.val

    def put(self, key, value):
        node = self.map.get(key)
        if node:
            node.val = value
            self._remove(node); self._add_front(node)
            return
        if len(self.map) == self.capacity:
            lru = self.tail.prev                     # least recently used
            self._remove(lru); del self.map[lru.key]
            print(f"  evicted key {lru.key}")
        node = Node(key, value)
        self.map[key] = node
        self._add_front(node)

    def _remove(self, n):
        n.prev.next, n.next.prev = n.next, n.prev

    def _add_front(self, n):
        n.next, n.prev = self.head.next, self.head
        self.head.next.prev = n
        self.head.next = n


if __name__ == "__main__":
    cache = LRUCache(2)                              # room for 2 entries
    cache.put(1, 100)
    cache.put(2, 200)
    print(f"get(1) = {cache.get(1)}")               # 1 is now the most recent
    cache.put(3, 300)                                # full: evicts 2 (least recent)
    print(f"get(2) = {cache.get(2)}")
    cache.put(4, 400)                                # evicts 1
    print(f"get(1) = {cache.get(1)}")
    print(f"get(3) = {cache.get(3)}")
    print(f"get(4) = {cache.get(4)}")
```

```cpp
#include <iostream>
#include <list>
#include <unordered_map>
using namespace std;

// C++ has a ready-made doubly linked list (std::list) whose iterators stay valid,
// so the map stores an iterator to each node instead of a raw pointer.
class LRUCache {
public:
    explicit LRUCache(int capacity) : capacity_(capacity) {}

    int get(int key) {
        auto it = map_.find(key);
        if (it == map_.end()) return -1;
        order_.splice(order_.begin(), order_, it->second);      // move to front = most recently used
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = map_.find(key);
        if (it != map_.end()) {
            it->second->second = value;
            order_.splice(order_.begin(), order_, it->second);
            return;
        }
        if ((int)map_.size() == capacity_) {
            int lruKey = order_.back().first;                   // least recently used is at the back
            order_.pop_back();
            map_.erase(lruKey);
            cout << "  evicted key " << lruKey << "\n";
        }
        order_.emplace_front(key, value);
        map_[key] = order_.begin();
    }
private:
    int capacity_;
    list<pair<int, int>> order_;                                 // front = newest, back = oldest
    unordered_map<int, list<pair<int, int>>::iterator> map_;
};

int main() {
    LRUCache cache(2);                                           // room for 2 entries
    cache.put(1, 100);
    cache.put(2, 200);
    cout << "get(1) = " << cache.get(1) << "\n";                 // 1 is now the most recent
    cache.put(3, 300);                                           // full: evicts 2 (least recent)
    cout << "get(2) = " << cache.get(2) << "\n";
    cache.put(4, 400);                                           // evicts 1
    cout << "get(1) = " << cache.get(1) << "\n";
    cout << "get(3) = " << cache.get(3) << "\n";
    cout << "get(4) = " << cache.get(4) << "\n";
}
```

**Output**

```text
get(1) = 100
  evicted key 2
get(2) = -1
  evicted key 1
get(1) = -1
get(3) = 300
get(4) = 400
```

> Remember: hash map for O(1) lookup + doubly linked list for O(1) recency order; evict from the tail.

> **In real projects:** `IMemoryCache` with a size limit, Redis `allkeys-lru`, database buffer pools, CPU caches. Also LeetCode 146 in the DSA track.

## Elevator system
**Requirements:** one building with N floors and M elevators. People press **Up/Down** on a floor (hall call) or a floor number inside the car (car call). The system assigns calls to elevators and moves them efficiently. Each elevator has a **state**: idle, moving up, moving down, doors open.

> **Real life:** Office lifts: you press "Up" on floor 4, a display tells you lift B is coming, and lift B stops at floor 4 on its way up rather than making a separate trip.

**Classes:**
- `Elevator`: id, current floor, direction, a set of target floors.
- `ElevatorController`: receives requests and **dispatches** each to the best elevator (a **Strategy**, so the algorithm can change).
- `Request`: floor + direction.

**Scheduling idea (the "SCAN"/lift algorithm):** an elevator keeps moving in one direction, serving every target floor in that direction, then reverses. This prevents starvation and is how real lifts behave.

**Choosing an elevator for a hall call (a simple scoring strategy):**
1. An elevator **already moving toward** the floor in the **same direction**: best (it stops on the way).
2. Otherwise an **idle** elevator: score by distance.
3. Otherwise the one that will finish soonest.

```csharp
public enum Direction { Up, Down, Idle }

public class Elevator(int id)
{
    public int Id { get; } = id;
    public int Floor { get; private set; }
    public Direction Direction { get; private set; } = Direction.Idle;
    private readonly SortedSet<int> _targets = new();

    public void AddTarget(int floor) { _targets.Add(floor); if (Direction == Direction.Idle) Direction = floor > Floor ? Direction.Up : Direction.Down; }

    public void Step()                                   // called once per "tick" (one floor of travel)
    {
        if (_targets.Count == 0) { Direction = Direction.Idle; return; }
        if (_targets.Remove(Floor)) return;               // stop here: doors open this tick
        bool anyAbove = _targets.Max > Floor, anyBelow = _targets.Min < Floor;
        if (Direction == Direction.Up && !anyAbove) Direction = Direction.Down;      // reverse at the end (SCAN)
        if (Direction == Direction.Down && !anyBelow) Direction = Direction.Up;
        Floor += Direction == Direction.Up ? 1 : -1;
    }

    public int Cost(int floor, Direction want)
    {
        if (Direction == Direction.Idle) return Math.Abs(Floor - floor);
        bool onTheWay = (Direction == Direction.Up && want == Direction.Up && floor >= Floor)
                     || (Direction == Direction.Down && want == Direction.Down && floor <= Floor);
        return onTheWay ? Math.Abs(Floor - floor) : 1000 + Math.Abs(Floor - floor);   // big penalty if not on the way
    }
}

public class ElevatorController(List<Elevator> elevators)
{
    public Elevator RequestPickup(int floor, Direction dir)
    {
        var best = elevators.MinBy(e => e.Cost(floor, dir))!;   // dispatch strategy
        best.AddTarget(floor);
        return best;
    }
    public void Tick() { foreach (var e in elevators) e.Step(); }
}
```

**Extensions to mention:** the **State** pattern for door/maintenance/overload states; weight limits; priority for fire mode (all elevators to the ground floor); different dispatch strategies for morning rush (send idle lifts to the lobby).

### Run it: the complete program

`Main` plays the people pressing buttons and the clock: every `Tick()` moves each elevator one floor.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public enum Direction { Up, Down, Idle }

public class Elevator(int id)
{
    public int Id { get; } = id;
    public int Floor { get; private set; }
    public Direction Direction { get; private set; } = Direction.Idle;
    private readonly SortedSet<int> _targets = new();

    public void AddTarget(int floor) { _targets.Add(floor); if (Direction == Direction.Idle) Direction = floor > Floor ? Direction.Up : Direction.Down; }

    public bool Step()                                    // one tick = one floor of travel; true if the doors open
    {
        if (_targets.Count == 0) { Direction = Direction.Idle; return false; }
        if (_targets.Remove(Floor)) return true;          // stop here: doors open this tick
        bool anyAbove = _targets.Max > Floor, anyBelow = _targets.Min < Floor;
        if (Direction == Direction.Up && !anyAbove) Direction = Direction.Down;      // reverse at the end (SCAN)
        if (Direction == Direction.Down && !anyBelow) Direction = Direction.Up;
        Floor += Direction == Direction.Up ? 1 : -1;
        return false;
    }

    public int Cost(int floor, Direction want)
    {
        if (Direction == Direction.Idle) return Math.Abs(Floor - floor);
        bool onTheWay = (Direction == Direction.Up && want == Direction.Up && floor >= Floor)
                     || (Direction == Direction.Down && want == Direction.Down && floor <= Floor);
        return onTheWay ? Math.Abs(Floor - floor) : 1000 + Math.Abs(Floor - floor);   // big penalty if not on the way
    }
}

public class ElevatorController(List<Elevator> elevators)
{
    public Elevator RequestPickup(int floor, Direction dir)
    {
        var best = elevators.MinBy(e => e.Cost(floor, dir))!;   // dispatch strategy
        best.AddTarget(floor);
        Console.WriteLine($"Pickup at {floor} ({dir}) -> elevator {best.Id}");
        return best;
    }

    public string Tick() => string.Join(" | ", elevators.Select(e =>
    {
        bool doors = e.Step();
        return $"E{e.Id} floor {e.Floor} {e.Direction}{(doors ? " (doors open)" : "")}";
    }));
}

public static class Program
{
    public static void Main()
    {
        var controller = new ElevatorController(new List<Elevator> { new(1), new(2) });

        controller.RequestPickup(5, Direction.Up);
        controller.RequestPickup(2, Direction.Up);              // on the way for elevator 1
        for (int t = 1; t <= 3; t++) Console.WriteLine($"Tick {t}: {controller.Tick()}");

        controller.RequestPickup(1, Direction.Down);            // elevator 1 is going up, so elevator 2 takes it
        for (int t = 4; t <= 7; t++) Console.WriteLine($"Tick {t}: {controller.Tick()}");
    }
}
```

```java
import java.util.*;

enum Direction { Up, Down, Idle }

class Elevator {
    final int id;
    int floor = 0;
    Direction direction = Direction.Idle;
    private final TreeSet<Integer> targets = new TreeSet<>();

    Elevator(int id) { this.id = id; }

    void addTarget(int f) { targets.add(f); if (direction == Direction.Idle) direction = f > floor ? Direction.Up : Direction.Down; }

    boolean step() {                                     // one tick = one floor of travel; true if the doors open
        if (targets.isEmpty()) { direction = Direction.Idle; return false; }
        if (targets.remove(floor)) return true;           // stop here: doors open this tick
        boolean anyAbove = targets.last() > floor, anyBelow = targets.first() < floor;
        if (direction == Direction.Up && !anyAbove) direction = Direction.Down;      // reverse at the end (SCAN)
        if (direction == Direction.Down && !anyBelow) direction = Direction.Up;
        floor += direction == Direction.Up ? 1 : -1;
        return false;
    }

    int cost(int f, Direction want) {
        if (direction == Direction.Idle) return Math.abs(floor - f);
        boolean onTheWay = (direction == Direction.Up && want == Direction.Up && f >= floor)
                        || (direction == Direction.Down && want == Direction.Down && f <= floor);
        return onTheWay ? Math.abs(floor - f) : 1000 + Math.abs(floor - f);   // big penalty if not on the way
    }
}

class ElevatorController {
    private final List<Elevator> elevators;
    ElevatorController(List<Elevator> elevators) { this.elevators = elevators; }

    Elevator requestPickup(int floor, Direction dir) {
        Elevator best = elevators.get(0);
        for (Elevator e : elevators) if (e.cost(floor, dir) < best.cost(floor, dir)) best = e;   // dispatch strategy
        best.addTarget(floor);
        System.out.println("Pickup at " + floor + " (" + dir + ") -> elevator " + best.id);
        return best;
    }

    String tick() {
        List<String> parts = new ArrayList<>();
        for (Elevator e : elevators) {
            boolean doors = e.step();
            parts.add("E" + e.id + " floor " + e.floor + " " + e.direction + (doors ? " (doors open)" : ""));
        }
        return String.join(" | ", parts);
    }
}

public class Main {
    public static void main(String[] args) {
        ElevatorController controller = new ElevatorController(List.of(new Elevator(1), new Elevator(2)));

        controller.requestPickup(5, Direction.Up);
        controller.requestPickup(2, Direction.Up);               // on the way for elevator 1
        for (int t = 1; t <= 3; t++) System.out.println("Tick " + t + ": " + controller.tick());

        controller.requestPickup(1, Direction.Down);             // elevator 1 is going up, so elevator 2 takes it
        for (int t = 4; t <= 7; t++) System.out.println("Tick " + t + ": " + controller.tick());
    }
}
```

```python
class Elevator:
    def __init__(self, eid):
        self.id, self.floor, self.direction, self.targets = eid, 0, "Idle", set()

    def add_target(self, floor):
        self.targets.add(floor)
        if self.direction == "Idle":
            self.direction = "Up" if floor > self.floor else "Down"

    def step(self):                                  # one tick = one floor of travel; True if the doors open
        if not self.targets:
            self.direction = "Idle"
            return False
        if self.floor in self.targets:               # stop here: doors open this tick
            self.targets.remove(self.floor)
            return True
        any_above, any_below = max(self.targets) > self.floor, min(self.targets) < self.floor
        if self.direction == "Up" and not any_above: self.direction = "Down"     # reverse at the end (SCAN)
        if self.direction == "Down" and not any_below: self.direction = "Up"
        self.floor += 1 if self.direction == "Up" else -1
        return False

    def cost(self, floor, want):
        if self.direction == "Idle":
            return abs(self.floor - floor)
        on_the_way = (self.direction == "Up" and want == "Up" and floor >= self.floor) or \
                     (self.direction == "Down" and want == "Down" and floor <= self.floor)
        return abs(self.floor - floor) if on_the_way else 1000 + abs(self.floor - floor)


class ElevatorController:
    def __init__(self, elevators):
        self.elevators = elevators

    def request_pickup(self, floor, direction):
        best = min(self.elevators, key=lambda e: e.cost(floor, direction))   # dispatch strategy
        best.add_target(floor)
        print(f"Pickup at {floor} ({direction}) -> elevator {best.id}")
        return best

    def tick(self):
        parts = []
        for e in self.elevators:
            doors = e.step()
            parts.append(f"E{e.id} floor {e.floor} {e.direction}{' (doors open)' if doors else ''}")
        return " | ".join(parts)


if __name__ == "__main__":
    controller = ElevatorController([Elevator(1), Elevator(2)])

    controller.request_pickup(5, "Up")
    controller.request_pickup(2, "Up")              # on the way for elevator 1
    for t in range(1, 4):
        print(f"Tick {t}: {controller.tick()}")

    controller.request_pickup(1, "Down")            # elevator 1 is going up, so elevator 2 takes it
    for t in range(4, 8):
        print(f"Tick {t}: {controller.tick()}")
```

```cpp
#include <cstdlib>
#include <iostream>
#include <set>
#include <string>
#include <vector>
using namespace std;

enum class Direction { Up, Down, Idle };
string name(Direction d) { return d == Direction::Up ? "Up" : d == Direction::Down ? "Down" : "Idle"; }

class Elevator {
public:
    explicit Elevator(int id) : id(id) {}
    int id, floor = 0;
    Direction direction = Direction::Idle;

    void addTarget(int f) { targets_.insert(f); if (direction == Direction::Idle) direction = f > floor ? Direction::Up : Direction::Down; }

    bool step() {                                        // one tick = one floor of travel; true if the doors open
        if (targets_.empty()) { direction = Direction::Idle; return false; }
        if (targets_.erase(floor)) return true;           // stop here: doors open this tick
        bool anyAbove = *targets_.rbegin() > floor, anyBelow = *targets_.begin() < floor;
        if (direction == Direction::Up && !anyAbove) direction = Direction::Down;    // reverse at the end (SCAN)
        if (direction == Direction::Down && !anyBelow) direction = Direction::Up;
        floor += direction == Direction::Up ? 1 : -1;
        return false;
    }

    int cost(int f, Direction want) const {
        if (direction == Direction::Idle) return abs(floor - f);
        bool onTheWay = (direction == Direction::Up && want == Direction::Up && f >= floor)
                     || (direction == Direction::Down && want == Direction::Down && f <= floor);
        return onTheWay ? abs(floor - f) : 1000 + abs(floor - f);   // big penalty if not on the way
    }
private:
    set<int> targets_;                                   // sorted, like SortedSet / TreeSet
};

class ElevatorController {
public:
    explicit ElevatorController(vector<Elevator> elevators) : elevators_(move(elevators)) {}

    void requestPickup(int floor, Direction dir) {
        Elevator* best = &elevators_[0];
        for (auto& e : elevators_) if (e.cost(floor, dir) < best->cost(floor, dir)) best = &e;   // dispatch strategy
        best->addTarget(floor);
        cout << "Pickup at " << floor << " (" << name(dir) << ") -> elevator " << best->id << "\n";
    }

    string tick() {
        string out;
        for (size_t i = 0; i < elevators_.size(); i++) {
            Elevator& e = elevators_[i];
            bool doors = e.step();
            out += (i ? " | " : "") + string("E") + to_string(e.id) + " floor " + to_string(e.floor) + " " + name(e.direction) + (doors ? " (doors open)" : "");
        }
        return out;
    }
private:
    vector<Elevator> elevators_;
};

int main() {
    ElevatorController controller({Elevator(1), Elevator(2)});

    controller.requestPickup(5, Direction::Up);
    controller.requestPickup(2, Direction::Up);                  // on the way for elevator 1
    for (int t = 1; t <= 3; t++) cout << "Tick " << t << ": " << controller.tick() << "\n";

    controller.requestPickup(1, Direction::Down);                // elevator 1 is going up, so elevator 2 takes it
    for (int t = 4; t <= 7; t++) cout << "Tick " << t << ": " << controller.tick() << "\n";
}
```

**Output**

```text
Pickup at 5 (Up) -> elevator 1
Pickup at 2 (Up) -> elevator 1
Tick 1: E1 floor 1 Up | E2 floor 0 Idle
Tick 2: E1 floor 2 Up | E2 floor 0 Idle
Tick 3: E1 floor 2 Up (doors open) | E2 floor 0 Idle
Pickup at 1 (Down) -> elevator 2
Tick 4: E1 floor 3 Up | E2 floor 1 Up
Tick 5: E1 floor 4 Up | E2 floor 1 Up (doors open)
Tick 6: E1 floor 5 Up | E2 floor 1 Idle
Tick 7: E1 floor 5 Up (doors open) | E2 floor 1 Idle
```

> Remember: elevator state + target set; SCAN keeps going one way then reverses; a controller with a pluggable dispatch strategy picks the elevator.

## Movie ticket booking
**Requirements:** users browse movies by city → pick a show (cinema, screen, time) → see the seat map → **select seats** → pay → get a booking. Two people must **never** get the same seat, and a seat held during payment must be released if payment isn't completed in time.

> **Real life:** BookMyShow: seats you select turn grey for everyone else, a 10-minute timer starts, and if you don't pay in time, the seats go back on sale.

**Classes:**

```text
Movie ─┐
Cinema ──► Screen ──► Seat (row, number, type)
Show (movie, screen, startTime) ──► ShowSeat (seat, status: Available | Held | Booked, heldUntil)
Booking (id, user, show, seats, amount, status: Pending | Confirmed | Cancelled)
BookingService: holdSeats() → confirm(payment) → or release on timeout
```

**The core problem is concurrency.** Two users click seat F7 at the same moment. Solutions:
- **Database-level:** one atomic conditional update that only succeeds if the seat is still available. The update reports how many rows changed; if fewer than requested, someone else got there first.
- **Optimistic concurrency:** a version column; a stale update fails and the user picks again.
- **Distributed lock** (Redis `SET seat:show42:F7 user NX EX 600`) as a hold with automatic expiry.

```csharp
public enum SeatStatus { Available, Held, Booked }

public class BookingService(AppDbContext db)
{
    private static readonly TimeSpan HoldTime = TimeSpan.FromMinutes(10);

    public async Task<bool> HoldSeatsAsync(int showId, int[] seatIds, int userId)
    {
        var now = DateTime.UtcNow;
        // ONE atomic UPDATE: only seats that are free (or whose hold expired) are taken
        int updated = await db.ShowSeats
            .Where(s => s.ShowId == showId && seatIds.Contains(s.SeatId)
                     && (s.Status == SeatStatus.Available || (s.Status == SeatStatus.Held && s.HeldUntil < now)))
            .ExecuteUpdateAsync(u => u
                .SetProperty(s => s.Status, SeatStatus.Held)
                .SetProperty(s => s.HeldBy, userId)
                .SetProperty(s => s.HeldUntil, now + HoldTime));

        if (updated == seatIds.Length) return true;              // got all of them

        await ReleaseAsync(showId, seatIds, userId);             // partial: give back what we took
        return false;                                            // someone else holds at least one seat
    }

    public Task ConfirmAsync(int showId, int[] seatIds, int userId) =>      // after successful payment
        db.ShowSeats.Where(s => s.ShowId == showId && seatIds.Contains(s.SeatId) && s.HeldBy == userId)
                    .ExecuteUpdateAsync(u => u.SetProperty(s => s.Status, SeatStatus.Booked));

    public Task ReleaseAsync(int showId, int[] seatIds, int userId) =>
        db.ShowSeats.Where(s => s.ShowId == showId && seatIds.Contains(s.SeatId)
                             && s.HeldBy == userId && s.Status == SeatStatus.Held)
                    .ExecuteUpdateAsync(u => u.SetProperty(s => s.Status, SeatStatus.Available)
                                              .SetProperty(s => s.HeldBy, (int?)null));
}
```

Expired holds need no cleanup job for correctness (the condition `HeldUntil < now` treats them as free), though a background job can tidy them for the seat-map display.

**Extensions:** pricing by seat type (Strategy); coupons (Decorator over the price); payment via an idempotency key; notifications on confirmation (Observer/events).

### Run it: the complete program

This version keeps the seats in memory with a lock instead of a database, so it runs anywhere. The rule is the same as the SQL version: check and take all the seats in one atomic step, or take none. `Main` plays three users racing for seats, with time passed in as minutes.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public enum SeatStatus { Available, Held, Booked }

public class ShowSeat(string id)
{
    public string Id { get; } = id;
    public SeatStatus Status { get; set; } = SeatStatus.Available;
    public string? HeldBy { get; set; }
    public int HeldUntil { get; set; }
}

public class BookingService
{
    private const int HoldMinutes = 10;
    private readonly Dictionary<string, ShowSeat> _seats;
    private readonly object _lock = new();

    public BookingService(IEnumerable<string> seatIds) => _seats = seatIds.ToDictionary(id => id, id => new ShowSeat(id));

    public bool HoldSeats(string[] seatIds, string user, int now)
    {
        lock (_lock)                                              // check + take happen as ONE step
        {
            bool allFree = seatIds.All(id => _seats[id].Status == SeatStatus.Available
                                          || (_seats[id].Status == SeatStatus.Held && _seats[id].HeldUntil < now));
            if (!allFree) return false;                           // someone else has at least one seat
            foreach (var id in seatIds)
            {
                var s = _seats[id];
                s.Status = SeatStatus.Held; s.HeldBy = user; s.HeldUntil = now + HoldMinutes;
            }
            return true;
        }
    }

    public void Confirm(string[] seatIds, string user)          // after successful payment
    {
        lock (_lock)
            foreach (var id in seatIds)
                if (_seats[id].HeldBy == user && _seats[id].Status == SeatStatus.Held) _seats[id].Status = SeatStatus.Booked;
    }

    public void Print()
    {
        foreach (var s in _seats.Values) Console.WriteLine($"{s.Id} {s.Status} by {s.HeldBy}");
    }
}

public static class Program
{
    public static void Main()
    {
        var booking = new BookingService(new[] { "A1", "A2", "A3", "A4" });
        string YesNo(bool b) => b ? "yes" : "no";

        Console.WriteLine($"Asha holds A1, A2: {YesNo(booking.HoldSeats(new[] { "A1", "A2" }, "Asha", now: 0))}");
        Console.WriteLine($"Ravi holds A2, A3: {YesNo(booking.HoldSeats(new[] { "A2", "A3" }, "Ravi", now: 0))}");
        Console.WriteLine($"Ravi holds A3, A4: {YesNo(booking.HoldSeats(new[] { "A3", "A4" }, "Ravi", now: 1))}");
        booking.Confirm(new[] { "A1", "A2" }, "Asha");
        Console.WriteLine("Asha paid: A1, A2 booked");
        // Ravi never pays; his hold ends at minute 11
        Console.WriteLine($"Meera holds A3 at minute 12: {YesNo(booking.HoldSeats(new[] { "A3" }, "Meera", now: 12))}");
        booking.Print();
    }
}
```

```java
import java.util.LinkedHashMap;
import java.util.Map;

enum SeatStatus { Available, Held, Booked }

class ShowSeat {
    final String id;
    SeatStatus status = SeatStatus.Available;
    String heldBy;
    int heldUntil;
    ShowSeat(String id) { this.id = id; }
}

class BookingService {
    private static final int HOLD_MINUTES = 10;
    private final Map<String, ShowSeat> seats = new LinkedHashMap<>();

    BookingService(String... seatIds) { for (String id : seatIds) seats.put(id, new ShowSeat(id)); }

    synchronized boolean holdSeats(String[] seatIds, String user, int now) {   // check + take happen as ONE step
        for (String id : seatIds) {
            ShowSeat s = seats.get(id);
            boolean free = s.status == SeatStatus.Available || (s.status == SeatStatus.Held && s.heldUntil < now);
            if (!free) return false;                              // someone else has at least one seat
        }
        for (String id : seatIds) {
            ShowSeat s = seats.get(id);
            s.status = SeatStatus.Held; s.heldBy = user; s.heldUntil = now + HOLD_MINUTES;
        }
        return true;
    }

    synchronized void confirm(String[] seatIds, String user) {    // after successful payment
        for (String id : seatIds) {
            ShowSeat s = seats.get(id);
            if (user.equals(s.heldBy) && s.status == SeatStatus.Held) s.status = SeatStatus.Booked;
        }
    }

    void print() { for (ShowSeat s : seats.values()) System.out.println(s.id + " " + s.status + " by " + s.heldBy); }
}

public class Main {
    static String yesNo(boolean b) { return b ? "yes" : "no"; }

    public static void main(String[] args) {
        BookingService booking = new BookingService("A1", "A2", "A3", "A4");

        System.out.println("Asha holds A1, A2: " + yesNo(booking.holdSeats(new String[] { "A1", "A2" }, "Asha", 0)));
        System.out.println("Ravi holds A2, A3: " + yesNo(booking.holdSeats(new String[] { "A2", "A3" }, "Ravi", 0)));
        System.out.println("Ravi holds A3, A4: " + yesNo(booking.holdSeats(new String[] { "A3", "A4" }, "Ravi", 1)));
        booking.confirm(new String[] { "A1", "A2" }, "Asha");
        System.out.println("Asha paid: A1, A2 booked");
        // Ravi never pays; his hold ends at minute 11
        System.out.println("Meera holds A3 at minute 12: " + yesNo(booking.holdSeats(new String[] { "A3" }, "Meera", 12)));
        booking.print();
    }
}
```

```python
import threading

HOLD_MINUTES = 10

class BookingService:
    def __init__(self, seat_ids):
        self.seats = {sid: {"status": "Available", "held_by": None, "held_until": 0} for sid in seat_ids}
        self._lock = threading.Lock()

    def hold_seats(self, seat_ids, user, now):
        with self._lock:                                       # check + take happen as ONE step
            def free(s):
                return s["status"] == "Available" or (s["status"] == "Held" and s["held_until"] < now)
            if not all(free(self.seats[sid]) for sid in seat_ids):
                return False                                   # someone else has at least one seat
            for sid in seat_ids:
                self.seats[sid].update(status="Held", held_by=user, held_until=now + HOLD_MINUTES)
            return True

    def confirm(self, seat_ids, user):                         # after successful payment
        with self._lock:
            for sid in seat_ids:
                s = self.seats[sid]
                if s["held_by"] == user and s["status"] == "Held":
                    s["status"] = "Booked"

    def print(self):
        for sid, s in self.seats.items():
            print(f"{sid} {s['status']} by {s['held_by']}")


if __name__ == "__main__":
    booking = BookingService(["A1", "A2", "A3", "A4"])
    yes_no = lambda b: "yes" if b else "no"

    print(f"Asha holds A1, A2: {yes_no(booking.hold_seats(['A1', 'A2'], 'Asha', now=0))}")
    print(f"Ravi holds A2, A3: {yes_no(booking.hold_seats(['A2', 'A3'], 'Ravi', now=0))}")
    print(f"Ravi holds A3, A4: {yes_no(booking.hold_seats(['A3', 'A4'], 'Ravi', now=1))}")
    booking.confirm(["A1", "A2"], "Asha")
    print("Asha paid: A1, A2 booked")
    # Ravi never pays; his hold ends at minute 11
    print(f"Meera holds A3 at minute 12: {yes_no(booking.hold_seats(['A3'], 'Meera', now=12))}")
    booking.print()
```

```cpp
#include <iostream>
#include <map>
#include <mutex>
#include <string>
#include <vector>
using namespace std;

enum class SeatStatus { Available, Held, Booked };
string name(SeatStatus s) { return s == SeatStatus::Available ? "Available" : s == SeatStatus::Held ? "Held" : "Booked"; }

struct ShowSeat { SeatStatus status = SeatStatus::Available; string heldBy; int heldUntil = 0; };

class BookingService {
public:
    explicit BookingService(const vector<string>& ids) : order_(ids) { for (auto& id : ids) seats_[id] = ShowSeat{}; }

    bool holdSeats(const vector<string>& ids, const string& user, int now) {
        lock_guard<mutex> guard(lock_);                          // check + take happen as ONE step
        for (auto& id : ids) {
            const ShowSeat& s = seats_[id];
            bool free = s.status == SeatStatus::Available || (s.status == SeatStatus::Held && s.heldUntil < now);
            if (!free) return false;                              // someone else has at least one seat
        }
        for (auto& id : ids) seats_[id] = ShowSeat{SeatStatus::Held, user, now + kHoldMinutes};
        return true;
    }

    void confirm(const vector<string>& ids, const string& user) {   // after successful payment
        lock_guard<mutex> guard(lock_);
        for (auto& id : ids)
            if (seats_[id].heldBy == user && seats_[id].status == SeatStatus::Held) seats_[id].status = SeatStatus::Booked;
    }

    void print() {
        for (auto& id : order_) cout << id << " " << name(seats_[id].status) << " by " << seats_[id].heldBy << "\n";
    }
private:
    static constexpr int kHoldMinutes = 10;
    vector<string> order_;
    map<string, ShowSeat> seats_;
    mutex lock_;
};

int main() {
    BookingService booking({"A1", "A2", "A3", "A4"});
    auto yesNo = [](bool b) { return b ? "yes" : "no"; };

    cout << "Asha holds A1, A2: " << yesNo(booking.holdSeats({"A1", "A2"}, "Asha", 0)) << "\n";
    cout << "Ravi holds A2, A3: " << yesNo(booking.holdSeats({"A2", "A3"}, "Ravi", 0)) << "\n";
    cout << "Ravi holds A3, A4: " << yesNo(booking.holdSeats({"A3", "A4"}, "Ravi", 1)) << "\n";
    booking.confirm({"A1", "A2"}, "Asha");
    cout << "Asha paid: A1, A2 booked\n";
    // Ravi never pays; his hold ends at minute 11
    cout << "Meera holds A3 at minute 12: " << yesNo(booking.holdSeats({"A3"}, "Meera", 12)) << "\n";
    booking.print();
}
```

**Output**

```text
Asha holds A1, A2: yes
Ravi holds A2, A3: no
Ravi holds A3, A4: yes
Asha paid: A1, A2 booked
Meera holds A3 at minute 12: yes
A1 Booked by Asha
A2 Booked by Asha
A3 Held by Meera
A4 Held by Ravi
```

> Remember: Show → ShowSeat with a status; hold seats with one atomic conditional update and an expiry; confirm after payment; release on timeout.

## Splitwise (expense sharing)
**Requirements:** users in a group add expenses. An expense has a payer, an amount and a split: **equal**, **exact amounts**, or **percentages**. Show **who owes whom**, and **simplify** debts so the group settles with as few payments as possible.

> **Real life:** A Goa trip with friends. Rahul paid for the hotel, Priya for dinners, Amit for fuel. At the end, instead of everyone paying everyone, the app says "Amit pays Rahul ₹2,300; Priya pays Rahul ₹500". Done.

**Classes:**
- `User`, `Group`.
- `Expense` (payer, amount, list of `Split`s).
- `ISplitStrategy` with `EqualSplit`, `ExactSplit`, `PercentSplit`: **Strategy pattern**, each also **validates** (exact amounts must add up to the total; percentages to 100).
- `BalanceSheet`: each user's **net balance** (positive = should receive, negative = owes).

**Simplifying debts:** only each person's **net** balance matters. Repeatedly match the person who **owes the most** with the person who is **owed the most**; settle the smaller of the two amounts; repeat. This gives at most N − 1 payments.

```csharp
public interface ISplitStrategy { Dictionary<string, decimal> Split(decimal amount, List<string> users, List<decimal>? values); }

public class EqualSplit : ISplitStrategy
{
    public Dictionary<string, decimal> Split(decimal amount, List<string> users, List<decimal>? _)
    {
        decimal share = Math.Round(amount / users.Count, 2);
        var result = users.ToDictionary(u => u, _ => share);
        result[users[0]] += amount - share * users.Count;      // put rounding paise on the first person
        return result;
    }
}

public class PercentSplit : ISplitStrategy
{
    public Dictionary<string, decimal> Split(decimal amount, List<string> users, List<decimal>? pct)
    {
        if (pct is null || pct.Sum() != 100) throw new ArgumentException("Percentages must add up to 100.");
        return users.Select((u, i) => (u, amt: Math.Round(amount * pct[i] / 100, 2))).ToDictionary(x => x.u, x => x.amt);
    }
}

public class Ledger
{
    private readonly Dictionary<string, decimal> _net = new();     // + is owed money, − owes money

    public void AddExpense(string payer, decimal amount, List<string> users, ISplitStrategy split, List<decimal>? values = null)
    {
        foreach (var (user, share) in split.Split(amount, users, values))
            _net[user] = _net.GetValueOrDefault(user) - share;          // everyone owes their share
        _net[payer] = _net.GetValueOrDefault(payer) + amount;           // the payer gets the full amount back
    }

    public List<(string From, string To, decimal Amount)> Settle()
    {
        var debtors   = new PriorityQueue<string, decimal>();          // most negative first
        var creditors = new PriorityQueue<string, decimal>();          // most positive first
        var bal = new Dictionary<string, decimal>(_net);
        foreach (var (u, b) in bal)
        {
            if (b < 0) debtors.Enqueue(u, b);
            else if (b > 0) creditors.Enqueue(u, -b);
        }

        var payments = new List<(string, string, decimal)>();
        while (debtors.Count > 0 && creditors.Count > 0)
        {
            string d = debtors.Dequeue(), c = creditors.Dequeue();
            decimal pay = Math.Min(-bal[d], bal[c]);
            payments.Add((d, c, pay));
            bal[d] += pay; bal[c] -= pay;
            if (bal[d] < 0) debtors.Enqueue(d, bal[d]);
            if (bal[c] > 0) creditors.Enqueue(c, -bal[c]);
        }
        return payments;
    }
}
```

**Worked example:** hotel ₹6,000 paid by Rahul, split equally among Rahul, Priya and Amit (₹2,000 each); dinner ₹1,500 paid by Priya, split equally (₹500 each).
- Rahul: +6,000 − 2,000 − 500 = **+3,500**
- Priya: +1,500 − 2,000 − 500 = **−1,000**
- Amit: −2,000 − 500 = **−2,500**
- Settle: Amit pays Rahul ₹2,500; Priya pays Rahul ₹1,000. Two payments.

**Extensions:** multiple currencies; groups vs one-to-one expenses; storing every expense (never only balances) so history can be shown and edited; activity notifications.

> **Watch out:** use `decimal` (C#) / `BigDecimal` (Java) / `Decimal` (Python) for money, never `double`, and decide where rounding leftovers go.

### Run it: the complete program

`Main` is the caller here: it plays the part of the rest of QuickBite. Copy the whole program into a console app or an online compiler and run it.

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

public interface ISplitStrategy { Dictionary<string, decimal> Split(decimal amount, List<string> users, List<decimal>? values); }

public class EqualSplit : ISplitStrategy
{
    public Dictionary<string, decimal> Split(decimal amount, List<string> users, List<decimal>? _)
    {
        decimal share = Math.Round(amount / users.Count, 2);
        var result = users.ToDictionary(u => u, _ => share);
        result[users[0]] += amount - share * users.Count;      // put rounding paise on the first person
        return result;
    }
}

public class PercentSplit : ISplitStrategy
{
    public Dictionary<string, decimal> Split(decimal amount, List<string> users, List<decimal>? pct)
    {
        if (pct is null || pct.Sum() != 100) throw new ArgumentException("Percentages must add up to 100.");
        return users.Select((u, i) => (u, amt: Math.Round(amount * pct[i] / 100, 2))).ToDictionary(x => x.u, x => x.amt);
    }
}

public class Ledger
{
    private readonly Dictionary<string, decimal> _net = new();     // + is owed money, - owes money
    public decimal Balance(string user) => _net.GetValueOrDefault(user);

    public void AddExpense(string payer, decimal amount, List<string> users, ISplitStrategy split, List<decimal>? values = null)
    {
        foreach (var (user, share) in split.Split(amount, users, values))
            _net[user] = _net.GetValueOrDefault(user) - share;          // everyone owes their share
        _net[payer] = _net.GetValueOrDefault(payer) + amount;           // the payer gets the full amount back
    }

    public List<(string From, string To, decimal Amount)> Settle()
    {
        var debtors   = new PriorityQueue<string, decimal>();          // most negative first
        var creditors = new PriorityQueue<string, decimal>();          // most positive first
        var bal = new Dictionary<string, decimal>(_net);
        foreach (var (u, b) in bal)
        {
            if (b < 0) debtors.Enqueue(u, b);
            else if (b > 0) creditors.Enqueue(u, -b);
        }

        var payments = new List<(string, string, decimal)>();
        while (debtors.Count > 0 && creditors.Count > 0)
        {
            string d = debtors.Dequeue(), c = creditors.Dequeue();
            decimal pay = Math.Min(-bal[d], bal[c]);
            payments.Add((d, c, pay));
            bal[d] += pay; bal[c] -= pay;
            if (bal[d] < 0) debtors.Enqueue(d, bal[d]);
            if (bal[c] > 0) creditors.Enqueue(c, -bal[c]);
        }
        return payments;
    }
}

public static class Program
{
    public static void Main()
    {
        var people = new List<string> { "Asha", "Ravi", "Meera" };
        var ledger = new Ledger();

        ledger.AddExpense("Asha", 900, people, new EqualSplit());                                   // dinner
        ledger.AddExpense("Ravi", 600, people, new PercentSplit(), new List<decimal> { 25, 50, 25 }); // cab
        ledger.AddExpense("Meera", 300, people, new EqualSplit());                                  // snacks

        Console.WriteLine("Balances:");
        foreach (var p in people) Console.WriteLine($"  {p}: {ledger.Balance(p):+0.00;-0.00}");
        Console.WriteLine("Payments:");
        foreach (var (from, to, amount) in ledger.Settle()) Console.WriteLine($"  {from} pays {to} {amount:0.00}");
    }
}
```

```java
import java.util.*;

interface SplitStrategy { Map<String, Double> split(double amount, List<String> users, List<Double> values); }

class EqualSplit implements SplitStrategy {
    public Map<String, Double> split(double amount, List<String> users, List<Double> values) {
        double share = Math.round(amount / users.size() * 100) / 100.0;
        Map<String, Double> result = new LinkedHashMap<>();
        for (String u : users) result.put(u, share);
        result.merge(users.get(0), amount - share * users.size(), Double::sum);   // rounding paise on the first person
        return result;
    }
}

class PercentSplit implements SplitStrategy {
    public Map<String, Double> split(double amount, List<String> users, List<Double> pct) {
        if (pct == null || pct.stream().mapToDouble(Double::doubleValue).sum() != 100) throw new IllegalArgumentException("Percentages must add up to 100.");
        Map<String, Double> result = new LinkedHashMap<>();
        for (int i = 0; i < users.size(); i++) result.put(users.get(i), Math.round(amount * pct.get(i)) / 100.0);
        return result;
    }
}

class Ledger {
    private final Map<String, Double> net = new HashMap<>();       // + is owed money, - owes money
    double balance(String user) { return net.getOrDefault(user, 0.0); }

    void addExpense(String payer, double amount, List<String> users, SplitStrategy split, List<Double> values) {
        split.split(amount, users, values).forEach((user, share) -> net.merge(user, -share, Double::sum));   // everyone owes their share
        net.merge(payer, amount, Double::sum);                                                               // the payer gets it back
    }

    List<String> settle() {
        Map<String, Double> bal = new HashMap<>(net);
        PriorityQueue<String> debtors = new PriorityQueue<>(Comparator.comparingDouble(bal::get));             // most negative first
        PriorityQueue<String> creditors = new PriorityQueue<>((a, b) -> Double.compare(bal.get(b), bal.get(a))); // most positive first
        for (var e : bal.entrySet()) {
            if (e.getValue() < 0) debtors.add(e.getKey());
            else if (e.getValue() > 0) creditors.add(e.getKey());
        }
        List<String> payments = new ArrayList<>();
        while (!debtors.isEmpty() && !creditors.isEmpty()) {
            String d = debtors.poll(), c = creditors.poll();
            double pay = Math.min(-bal.get(d), bal.get(c));
            payments.add(d + " pays " + c + " " + String.format("%.2f", pay));
            bal.put(d, bal.get(d) + pay); bal.put(c, bal.get(c) - pay);
            if (bal.get(d) < 0) debtors.add(d);
            if (bal.get(c) > 0) creditors.add(c);
        }
        return payments;
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> people = List.of("Asha", "Ravi", "Meera");
        Ledger ledger = new Ledger();

        ledger.addExpense("Asha", 900, people, new EqualSplit(), null);                         // dinner
        ledger.addExpense("Ravi", 600, people, new PercentSplit(), List.of(25.0, 50.0, 25.0));  // cab
        ledger.addExpense("Meera", 300, people, new EqualSplit(), null);                        // snacks

        System.out.println("Balances:");
        for (String p : people) System.out.println("  " + p + ": " + String.format("%+.2f", ledger.balance(p)));
        System.out.println("Payments:");
        for (String line : ledger.settle()) System.out.println("  " + line);
    }
}
```

```python
import heapq

class EqualSplit:
    def split(self, amount, users, values=None):
        share = round(amount / len(users), 2)
        result = {u: share for u in users}
        result[users[0]] += amount - share * len(users)    # put rounding paise on the first person
        return result

class PercentSplit:
    def split(self, amount, users, pct):
        if pct is None or sum(pct) != 100:
            raise ValueError("Percentages must add up to 100.")
        return {u: round(amount * p / 100, 2) for u, p in zip(users, pct)}


class Ledger:
    def __init__(self):
        self.net = {}                                       # + is owed money, - owes money

    def balance(self, user):
        return self.net.get(user, 0)

    def add_expense(self, payer, amount, users, split, values=None):
        for user, share in split.split(amount, users, values).items():
            self.net[user] = self.net.get(user, 0) - share  # everyone owes their share
        self.net[payer] = self.net.get(payer, 0) + amount   # the payer gets the full amount back

    def settle(self):
        bal = dict(self.net)
        debtors = [(b, u) for u, b in bal.items() if b < 0]       # min-heap: most negative first
        creditors = [(-b, u) for u, b in bal.items() if b > 0]    # most positive first
        heapq.heapify(debtors); heapq.heapify(creditors)
        payments = []
        while debtors and creditors:
            _, d = heapq.heappop(debtors)
            _, c = heapq.heappop(creditors)
            pay = min(-bal[d], bal[c])
            payments.append((d, c, pay))
            bal[d] += pay; bal[c] -= pay
            if bal[d] < 0: heapq.heappush(debtors, (bal[d], d))
            if bal[c] > 0: heapq.heappush(creditors, (-bal[c], c))
        return payments


if __name__ == "__main__":
    people = ["Asha", "Ravi", "Meera"]
    ledger = Ledger()

    ledger.add_expense("Asha", 900, people, EqualSplit())                      # dinner
    ledger.add_expense("Ravi", 600, people, PercentSplit(), [25, 50, 25])      # cab
    ledger.add_expense("Meera", 300, people, EqualSplit())                     # snacks

    print("Balances:")
    for p in people:
        print(f"  {p}: {ledger.balance(p):+.2f}")
    print("Payments:")
    for frm, to, amount in ledger.settle():
        print(f"  {frm} pays {to} {amount:.2f}")
```

```cpp
#include <cmath>
#include <cstdio>
#include <map>
#include <memory>
#include <numeric>
#include <queue>
#include <stdexcept>
#include <string>
#include <tuple>
#include <vector>
using namespace std;

using Shares = vector<pair<string, double>>;

class SplitStrategy {
public:
    virtual ~SplitStrategy() = default;
    virtual Shares split(double amount, const vector<string>& users, const vector<double>& values) const = 0;
};

class EqualSplit : public SplitStrategy {
public:
    Shares split(double amount, const vector<string>& users, const vector<double>&) const override {
        double share = round(amount / users.size() * 100) / 100;
        Shares result;
        for (auto& u : users) result.push_back({u, share});
        result[0].second += amount - share * users.size();        // put rounding paise on the first person
        return result;
    }
};

class PercentSplit : public SplitStrategy {
public:
    Shares split(double amount, const vector<string>& users, const vector<double>& pct) const override {
        if (accumulate(pct.begin(), pct.end(), 0.0) != 100) throw invalid_argument("Percentages must add up to 100.");
        Shares result;
        for (size_t i = 0; i < users.size(); i++) result.push_back({users[i], round(amount * pct[i]) / 100});
        return result;
    }
};

class Ledger {
public:
    double balance(const string& user) const { auto it = net_.find(user); return it == net_.end() ? 0 : it->second; }

    void addExpense(const string& payer, double amount, const vector<string>& users, const SplitStrategy& split, const vector<double>& values = {}) {
        for (auto& [user, share] : split.split(amount, users, values)) net_[user] -= share;   // everyone owes their share
        net_[payer] += amount;                                                                // the payer gets it back
    }

    vector<tuple<string, string, double>> settle() const {
        map<string, double> bal = net_;
        priority_queue<pair<double, string>> debtors, creditors;  // max-heaps: store -debt and +credit
        for (auto& [u, b] : bal) {
            if (b < 0) debtors.push({-b, u});                     // biggest debtor first
            else if (b > 0) creditors.push({b, u});               // biggest creditor first
        }
        vector<tuple<string, string, double>> payments;
        while (!debtors.empty() && !creditors.empty()) {
            string d = debtors.top().second; debtors.pop();
            string c = creditors.top().second; creditors.pop();
            double pay = min(-bal[d], bal[c]);
            payments.push_back({d, c, pay});
            bal[d] += pay; bal[c] -= pay;
            if (bal[d] < 0) debtors.push({-bal[d], d});
            if (bal[c] > 0) creditors.push({bal[c], c});
        }
        return payments;
    }
private:
    map<string, double> net_;                                     // + is owed money, - owes money
};

int main() {
    vector<string> people = {"Asha", "Ravi", "Meera"};
    Ledger ledger;

    ledger.addExpense("Asha", 900, people, EqualSplit());                       // dinner
    ledger.addExpense("Ravi", 600, people, PercentSplit(), {25, 50, 25});       // cab
    ledger.addExpense("Meera", 300, people, EqualSplit());                      // snacks

    printf("Balances:\n");
    for (auto& p : people) printf("  %s: %+.2f\n", p.c_str(), ledger.balance(p));
    printf("Payments:\n");
    for (auto& [from, to, amount] : ledger.settle()) printf("  %s pays %s %.2f\n", from.c_str(), to.c_str(), amount);
}
```

**Output**

```text
Balances:
  Asha: +350.00
  Ravi: -100.00
  Meera: -250.00
Payments:
  Meera pays Asha 250.00
  Ravi pays Asha 100.00
```

> Remember: keep a net balance per person; Strategy for split types (with validation); greedy match biggest debtor with biggest creditor to minimise payments.

## Patterns that keep showing up
| Pattern | Where it appeared |
|---|---|
| **Strategy** | Parking pricing, elevator dispatch, split types |
| **State** | Elevator states, seat status, booking status |
| **Observer** | Parking display boards, booking confirmation notifications |
| **Factory** | Creating vehicles, spots or split strategies from input |
| **Singleton** | A single `ParkingLot` or `ElevatorController` instance (prefer DI over a hand-made singleton) |
| **Concurrency control** | Locks for parking spots, atomic updates for seats |

## Interview answers
**How do you approach a low-level design question?**
Clarify requirements and agree on scope; identify the entities from the nouns and the behaviour from the verbs; define relationships and responsibilities following SOLID; apply patterns where they naturally fit, such as Strategy for interchangeable rules or State for lifecycles; then code the core classes and the main flow, and finally discuss edge cases, concurrency and how the design extends.

**Design an LRU cache with O(1) operations.**
Use a hash map from key to node plus a doubly linked list ordered by recency, with sentinel head and tail nodes. Get looks up the node, moves it to the front and returns the value. Put updates and moves an existing node, or inserts a new node at the front; if capacity is exceeded, it removes the node before the tail and deletes its key from the map. Every step is O(1).

**How do you prevent two users from booking the same seat?**
Make the hold atomic at the data layer: a single conditional update that changes seats from Available (or expired Held) to Held for this user and checks how many rows were updated; if not all of them, release and report a conflict. Alternatives are optimistic concurrency with a version column, or a Redis lock with expiry per seat. Holds expire after a few minutes, and the booking is confirmed only after payment succeeds.

**How would you minimise the number of transactions in Splitwise?**
Compute each person's net balance from all expenses, since only the net matters. Then repeatedly match the person who owes the most with the person who is owed the most, settle the smaller amount, and put whoever still has a balance back. Using two heaps this is O(n log n) and needs at most n − 1 payments; finding the true minimum in every case is NP-hard, so the greedy approach is the practical answer.

**Which design patterns are most useful in LLD rounds?**
Strategy (pricing, dispatching, split rules), State (elevators, orders, bookings), Observer (notifications and displays), Factory (creating objects from input) and Decorator (add-ons such as coupons). Singleton is sometimes expected for a central controller, though in .NET it's usually better registered as a singleton in dependency injection.
