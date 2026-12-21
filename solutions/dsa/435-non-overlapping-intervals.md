# 435. Non-overlapping Intervals
note: Greedy by end time: keep the interval that finishes earliest, drop anything overlapping it.

## Problem
Return the fewest intervals to remove so the remaining ones don't overlap (touching at an endpoint is fine).

## Hint 1
Flip it: keep as many non-overlapping intervals as possible; the answer is total − kept.

## Hint 2
Which interval should you keep first? The one that ends earliest — it leaves the most room for the rest.

## Hint 3
Sort by end. Keep a `lastEnd`; if an interval starts before lastEnd it overlaps (remove it), otherwise keep it and update lastEnd.

## Starter
```csharp
public class Solution {
    public int EraseOverlapIntervals(int[][] intervals) {
        
    }
}
```

```java
class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        
    }
}
```

```python
class Solution:
    def eraseOverlapIntervals(self, intervals: List[List[int]]) -> int:
        pass
```

```cpp
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int EraseOverlapIntervals(int[][] intervals) {
        Array.Sort(intervals, (a, b) => a[1].CompareTo(b[1]));
        int removed = 0, lastEnd = int.MinValue;
        foreach (var iv in intervals) {
            if (iv[0] < lastEnd) removed++;
            else lastEnd = iv[1];
        }
        return removed;
    }
}
```

```java
class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
        int removed = 0, lastEnd = Integer.MIN_VALUE;
        for (int[] iv : intervals) {
            if (iv[0] < lastEnd) removed++;
            else lastEnd = iv[1];
        }
        return removed;
    }
}
```

```python
class Solution:
    def eraseOverlapIntervals(self, intervals: List[List[int]]) -> int:
        intervals.sort(key=lambda x: x[1])
        removed, last_end = 0, float("-inf")
        for start, end in intervals:
            if start < last_end:
                removed += 1
            else:
                last_end = end
        return removed
```

```cpp
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end(), [](auto& a, auto& b) { return a[1] < b[1]; });   // by end
        int removed = 0, lastEnd = INT_MIN;
        for (auto& iv : intervals) {
            if (iv[0] < lastEnd) removed++;        // overlaps the one we kept
            else lastEnd = iv[1];
        }
        return removed;
    }
};
```

## Explain
**Time** O(n log n), **space** O(1) besides sorting. This is the classic activity-selection problem.
