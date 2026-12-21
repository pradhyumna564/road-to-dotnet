# 57. Insert Interval
note: Three phases: copy intervals that end before the new one, merge everything that overlaps it, copy the rest.

## Problem
Insert a new interval into a list of non-overlapping intervals sorted by start, merging where necessary so the result is still sorted and non-overlapping.

## Hint 1
Intervals entirely before the new one (end < newStart) are untouched.

## Hint 2
Intervals that overlap it (start ≤ newEnd) get merged: newStart = min(...), newEnd = max(...).

## Hint 3
Add the merged interval, then everything after it unchanged. One linear pass, no sorting needed.

## Starter
```csharp
public class Solution {
    public int[][] Insert(int[][] intervals, int[] newInterval) {
        
    }
}
```

```java
class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        
    }
}
```

```python
class Solution:
    def insert(self, intervals: List[List[int]], newInterval: List[int]) -> List[List[int]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int[][] Insert(int[][] intervals, int[] newInterval) {
        var res = new List<int[]>();
        int i = 0, n = intervals.Length, start = newInterval[0], end = newInterval[1];
        while (i < n && intervals[i][1] < start) res.Add(intervals[i++]);
        while (i < n && intervals[i][0] <= end) {
            start = Math.Min(start, intervals[i][0]);
            end = Math.Max(end, intervals[i][1]);
            i++;
        }
        res.Add(new[] { start, end });
        while (i < n) res.Add(intervals[i++]);
        return res.ToArray();
    }
}
```

```java
class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> res = new ArrayList<>();
        int i = 0, n = intervals.length, start = newInterval[0], end = newInterval[1];
        while (i < n && intervals[i][1] < start) res.add(intervals[i++]);
        while (i < n && intervals[i][0] <= end) {
            start = Math.min(start, intervals[i][0]);
            end = Math.max(end, intervals[i][1]);
            i++;
        }
        res.add(new int[] { start, end });
        while (i < n) res.add(intervals[i++]);
        return res.toArray(new int[0][]);
    }
}
```

```python
class Solution:
    def insert(self, intervals: List[List[int]], newInterval: List[int]) -> List[List[int]]:
        res, i, n = [], 0, len(intervals)
        start, end = newInterval
        while i < n and intervals[i][1] < start:
            res.append(intervals[i]); i += 1
        while i < n and intervals[i][0] <= end:
            start, end = min(start, intervals[i][0]), max(end, intervals[i][1])
            i += 1
        res.append([start, end])
        return res + intervals[i:]
```

```cpp
class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        vector<vector<int>> res;
        int i = 0, n = intervals.size(), start = newInterval[0], end = newInterval[1];
        while (i < n && intervals[i][1] < start) res.push_back(intervals[i++]);   // entirely before
        while (i < n && intervals[i][0] <= end) {                                // overlapping: merge
            start = min(start, intervals[i][0]);
            end = max(end, intervals[i][1]);
            i++;
        }
        res.push_back({start, end});
        while (i < n) res.push_back(intervals[i++]);                             // entirely after
        return res;
    }
};
```

## Explain
**Time** O(n), **space** O(n) for the output.
