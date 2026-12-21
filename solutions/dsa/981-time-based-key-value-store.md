# 981. Time Based Key-Value Store
note: Each key keeps a list of (timestamp, value) in increasing time order; binary search for the last timestamp ≤ the query.
tags: Hash Table, String, Binary Search, Design

## Problem
Design `TimeMap`, a key-value store that remembers history:
- `set(key, value, timestamp)`: store `value` for `key` at time `timestamp`.
- `get(key, timestamp)`: return the value that was set for `key` at the **latest time ≤ `timestamp`**, or `""` if there is none.

Timestamps passed to `set` are strictly increasing across all calls.

## Examples
**Example 1**
```text
Input:  set("door", "open", 1), set("door", "closed", 5),
        get("door", 3), get("door", 5), get("door", 0), get("window", 9)
Output: null, null, "open", "closed", "", ""
```
At time 3 the latest change was at time 1 ("open"). At time 0 nothing had been set yet, and "window" was never set.

**Example 2**
```text
Input:  set("a", "x", 10), get("a", 100)
Output: null, "x"
```

## Constraints
- 1 ≤ key.length, value.length ≤ 100
- 1 ≤ timestamp ≤ 10^7, strictly increasing over `set` calls
- At most 2 × 10^5 calls in total.

## Hint 1
Because timestamps only increase, appending each `set` to a per-key list keeps that list sorted by time.

## Hint 2
`get(key, t)` needs the **last** entry with time ≤ `t`, which is "first entry with time > t, minus one".

## Hint 3
Store a map from key to a list of `(time, value)`. In `get`, binary-search for the first time `> t`; if that's index 0, return `""`, otherwise return the value just before it.

## Starter
```csharp
public class TimeMap {

    public TimeMap() {
        
    }

    public void Set(string key, string value, int timestamp) {
        
    }

    public string Get(string key, int timestamp) {
        
    }
}
```

```java
class TimeMap {

    public TimeMap() {
        
    }

    public void set(String key, String value, int timestamp) {
        
    }

    public String get(String key, int timestamp) {
        
    }
}
```

```python
class TimeMap:
    def __init__(self):
        pass

    def set(self, key: str, value: str, timestamp: int) -> None:
        pass

    def get(self, key: str, timestamp: int) -> str:
        pass
```

```cpp
class TimeMap {
public:
    void set(string key, string value, int timestamp) {

    }
    string get(string key, int timestamp) {

    }
};
```

## Tests
- `(lambda m: [m.set("door", "open", 1), m.set("door", "closed", 5), m.get("door", 3), m.get("door", 5), m.get("door", 0), m.get("window", 9)])(TimeMap())` => `[None, None, "open", "closed", "", ""]`
- `(lambda m: [m.set("a", "x", 10), m.get("a", 100)])(TimeMap())` => `[None, "x"]`
- `(lambda m: [m.set("k", "v1", 1), m.set("j", "w", 2), m.set("k", "v3", 3), m.get("k", 2), m.get("k", 3), m.get("j", 1)])(TimeMap())` => `[None, None, None, "v1", "v3", ""]`

## Understanding
It's a hash map whose values are **sorted lists**, so each `get` is a floor query: the greatest time ≤ `t`. The increasing timestamps mean you never have to sort or insert in the middle; appending keeps the order. Missing keys and times earlier than the first `set` both return `""`.

## Approach 1: Scan the key's history backwards
```csharp
public class TimeMap {
    private readonly Dictionary<string, List<(int time, string value)>> data = new();
    public void Set(string key, string value, int timestamp) {
        if (!data.TryGetValue(key, out var list)) data[key] = list = new();
        list.Add((timestamp, value));
    }
    public string Get(string key, int timestamp) {
        if (!data.TryGetValue(key, out var list)) return "";
        for (int i = list.Count - 1; i >= 0; i--)
            if (list[i].time <= timestamp) return list[i].value;
        return "";
    }
}
```

```java
class TimeMap {
    private final Map<String, List<Object[]>> data = new HashMap<>();
    public void set(String key, String value, int timestamp) {
        data.computeIfAbsent(key, k -> new ArrayList<>()).add(new Object[]{timestamp, value});
    }
    public String get(String key, int timestamp) {
        List<Object[]> list = data.get(key);
        if (list == null) return "";
        for (int i = list.size() - 1; i >= 0; i--)
            if ((int) list.get(i)[0] <= timestamp) return (String) list.get(i)[1];
        return "";
    }
}
```

