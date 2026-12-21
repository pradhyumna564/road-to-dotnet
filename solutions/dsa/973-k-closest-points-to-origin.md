# 973. K Closest Points to Origin
note: Keep a max-heap (by squared distance) of size k; any point closer than the heap's farthest replaces it — O(n log k), no square roots needed.
tags: Array, Math, Divide and Conquer, Geometry, Sorting, Heap (Priority Queue), Quickselect

## Problem
Given a list of points `[x, y]` on a plane and an integer `k`, return the `k` points closest to the origin `(0, 0)` by straight-line distance. You may return them in any order; the answer is guaranteed to be unique.

## Examples
**Example 1**
```text
Input:  points = [[1,3],[-2,2]], k = 1
Output: [[-2,2]]
```
Squared distances: 1² + 3² = 10 and 2² + 2² = 8.

**Example 2**
```text
Input:  points = [[3,3],[5,-1],[-2,4]], k = 2
Output: [[3,3],[-2,4]]
```

**Example 3**
```text
Input:  points = [[0,1],[1,0]], k = 2
Output: [[0,1],[1,0]]
```

## Constraints
- 1 ≤ k ≤ points.length ≤ 10^4
- −10^4 ≤ x, y ≤ 10^4

## Hint 1
You can compare distances without square roots: `x² + y²` orders points the same way.

## Hint 2
Sorting all points by distance and taking k works in O(n log n). Can you avoid ordering the far-away ones?

## Hint 3
Keep the k closest so far in a **max**-heap by distance. When a new point is closer than the heap's farthest, swap it in.

## Starter
```csharp
public class Solution {
    public int[][] KClosest(int[][] points, int k) {
        
    }
}
```

```java
class Solution {
    public int[][] kClosest(int[][] points, int k) {
        
    }
}
```

```python
class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {

    }
};
```

## Tests
- `sorted(map(list, Solution().kClosest([[1, 3], [-2, 2]], 1)))` => `[[-2, 2]]`
- `sorted(map(list, Solution().kClosest([[3, 3], [5, -1], [-2, 4]], 2)))` => `[[-2, 4], [3, 3]]`
- `sorted(map(list, Solution().kClosest([[0, 1], [1, 0]], 2)))` => `[[0, 1], [1, 0]]`
- `sorted(map(list, Solution().kClosest([[1, 1], [10, 10], [-1, -1], [5, 5]], 3)))` => `[[-1, -1], [1, 1], [5, 5]]`

## Understanding
It's "top k smallest by a key". The tests sort your output because any order is allowed. Squared distance fits easily in an `int` here (at most 2 × 10^8).

## Approach 1: Sort by distance
```csharp
public class Solution {
    public int[][] KClosest(int[][] points, int k) =>
        points.OrderBy(p => p[0] * p[0] + p[1] * p[1]).Take(k).ToArray();
}
```

```java
class Solution {
    public int[][] kClosest(int[][] points, int k) {
        int[][] p = points.clone();
        Arrays.sort(p, (a, b) -> Integer.compare(a[0] * a[0] + a[1] * a[1], b[0] * b[0] + b[1] * b[1]));
        return Arrays.copyOfRange(p, 0, k);
    }
}
```

```python
class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        return sorted(points, key=lambda p: p[0] * p[0] + p[1] * p[1])[:k]
```

```cpp
class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
        vector<vector<int>> p = points;
        sort(p.begin(), p.end(), [](auto& a, auto& b) {
            return a[0] * a[0] + a[1] * a[1] < b[0] * b[0] + b[1] * b[1];
        });
        return vector<vector<int>>(p.begin(), p.begin() + k);
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n)

## Approach 2: Max-heap of size k
### Algorithm
1. For each point, push it with priority = its squared distance into a max-heap.
2. If the heap has more than k points, pop the farthest.
3. The heap's contents are the answer.

```csharp
public class Solution {
    public int[][] KClosest(int[][] points, int k) {
        var heap = new PriorityQueue<int[], int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
        foreach (var p in points) {
            heap.Enqueue(p, p[0] * p[0] + p[1] * p[1]);
            if (heap.Count > k) heap.Dequeue();
        }
        var res = new int[heap.Count][];
        for (int i = 0; heap.Count > 0; i++) res[i] = heap.Dequeue();
        return res;
    }
}
```

```java
class Solution {
    public int[][] kClosest(int[][] points, int k) {
        PriorityQueue<int[]> heap = new PriorityQueue<>(
            (a, b) -> Integer.compare(b[0] * b[0] + b[1] * b[1], a[0] * a[0] + a[1] * a[1]));
        for (int[] p : points) {
            heap.offer(p);
            if (heap.size() > k) heap.poll();
        }
        return heap.toArray(new int[0][]);
    }
}
```

```python
class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        heap = []                                  # (-dist, x, y): max-heap by distance
        for x, y in points:
            heapq.heappush(heap, (-(x * x + y * y), x, y))
            if len(heap) > k:
                heapq.heappop(heap)
        return [[x, y] for _, x, y in heap]
```

```cpp
class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
        // max-heap of {distance², index}: the farthest of the k closest sits on top
        priority_queue<pair<int, int>> heap;
        for (int i = 0; i < (int)points.size(); i++) {
            heap.push({points[i][0] * points[i][0] + points[i][1] * points[i][1], i});
            if ((int)heap.size() > k) heap.pop();
        }
        vector<vector<int>> res;
        while (!heap.empty()) { res.push_back(points[heap.top().second]); heap.pop(); }
        return res;
    }
};
```

### Dry run — `[[3,3],[5,-1],[-2,4]]`, k = 2
| point | dist² | heap (farthest first) | action |
|-------|-------|-----------------------|--------|
| [3,3] | 18 | 18 | push |
| [5,−1] | 26 | 26, 18 | push |
| [−2,4] | 20 | 26, 20, 18 → pop 26 | 20, 18 |

Result: **[3,3], [−2,4]**

### Complexity
- **Time:** O(n log k)
- **Space:** O(k)

## Explain
Give Approach 2: it's O(n log k) and works on a stream of points. Mention squared distances (no floating point), and that quickselect on distance gives O(n) average if all points are available up front.
