# 677. Map Sum Pairs
note: Each trie node stores the sum of values of all keys passing through it; on insert, add the difference (new value − old value of that key) along the path, and sum(prefix) is one walk.
tags: Hash Table, String, Design, Trie

## Problem
Design `MapSum`:
- `insert(key, val)`: set `key` to `val` (if the key already exists, its old value is **replaced**);
- `sum(prefix)`: return the total of the values of all keys that start with `prefix`.

## Examples
**Example 1**
```text
Input:  insert("apple", 3), sum("ap"), insert("app", 2), sum("ap")
Output: null, 3, null, 5
```

**Example 2**
```text
Input:  insert("apple", 3), insert("apple", 2), sum("ap")
Output: null, null, 2
```
The second insert replaces 3 with 2; it doesn't add to it.

## Constraints
- 1 ≤ key.length, prefix.length ≤ 50; lowercase English letters
- 1 ≤ val ≤ 1000
- At most 50 calls.

## Hint 1
A simple map plus a scan over all keys works. Can `sum` avoid looking at keys that don't match?

## Hint 2
All keys with a given prefix pass through that prefix's trie node. Store a running total there.

## Hint 3
Overwrites are the trap: keep a separate map of each key's current value, and add `val − old` along the path.

## Starter
```csharp
public class MapSum {

    public MapSum() {
        
    }

    public void Insert(string key, int val) {
        
    }

    public int Sum(string prefix) {
        
    }
}
```

```java
class MapSum {

    public MapSum() {
        
    }

    public void insert(String key, int val) {
        
    }

    public int sum(String prefix) {
        
    }
}
```

```python
class MapSum:
    def __init__(self):
        pass

    def insert(self, key: str, val: int) -> None:
        pass

    def sum(self, prefix: str) -> int:
        pass
```

```cpp
class MapSum {
public:
    MapSum() {

    }
    void insert(string key, int val) {

    }
    int sum(string prefix) {

    }
};
```

## Tests
- `(lambda m: [m.insert("apple", 3), m.sum("ap"), m.insert("app", 2), m.sum("ap")])(MapSum())` => `[None, 3, None, 5]`
- `(lambda m: [m.insert("apple", 3), m.insert("apple", 2), m.sum("ap"), m.sum("apple"), m.sum("b")])(MapSum())` => `[None, None, 2, 2, 0]`
- `(lambda m: [m.insert("a", 3), m.insert("ab", 2), m.insert("b", 1), m.sum("a"), m.sum("ab"), m.sum("abc")])(MapSum())` => `[None, None, None, 5, 2, 0]`

## Understanding
`sum` is a total over a prefix, so it's a perfect fit for "extra data on a node". The one subtlety is replacement: inserting an existing key must change totals by the **difference**, not add the new value on top.

## Approach 1: Map + scan
```csharp
public class MapSum {
    private readonly Dictionary<string, int> map = new();
    public MapSum() { }
    public void Insert(string key, int val) => map[key] = val;
    public int Sum(string prefix) =>
        map.Where(kv => kv.Key.StartsWith(prefix, StringComparison.Ordinal)).Sum(kv => kv.Value);
}
```

```java
class MapSum {
    private final Map<String, Integer> map = new HashMap<>();
    public MapSum() { }
    public void insert(String key, int val) { map.put(key, val); }
    public int sum(String prefix) {
        int total = 0;
        for (Map.Entry<String, Integer> e : map.entrySet())
            if (e.getKey().startsWith(prefix)) total += e.getValue();
        return total;
    }
}
```

```python
class MapSum:
    def __init__(self):
        self.map = {}

    def insert(self, key: str, val: int) -> None:
        self.map[key] = val

    def sum(self, prefix: str) -> int:
        return sum(v for k, v in self.map.items() if k.startswith(prefix))
```

```cpp
class MapSum {
    unordered_map<string, int> map;
public:
    MapSum() {}
    void insert(string key, int val) { map[key] = val; }
    int sum(string prefix) {
        int total = 0;
        for (auto& [k, v] : map)
            if (k.compare(0, prefix.size(), prefix) == 0) total += v;   // k starts with prefix
        return total;
    }
};
```

