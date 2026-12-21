# 846. Hand of Straights
note: Always start a group at the smallest remaining card; it can't belong anywhere else.

## Problem
Decide whether a hand of cards can be split into groups of exactly groupSize cards, where each group is a run of consecutive values.

## Hint 1
If the hand size isn't divisible by groupSize, the answer is no.

## Hint 2
The smallest card in the hand must be the start of some group — nothing smaller exists to precede it.

## Hint 3
Count cards, walk values in sorted order, and for each value with count c > 0, remove c copies of each of the next groupSize values (fail if any is short).

## Starter
```csharp
public class Solution {
    public bool IsNStraightHand(int[] hand, int groupSize) {
        
    }
}
```

```java
class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        
    }
}
```

```python
class Solution:
    def isNStraightHand(self, hand: List[int], groupSize: int) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isNStraightHand(vector<int>& hand, int groupSize) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool IsNStraightHand(int[] hand, int groupSize) {
        if (hand.Length % groupSize != 0) return false;
        var count = new SortedDictionary<int, int>();
        foreach (var h in hand) count[h] = count.GetValueOrDefault(h) + 1;
        foreach (var start in count.Keys.ToList()) {
            int c = count[start];
            if (c == 0) continue;
            for (int v = start; v < start + groupSize; v++) {
                if (count.GetValueOrDefault(v) < c) return false;
                count[v] -= c;
            }
        }
        return true;
    }
}
```

```java
class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        if (hand.length % groupSize != 0) return false;
        TreeMap<Integer, Integer> count = new TreeMap<>();
        for (int h : hand) count.merge(h, 1, Integer::sum);
        for (int start : new ArrayList<>(count.keySet())) {
            int c = count.get(start);
            if (c == 0) continue;
            for (int v = start; v < start + groupSize; v++) {
                if (count.getOrDefault(v, 0) < c) return false;
                count.put(v, count.get(v) - c);
            }
        }
        return true;
    }
}
```

```python
class Solution:
    def isNStraightHand(self, hand: List[int], groupSize: int) -> bool:
        if len(hand) % groupSize:
            return False
        count = Counter(hand)
        for start in sorted(count):
            c = count[start]
            if c == 0:
                continue
            for v in range(start, start + groupSize):
                if count[v] < c:
                    return False
                count[v] -= c
        return True
```

```cpp
class Solution {
public:
    bool isNStraightHand(vector<int>& hand, int groupSize) {
        if (hand.size() % groupSize != 0) return false;
        map<int, int> count;                       // sorted keys
        for (int h : hand) count[h]++;
        for (auto& [start, c] : count) {
            if (c == 0) continue;
            int need = c;                          // this many groups must start here
            for (int v = start; v < start + groupSize; v++) {
                auto it = count.find(v);
                if (it == count.end() || it->second < need) return false;
                it->second -= need;
            }
        }
        return true;
    }
};
```

## Explain
**Time** O(n log n) for sorting, **space** O(n).
