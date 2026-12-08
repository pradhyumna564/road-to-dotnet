## Parking lot
Classes: `ParkingLot` → `Level` → `Spot` (Small/Medium/Large), `Vehicle` (Bike/Car/Truck), `Ticket`, `PaymentStrategy`. Key rule: find the nearest free spot that fits the vehicle size; issue a ticket; compute the fee on exit with a pricing strategy.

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

## Elevator system
`ElevatorController` assigns requests to `Elevator`s; each elevator has a state (MovingUp/MovingDown/Idle) and a sorted set of target floors (SCAN algorithm). Strategy pattern for the scheduling policy.

## Movie ticket booking
`Movie`, `Theatre`, `Screen`, `Show`, `Seat`, `Booking`. The hard part is **concurrency**: lock seats temporarily (with expiry) during payment, using DB row locks or optimistic concurrency so two users can't book the same seat.

## Splitwise
`User`, `Group`, `Expense` with a `SplitStrategy` (Equal / Exact / Percent), and a balance sheet `Dictionary<(from, to), amount>`. Bonus: simplify debts with a greedy max-creditor/max-debtor match.
