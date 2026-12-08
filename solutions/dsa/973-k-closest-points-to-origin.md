# 973. K Closest Points to Origin
note: Keep a max-heap of size k keyed by squared distance; anything farther than the top gets dropped.

## Problem
Given points on a plane, return the k points closest to the origin (any order).

## Hint 1
You only need to compare distances, so skip the square root: x² + y² is enough.

## Hint 2
Sorting all points is O(n log n). Keeping just the best k so far is cheaper when k is small.

## Hint 3
Use a max-heap of size k: push each point; when the size exceeds k, pop the farthest. What remains are the k closest.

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

## Solution
```csharp
public class Solution {
    public int[][] KClosest(int[][] points, int k) {
        var heap = new PriorityQueue<int[], int>(Comparer<int>.Create((a, b) => b - a));   // farthest on top
        foreach (var p in points) {
            heap.Enqueue(p, p[0] * p[0] + p[1] * p[1]);
            if (heap.Count > k) heap.Dequeue();
        }
        var res = new int[k][];
        for (int i = 0; i < k; i++) res[i] = heap.Dequeue();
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
            heap.add(p);
            if (heap.size() > k) heap.poll();
        }
        return heap.toArray(new int[0][]);
    }
}
```

```python
class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        heap = []  # (-distance, x, y): farthest on top
        for x, y in points:
            heapq.heappush(heap, (-(x * x + y * y), x, y))
            if len(heap) > k:
                heapq.heappop(heap)
        return [[x, y] for _, x, y in heap]
```

## Explain
**Time** O(n log k), **space** O(k). Quickselect gives O(n) on average.
