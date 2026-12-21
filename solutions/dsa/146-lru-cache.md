# 146. LRU Cache
note: Hash map key → node plus a doubly linked list ordered by recent use (sentinels at both ends); get/put move the node to the front, overflow evicts the node before the tail.
tags: Hash Table, Linked List, Design, Doubly-Linked List

## Problem
Design `LRUCache`, a fixed-capacity key-value cache that evicts the **least recently used** key when it's full:
- `LRUCache(capacity)`: create an empty cache.
- `get(key)`: return the value, or `-1` if the key isn't there. A successful `get` counts as a use.
- `put(key, value)`: insert or update the key (that's a use too). If inserting makes the cache exceed `capacity`, remove the least recently used key.

Both operations must run in **O(1)** average time.

## Examples
**Example 1**
```text
Input:  LRUCache(2), put(1, 1), put(2, 2), get(1), put(3, 3), get(2), put(4, 4), get(1), get(3), get(4)
Output: null, null, null, 1, null, -1, null, -1, 3, 4
```
`get(1)` makes 1 recent, so `put(3, 3)` evicts 2. Then `put(4, 4)` evicts 1.

**Example 2**
```text
Input:  LRUCache(2), put(1, 1), put(2, 2), put(1, 10), put(3, 3), get(1), get(2)
Output: null, null, null, null, null, 10, -1
```
Updating key 1 also counts as using it, so 2 is evicted.

## Constraints
- 1 ≤ capacity ≤ 3000
- 0 ≤ key ≤ 10^4, 0 ≤ value ≤ 10^5
- At most 2 × 10^5 calls.

## Hint 1
A hash map gives O(1) lookup, but it doesn't know which key is oldest. What structure keeps an order **and** lets you move any item to the front in O(1)?

## Hint 2
A doubly linked list: with `prev` and `next`, you can unlink a node from the middle in O(1). Keep the most recent at the front and the least recent at the back.

## Hint 3
Map each key to its **node**. `get`: move the node to the front. `put`: update and move, or add at the front; if over capacity, remove the node before the tail sentinel and delete its key from the map.

## Starter
```csharp
public class LRUCache {

    public LRUCache(int capacity) {
        
    }

    public int Get(int key) {
        
    }

    public void Put(int key, int value) {
        
    }
}
```

```java
class LRUCache {

    public LRUCache(int capacity) {
        
    }

    public int get(int key) {
        
    }

    public void put(int key, int value) {
        
    }
}
```

```python
class LRUCache:
    def __init__(self, capacity: int):
        pass

    def get(self, key: int) -> int:
        pass

    def put(self, key: int, value: int) -> None:
        pass
```

```cpp
class LRUCache {
public:
    LRUCache(int capacity) {

    }
    int get(int key) {

    }
    void put(int key, int value) {

    }
};
```

## Tests
- `(lambda c: [c.put(1, 1), c.put(2, 2), c.get(1), c.put(3, 3), c.get(2), c.put(4, 4), c.get(1), c.get(3), c.get(4)])(LRUCache(2))` => `[None, None, 1, None, -1, None, -1, 3, 4]`
- `(lambda c: [c.put(1, 1), c.put(2, 2), c.put(1, 10), c.put(3, 3), c.get(1), c.get(2)])(LRUCache(2))` => `[None, None, None, None, 10, -1]`
- `(lambda c: [c.put(5, 50), c.get(5), c.put(6, 60), c.get(5), c.get(6)])(LRUCache(1))` => `[None, 50, None, -1, 60]`
- `(lambda c: [c.get(7)])(LRUCache(3))` => `[-1]`

## Understanding
The two requirements pull in different directions. Fast lookup by key needs a hash map; fast "find and remove the oldest" plus "mark this one as newest" needs an ordered structure with O(1) moves. Combining them, where the map points into the list, gives both. Sentinel head and tail nodes mean you never have to check for `null` neighbours.

## Approach 1: Map + list of keys (O(n) reordering)
### Intuition
Keep values in a map and the usage order in a plain list of keys. On every use, remove the key from the list (O(n)) and append it at the end. Evict from the front.

```csharp
public class LRUCache {
    private readonly int cap;
    private readonly Dictionary<int, int> vals = new();
    private readonly List<int> order = new();          // front = least recent
    public LRUCache(int capacity) { cap = capacity; }
    public int Get(int key) {
        if (!vals.ContainsKey(key)) return -1;
        order.Remove(key); order.Add(key);
        return vals[key];
    }
    public void Put(int key, int value) {
        if (vals.ContainsKey(key)) order.Remove(key);
        else if (vals.Count == cap) { vals.Remove(order[0]); order.RemoveAt(0); }
        vals[key] = value; order.Add(key);
    }
}
```

```java
class LRUCache {
    private final int cap;
    private final Map<Integer, Integer> vals = new HashMap<>();
    private final List<Integer> order = new ArrayList<>();   // front = least recent
    public LRUCache(int capacity) { cap = capacity; }
    public int get(int key) {
        if (!vals.containsKey(key)) return -1;
        order.remove(Integer.valueOf(key)); order.add(key);
        return vals.get(key);
    }
    public void put(int key, int value) {
        if (vals.containsKey(key)) order.remove(Integer.valueOf(key));
        else if (vals.size() == cap) { vals.remove(order.remove(0)); }
        vals.put(key, value); order.add(key);
    }
}
```

```python
class LRUCache:
    def __init__(self, capacity: int):
        self.cap, self.vals, self.order = capacity, {}, []   # order[0] = least recent

    def get(self, key: int) -> int:
        if key not in self.vals:
            return -1
        self.order.remove(key)
        self.order.append(key)
        return self.vals[key]

    def put(self, key: int, value: int) -> None:
        if key in self.vals:
            self.order.remove(key)
        elif len(self.vals) == self.cap:
            del self.vals[self.order.pop(0)]
        self.vals[key] = value
        self.order.append(key)
```

```cpp
class LRUCache {
    int cap;
    unordered_map<int, int> vals;
    list<int> order;                               // front = least recent
public:
    LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        if (!vals.count(key)) return -1;
        order.remove(key); order.push_back(key);   // O(n) scan: the slow part
        return vals[key];
    }
    void put(int key, int value) {
        if (vals.count(key)) order.remove(key);
        else if ((int)vals.size() == cap) { vals.erase(order.front()); order.pop_front(); }
        vals[key] = value; order.push_back(key);
    }
};
```

### Complexity
- **Time:** O(capacity) per operation, which fails the O(1) requirement.
- **Space:** O(capacity)

## Approach 2: Hash map + doubly linked list
### Algorithm
1. Sentinels `head` ⇄ `tail`. `head.next` is the most recent; `tail.prev` is the least recent.
2. `get(key)`: if missing, return −1; otherwise unlink the node, add it at the front, return its value.
3. `put(key, value)`: if present, update the value, unlink it and add it at the front. Otherwise create a node, add it at the front, and map it; if `size > capacity`, take `lru = tail.prev`, unlink it, and remove `lru.key` from the map.

```csharp
public class LRUCache {
    private class DNode { public int Key, Val; public DNode Prev, Next; }
    private readonly int cap;
    private readonly Dictionary<int, DNode> map = new();
    private readonly DNode head = new(), tail = new();

    public LRUCache(int capacity) { cap = capacity; head.Next = tail; tail.Prev = head; }

    private void Unlink(DNode n) { n.Prev.Next = n.Next; n.Next.Prev = n.Prev; }
    private void AddFront(DNode n) { n.Next = head.Next; n.Prev = head; head.Next.Prev = n; head.Next = n; }

    public int Get(int key) {
        if (!map.TryGetValue(key, out var n)) return -1;
        Unlink(n); AddFront(n);
        return n.Val;
    }

    public void Put(int key, int value) {
        if (map.TryGetValue(key, out var n)) { n.Val = value; Unlink(n); AddFront(n); return; }
        n = new DNode { Key = key, Val = value };
        map[key] = n; AddFront(n);
        if (map.Count > cap) { var lru = tail.Prev; Unlink(lru); map.Remove(lru.Key); }
    }
}
```

```java
class LRUCache {
    private static class DNode { int key, val; DNode prev, next; }
    private final int cap;
    private final Map<Integer, DNode> map = new HashMap<>();
    private final DNode head = new DNode(), tail = new DNode();

    public LRUCache(int capacity) { cap = capacity; head.next = tail; tail.prev = head; }

    private void unlink(DNode n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(DNode n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }

    public int get(int key) {
        DNode n = map.get(key);
        if (n == null) return -1;
        unlink(n); addFront(n);
        return n.val;
    }

    public void put(int key, int value) {
        DNode n = map.get(key);
        if (n != null) { n.val = value; unlink(n); addFront(n); return; }
        n = new DNode(); n.key = key; n.val = value;
        map.put(key, n); addFront(n);
        if (map.size() > cap) { DNode lru = tail.prev; unlink(lru); map.remove(lru.key); }
    }
}
```

```python
class _DNode:
    __slots__ = ("key", "val", "prev", "next")

    def __init__(self, key=0, val=0):
        self.key, self.val, self.prev, self.next = key, val, None, None


class LRUCache:
    def __init__(self, capacity: int):
        self.cap, self.map = capacity, {}
        self.head, self.tail = _DNode(), _DNode()        # head.next = most recent
        self.head.next, self.tail.prev = self.tail, self.head

    def _unlink(self, n):
        n.prev.next, n.next.prev = n.next, n.prev

    def _add_front(self, n):
        n.next, n.prev = self.head.next, self.head
        self.head.next.prev = n
        self.head.next = n

    def get(self, key: int) -> int:
        n = self.map.get(key)
        if not n:
            return -1
        self._unlink(n)
        self._add_front(n)
        return n.val

    def put(self, key: int, value: int) -> None:
        n = self.map.get(key)
        if n:
            n.val = value
            self._unlink(n)
            self._add_front(n)
            return
        n = _DNode(key, value)
        self.map[key] = n
        self._add_front(n)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            self._unlink(lru)
            del self.map[lru.key]
```

```cpp
class LRUCache {
    int cap;
    list<pair<int, int>> items;                    // {key, value}; front = most recent
    unordered_map<int, list<pair<int, int>>::iterator> where;   // key -> its node in the list
public:
    LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        auto it = where.find(key);
        if (it == where.end()) return -1;
        items.splice(items.begin(), items, it->second);   // move to front in O(1)
        return it->second->second;
    }
    void put(int key, int value) {
        auto it = where.find(key);
        if (it != where.end()) {
            it->second->second = value;
            items.splice(items.begin(), items, it->second);
            return;
        }
        items.push_front({key, value});
        where[key] = items.begin();
        if ((int)items.size() > cap) {             // evict the least recent (back)
            where.erase(items.back().first);
            items.pop_back();
        }
    }
};
```

### Dry run — capacity 2
| op | list (most → least recent) | result |
|----|----------------------------|--------|
| put(1,1) | 1 | |
| put(2,2) | 2 1 | |
| get(1) | 1 2 | 1 |
| put(3,3) | 3 1 2 → evict 2 → 3 1 | |
| get(2) | 3 1 | −1 |
| put(4,4) | 4 3 1 → evict 1 → 4 3 | |
| get(1) / get(3) / get(4) | 3 4 → 4 3 | −1, 3, 4 |

### Complexity
- **Time:** O(1) average for `get` and `put`.
- **Space:** O(capacity)

## Explain
Give Approach 2 and draw the two structures side by side. Explain why the node stores its **key**: when you evict `tail.prev`, you need the key to delete it from the map. Mention the library shortcuts (Python `OrderedDict.move_to_end` / `popitem(last=False)`, Java `LinkedHashMap` with `accessOrder = true` and `removeEldestEntry`), but interviewers usually want the hand-built version.
