# 146. LRU Cache
note: Hash map for O(1) lookup + doubly linked list for O(1) "move to front" and "drop the oldest".

## Problem
Design a fixed-capacity cache with get and put in O(1) average time. When it's full, putting a new key evicts the key that was used least recently.

## Hint 1
You need two things fast: find a key (hash map) and know which key is the least recently used (an ordering).

## Hint 2
A doubly linked list keeps usage order: most recent at the front, least recent at the back. Removing a node you hold a reference to is O(1).

## Hint 3
The map stores key → list node. On get/put, move the node to the front; when over capacity, remove the back node and its map entry.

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

## Solution
```csharp
public class LRUCache {
    private readonly int capacity;
    private readonly Dictionary<int, LinkedListNode<(int key, int val)>> map = new();
    private readonly LinkedList<(int key, int val)> order = new();   // front = most recent

    public LRUCache(int capacity) {
        this.capacity = capacity;
    }

    public int Get(int key) {
        if (!map.TryGetValue(key, out var node)) return -1;
        order.Remove(node);
        order.AddFirst(node);
        return node.Value.val;
    }

    public void Put(int key, int value) {
        if (map.TryGetValue(key, out var node)) order.Remove(node);
        else if (map.Count == capacity) {
            map.Remove(order.Last.Value.key);
            order.RemoveLast();
        }
        map[key] = order.AddFirst((key, value));
    }
}
```

```java
class LRUCache {
    private static class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);   // sentinels

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail; tail.prev = head;
    }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n); addFront(n);
        return n.val;
    }

    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) { n.val = value; unlink(n); addFront(n); return; }
        if (map.size() == capacity) { Node lru = tail.prev; unlink(lru); map.remove(lru.key); }
        n = new Node(key, value);
        map.put(key, n); addFront(n);
    }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
}
```

```python
class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.data = OrderedDict()  # last item = most recently used

    def get(self, key: int) -> int:
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key: int, value: int) -> None:
        if key in self.data:
            self.data.move_to_end(key)
        self.data[key] = value
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)  # evict least recently used
```

## Explain
**Time** O(1) for get and put, **space** O(capacity). Sentinel head/tail nodes avoid null checks. In real code: C# `LinkedList<T>` + `Dictionary`, Java `LinkedHashMap`, Python `OrderedDict`.