```python
class TimeMap:
    def __init__(self):
        self.data = defaultdict(list)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.data[key].append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        for t, v in reversed(self.data.get(key, [])):
            if t <= timestamp:
                return v
        return ""
```

```cpp
class TimeMap {
    unordered_map<string, vector<pair<int, string>>> data;   // key -> {time, value} in time order
public:
    void set(string key, string value, int timestamp) { data[key].push_back({timestamp, value}); }
    string get(string key, int timestamp) {
        auto it = data.find(key);
        if (it == data.end()) return "";
        auto& list = it->second;
        for (int i = (int)list.size() - 1; i >= 0; i--)
            if (list[i].first <= timestamp) return list[i].second;
        return "";
    }
};
```

### Complexity
- **Time:** `set` O(1); `get` O(k), where k is the number of entries for the key.
- **Space:** O(total sets)

## Approach 2: Binary search in the sorted history
### Algorithm
1. `set`: append `(timestamp, value)` to `data[key]`.
2. `get`: binary-search the first index whose time is `> timestamp` (upper bound). Return `""` if it's 0, otherwise the value at `index − 1`.

```csharp
public class TimeMap {
    private readonly Dictionary<string, List<(int time, string value)>> data = new();

    public void Set(string key, string value, int timestamp) {
        if (!data.TryGetValue(key, out var list)) data[key] = list = new();
        list.Add((timestamp, value));
    }

    public string Get(string key, int timestamp) {
        if (!data.TryGetValue(key, out var list)) return "";
        int lo = 0, hi = list.Count;                 // first index with time > timestamp
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (list[mid].time <= timestamp) lo = mid + 1;
            else hi = mid;
        }
        return lo == 0 ? "" : list[lo - 1].value;
    }
}
```

```java
class TimeMap {
    private final Map<String, TreeMap<Integer, String>> data = new HashMap<>();

    public void set(String key, String value, int timestamp) {
        data.computeIfAbsent(key, k -> new TreeMap<>()).put(timestamp, value);
    }

    public String get(String key, int timestamp) {
        TreeMap<Integer, String> m = data.get(key);
        if (m == null) return "";
        Map.Entry<Integer, String> e = m.floorEntry(timestamp);   // largest time ≤ timestamp
        return e == null ? "" : e.getValue();
    }
}
```

```python
class TimeMap:
    def __init__(self):
        self.times = defaultdict(list)
        self.values = defaultdict(list)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.times[key].append(timestamp)
        self.values[key].append(value)

    def get(self, key: str, timestamp: int) -> str:
        i = bisect.bisect_right(self.times[key], timestamp)   # first time > timestamp
        return self.values[key][i - 1] if i else ""
```

```cpp
class TimeMap {
    unordered_map<string, map<int, string>> data;            // std::map keeps times sorted
public:
    void set(string key, string value, int timestamp) { data[key][timestamp] = value; }
    string get(string key, int timestamp) {
        auto it = data.find(key);
        if (it == data.end()) return "";
        auto& m = it->second;
        auto up = m.upper_bound(timestamp);                   // first time > timestamp
        if (up == m.begin()) return "";
        return prev(up)->second;                              // largest time ≤ timestamp
    }
};
```

### Dry run — `door` history = [(1, open), (5, closed)], `get("door", 3)`
| lo | hi | mid | time ≤ 3? | action |
|----|----|-----|-----------|--------|
| 0 | 2 | 1 | 5 no | hi = 1 |
| 0 | 1 | 0 | 1 yes | lo = 1 |
| 1 | 1 | | | return list[0] = **"open"** |

### Complexity
- **Time:** `set` O(1) (O(log k) for Java's `TreeMap`); `get` O(log k).
- **Space:** O(total sets)

## Explain
Give Approach 2. The Java version shows the library alternative, `TreeMap.floorEntry` (a balanced BST), which also works when timestamps don't arrive in order. With the guaranteed increasing timestamps, the list plus `bisect_right` is the leaner answer. In real systems this is how MVCC databases and feature-flag histories answer "the value as of time t".
