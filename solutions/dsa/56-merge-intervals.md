# 56. Merge Intervals
note: Sort by start; each interval either extends the last merged one (overlap) or starts a new one.

## Problem
Merge all overlapping intervals and return the non-overlapping intervals that cover the same ranges.

## Hint 1
Overlaps are easy to spot once the intervals are in order. Sort by start time.

## Hint 2
Walk the sorted list keeping the last merged interval. If the current one starts at or before its end, they overlap.

## Hint 3
On overlap extend: last.end = max(last.end, cur.end). Otherwise push the current interval as a new one.

## Starter
```csharp
public class Solution {
    public int[][] Merge(int[][] intervals) {
        
    }
}
```

```java
class Solution {
    public int[][] merge(int[][] intervals) {
        
    }
}
```

```python
class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int[][] Merge(int[][] intervals) {
        Array.Sort(intervals, (a, b) => a[0].CompareTo(b[0]));
        var res = new List<int[]>();
        foreach (var cur in intervals) {
            if (res.Count > 0 && cur[0] <= res[^1][1]) res[^1][1] = Math.Max(res[^1][1], cur[1]);
            else res.Add(new[] { cur[0], cur[1] });
        }
        return res.ToArray();
    }
}
```

```java
class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> res = new ArrayList<>();
        for (int[] cur : intervals) {
            if (!res.isEmpty() && cur[0] <= res.get(res.size() - 1)[1])
                res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);
            else res.add(new int[] { cur[0], cur[1] });
        }
        return res.toArray(new int[0][]);
    }
}
```

```python
class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        intervals.sort(key=lambda x: x[0])
        res = []
        for start, end in intervals:
            if res and start <= res[-1][1]:
                res[-1][1] = max(res[-1][1], end)  # overlap: extend
            else:
                res.append([start, end])
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());  // by start
        vector<vector<int>> res;
        for (auto& cur : intervals) {
            if (!res.empty() && cur[0] <= res.back()[1])
                res.back()[1] = max(res.back()[1], cur[1]);
            else res.push_back(cur);
        }
        return res;
    }
};
```

## Explain
**Time** O(n log n) for sorting, **space** O(n) for the output.
