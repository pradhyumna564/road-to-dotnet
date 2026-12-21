# 1851. Minimum Interval to Include Each Query
note: Answer queries in increasing order; push intervals that have started into a min-heap by size, pop those that already ended.

## Problem
For each query point q, return the size (right − left + 1) of the smallest interval that contains q, or −1 if none does.

## Hint 1
Checking every interval for every query is O(n · q). Sorting both lets you sweep once.

## Hint 2
Process queries from smallest to largest. Add every interval whose left ≤ q to a min-heap keyed by size.

## Hint 3
Pop heap entries whose right < q (they can never contain this or any later query). The heap top is the answer. Remember to put answers back in the original query order.

## Starter
```csharp
public class Solution {
    public int[] MinInterval(int[][] intervals, int[] queries) {
        
    }
}
```

```java
class Solution {
    public int[] minInterval(int[][] intervals, int[] queries) {
        
    }
}
```

```python
class Solution:
    def minInterval(self, intervals: List[List[int]], queries: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> minInterval(vector<vector<int>>& intervals, vector<int>& queries) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int[] MinInterval(int[][] intervals, int[] queries) {
        Array.Sort(intervals, (a, b) => a[0].CompareTo(b[0]));
        var order = Enumerable.Range(0, queries.Length).OrderBy(i => queries[i]).ToArray();
        var heap = new PriorityQueue<int, int>();          // element = right end, priority = size
        var res = new int[queries.Length];
        int k = 0;
        foreach (var qi in order) {
            int q = queries[qi];
            while (k < intervals.Length && intervals[k][0] <= q) {
                heap.Enqueue(intervals[k][1], intervals[k][1] - intervals[k][0] + 1);
                k++;
            }
            while (heap.Count > 0 && heap.Peek() < q) heap.Dequeue();
            res[qi] = heap.TryPeek(out int right, out int size) ? size : -1;
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] minInterval(int[][] intervals, int[] queries) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        Integer[] order = new Integer[queries.length];
        for (int i = 0; i < order.length; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(queries[a], queries[b]));
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);   // {size, right}
        int[] res = new int[queries.length];
        int k = 0;
        for (int qi : order) {
            int q = queries[qi];
            while (k < intervals.length && intervals[k][0] <= q) {
                heap.add(new int[] { intervals[k][1] - intervals[k][0] + 1, intervals[k][1] });
                k++;
            }
            while (!heap.isEmpty() && heap.peek()[1] < q) heap.poll();
            res[qi] = heap.isEmpty() ? -1 : heap.peek()[0];
        }
        return res;
    }
}
```

```python
class Solution:
    def minInterval(self, intervals: List[List[int]], queries: List[int]) -> List[int]:
        intervals.sort()
        heap, res, k = [], {}, 0  # heap of (size, right)
        for q in sorted(set(queries)):
            while k < len(intervals) and intervals[k][0] <= q:
                l, r = intervals[k]
                heapq.heappush(heap, (r - l + 1, r))
                k += 1
            while heap and heap[0][1] < q:
                heapq.heappop(heap)  # ended before q
            res[q] = heap[0][0] if heap else -1
        return [res[q] for q in queries]
```

```cpp
class Solution {
public:
    vector<int> minInterval(vector<vector<int>>& intervals, vector<int>& queries) {
        sort(intervals.begin(), intervals.end());
        vector<int> order(queries.size());
        iota(order.begin(), order.end(), 0);
        sort(order.begin(), order.end(), [&](int a, int b) { return queries[a] < queries[b]; });
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;   // {size, right end}
        vector<int> res(queries.size());
        size_t k = 0;
        for (int qi : order) {                     // queries from small to large
            int q = queries[qi];
            while (k < intervals.size() && intervals[k][0] <= q) {
                heap.push({intervals[k][1] - intervals[k][0] + 1, intervals[k][1]});
                k++;
            }
            while (!heap.empty() && heap.top().second < q) heap.pop();   // ended before q
            res[qi] = heap.empty() ? -1 : heap.top().first;
        }
        return res;
    }
};
```

## Explain
**Time** O(n log n + q log q), **space** O(n + q).
