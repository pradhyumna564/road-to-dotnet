## Parking lot
Classes: `ParkingLot` → `Level` → `Spot` (Small/Medium/Large), `Vehicle` (Bike/Car/Truck), `Ticket`, `PaymentStrategy`. Key rule: find the nearest free spot that fits the vehicle size; issue a ticket; compute the fee on exit with a pricing strategy.

> **In real projects:** Teaches modelling entities, enums and pricing rules — the same skills as any booking system.

## LRU cache
`Dictionary<key, LinkedListNode>` + doubly linked list. Get: move the node to the front. Put: add to the front; if over capacity, remove the tail. Both O(1). (LeetCode 146.)

```csharp
public class LRUCache(int capacity)
{
    private readonly Dictionary<int, LinkedListNode<(int k, int v)>> _map = new();
    private readonly LinkedList<(int k, int v)> _list = new();
    public int Get(int k)
    {
        if (!_map.TryGetValue(k, out var n)) return -1;
        _list.Remove(n); _list.AddFirst(n); return n.Value.v;
    }
    public void Put(int k, int v)
    {
        if (_map.TryGetValue(k, out var n)) _list.Remove(n);
        else if (_map.Count == capacity) { _map.Remove(_list.Last!.Value.k); _list.RemoveLast(); }
        _map[k] = _list.AddFirst((k, v));
    }
}
```

```java
class LRUCache extends LinkedHashMap<Integer, Integer> {
    private final int capacity;
    LRUCache(int capacity) { super(16, 0.75f, true); this.capacity = capacity; }   // true = access order
    public int get(int k) { return getOrDefault(k, -1); }
    public void put(int k, int v) { super.put(k, v); }
    @Override protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) { return size() > capacity; }
}
```

```python
class LRUCache:
    def __init__(self, capacity: int):
        self.capacity, self.data = capacity, OrderedDict()
    def get(self, k: int) -> int:
        if k not in self.data:
            return -1
        self.data.move_to_end(k)
        return self.data[k]
    def put(self, k: int, v: int) -> None:
        self.data[k] = v
        self.data.move_to_end(k)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)
```

> **In real projects:** The exact structure behind in-memory caches with a size limit.

## Elevator system
`ElevatorController` assigns requests to `Elevator`s; each elevator has a state (MovingUp/MovingDown/Idle) and a sorted set of target floors (SCAN algorithm). Strategy pattern for the scheduling policy.

> **In real projects:** Practises state machines and scheduling, like job dispatchers.

## Movie ticket booking
`Movie`, `Theatre`, `Screen`, `Show`, `Seat`, `Booking`. The hard part is **concurrency**: lock seats temporarily (with expiry) during payment, using DB row locks or optimistic concurrency so two users can't book the same seat.

> **In real projects:** Seat locking and concurrency — the same problem as event and flight bookings.

## Splitwise
`User`, `Group`, `Expense` with a `SplitStrategy` (Equal / Exact / Percent), and a balance sheet `Dictionary<(from, to), amount>`. Bonus: simplify debts with a greedy max-creditor/max-debtor match.

> **In real projects:** Balances and settlements — similar to ledgers in fintech apps.
