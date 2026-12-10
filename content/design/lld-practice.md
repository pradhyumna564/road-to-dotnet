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
