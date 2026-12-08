# 981. Time Based Key-Value Store
note: Each key keeps a list of (timestamp, value) in increasing time order; binary search for the last timestamp ≤ the query.

## Problem
Build a key-value store where each set records a timestamp, and get(key, t) returns the value set at the latest timestamp not after t ("" if none). Timestamps for set calls always increase.

## Hint 1
Because timestamps arrive in increasing order, each key's history is already sorted if you just append.

## Hint 2
get(key, t) needs the last entry with timestamp ≤ t — a classic "upper bound minus one" binary search.

## Hint 3
Search for the first timestamp > t; the answer is the element just before it (or "" if that's index 0).

## Starter
```csharp
public class TimeMap {
    public TimeMap() { }

    public void Set(string key, string value, int timestamp) {
        
    }

    public string Get(string key, int timestamp) {
        
    }
}
```

```java
class TimeMap {
    public TimeMap() { }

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

## Solution
```csharp
public class TimeMap {
    private readonly Dictionary<string, List<(int time, string value)>> data = new();

    public TimeMap() { }

    public void Set(string key, string value, int timestamp) {
        if (!data.TryGetValue(key, out var list)) data[key] = list = new();
        list.Add((timestamp, value));
    }

    public string Get(string key, int timestamp) {
        if (!data.TryGetValue(key, out var list)) return "";
        int lo = 0, hi = list.Count;                 // first index with time > timestamp
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (list[mid].time <= timestamp) lo = mid + 1; else hi = mid;
        }
        return lo == 0 ? "" : list[lo - 1].value;
    }
}
```

```java
class TimeMap {
    private final Map<String, TreeMap<Integer, String>> data = new HashMap<>();

    public TimeMap() { }

    public void set(String key, String value, int timestamp) {
        data.computeIfAbsent(key, k -> new TreeMap<>()).put(timestamp, value);
    }

    public String get(String key, int timestamp) {
        TreeMap<Integer, String> m = data.get(key);
        if (m == null) return "";
        Map.Entry<Integer, String> e = m.floorEntry(timestamp);   // largest time <= timestamp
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
        i = bisect.bisect_right(self.times[key], timestamp)
        return self.values[key][i - 1] if i else ""
```

## Explain
**Time** O(1) per set, O(log n) per get. **Space** O(total sets).