### Complexity
- **Time:** O(1) insert, O(n · P) sum (n keys, P = prefix length).
- **Space:** O(total key length)

## Approach 2: Trie with prefix totals
### Algorithm
1. `values` map: key → current value.
2. `insert`: `delta = val − values[key] (or 0)`; store the new value; walk the key creating nodes and add `delta` to each node's `sum`.
3. `sum(prefix)`: walk the prefix; return the node's `sum`, or 0 if the walk fails.

```csharp
public class MapSum {
    private class Node { public Node[] Next = new Node[26]; public int Sum; }
    private readonly Node root = new();
    private readonly Dictionary<string, int> values = new();
    public MapSum() { }
    public void Insert(string key, int val) {
        int delta = val - values.GetValueOrDefault(key);
        values[key] = val;
        var cur = root;
        foreach (char ch in key) {
            cur = cur.Next[ch - 'a'] ??= new Node();
            cur.Sum += delta;
        }
    }
    public int Sum(string prefix) {
        var cur = root;
        foreach (char ch in prefix) {
            cur = cur.Next[ch - 'a'];
            if (cur == null) return 0;
        }
        return cur.Sum;
    }
}
```

```java
class MapSum {
    private static class Node { Node[] next = new Node[26]; int sum; }
    private final Node root = new Node();
    private final Map<String, Integer> values = new HashMap<>();
    public MapSum() { }
    public void insert(String key, int val) {
        int delta = val - values.getOrDefault(key, 0);
        values.put(key, val);
        Node cur = root;
        for (char ch : key.toCharArray()) {
            if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
            cur = cur.next[ch - 'a'];
            cur.sum += delta;
        }
    }
    public int sum(String prefix) {
        Node cur = root;
        for (char ch : prefix.toCharArray()) {
            cur = cur.next[ch - 'a'];
            if (cur == null) return 0;
        }
        return cur.sum;
    }
}
```

```python
class MapSum:
    def __init__(self):
        self.root = {}                          # char -> child; "#" holds the prefix total
        self.values = {}

    def insert(self, key: str, val: int) -> None:
        delta = val - self.values.get(key, 0)
        self.values[key] = val
        cur = self.root
        for ch in key:
            cur = cur.setdefault(ch, {})
            cur["#"] = cur.get("#", 0) + delta

    def sum(self, prefix: str) -> int:
        cur = self.root
        for ch in prefix:
            if ch not in cur:
                return 0
            cur = cur[ch]
        return cur.get("#", 0)
```

```cpp
class MapSum {
    struct Node { Node* next[26] = {}; int sum = 0; };
    Node* root = new Node();
    unordered_map<string, int> values;
public:
    MapSum() {}
    void insert(string key, int val) {
        int delta = val - values[key];             // replacing a key adds only the difference
        values[key] = val;
        Node* cur = root;
        for (char ch : key) {
            if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
            cur = cur->next[ch - 'a'];
            cur->sum += delta;
        }
    }
    int sum(string prefix) {
        Node* cur = root;
        for (char ch : prefix) {
            cur = cur->next[ch - 'a'];
            if (!cur) return 0;
        }
        return cur->sum;
    }
};
```

### Dry run — insert("apple", 3), insert("app", 2), insert("apple", 2)
| call | delta | totals along the path |
|------|-------|-----------------------|
| apple, 3 | +3 | a:3 ap:3 app:3 appl:3 apple:3 |
| app, 2 | +2 | a:5 ap:5 app:5 |
| apple, 2 | 2 − 3 = −1 | a:4 ap:4 app:4 appl:2 apple:2 |

`sum("ap")` → **4**.

### Complexity
- **Time:** O(K) insert, O(P) sum.
- **Space:** O(total key length)

## Explain
Give Approach 2 and call out the overwrite: using `delta = new − old` keeps every node total correct with one walk. It's the general "aggregate per prefix" pattern, the same idea as storing counts for "how many words start with …".
