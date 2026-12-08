# 215. Kth Largest Element in an Array
note: Min-heap of size k over the array; after one pass its top is the k-th largest.

## Problem
Return the k-th largest element of an unsorted array (by sorted position, so duplicates count separately). Try to beat a full sort.

## Hint 1
Sorting is O(n log n). You only care about the top k values.

## Hint 2
A min-heap holding the k largest values seen so far has the k-th largest at its top.

## Hint 3
Push every number; whenever the heap holds more than k, pop the smallest. Quickselect is the O(n)-average alternative.

## Starter
```csharp
public class Solution {
    public int FindKthLargest(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int findKthLargest(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int FindKthLargest(int[] nums, int k) {
        var heap = new PriorityQueue<int, int>();
        foreach (var n in nums) {
            heap.Enqueue(n, n);
            if (heap.Count > k) heap.Dequeue();
        }
        return heap.Peek();
    }
}
```

```java
class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int n : nums) {
            heap.add(n);
            if (heap.size() > k) heap.poll();
        }
        return heap.peek();
    }
}
```

```python
class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        heap = []
        for n in nums:
            heapq.heappush(heap, n)
            if len(heap) > k:
                heapq.heappop(heap)
        return heap[0]
```

## Explain
**Time** O(n log k), **space** O(k).
