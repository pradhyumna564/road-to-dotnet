# 703. Kth Largest Element in a Stream
note: Keep a min-heap of the k largest values; its top is the k-th largest.

## Problem
Build a class that receives a stream of numbers and, after each new number, reports the k-th largest value seen so far.

## Hint 1
You never need values smaller than the current k-th largest again.

## Hint 2
Keep only the k largest values. Which of them is the k-th largest? The smallest one among them.

## Hint 3
A min-heap of size k: push the new value, and if the heap grows past k, pop the smallest. The top is the answer.

## Starter
```csharp
public class KthLargest {
    public KthLargest(int k, int[] nums) {
        
    }

    public int Add(int val) {
        
    }
}
```

```java
class KthLargest {
    public KthLargest(int k, int[] nums) {
        
    }

    public int add(int val) {
        
    }
}
```

```python
class KthLargest:
    def __init__(self, k: int, nums: List[int]):
        pass

    def add(self, val: int) -> int:
        pass
```

## Solution
```csharp
public class KthLargest {
    private readonly int k;
    private readonly PriorityQueue<int, int> heap = new();   // min-heap of the k largest

    public KthLargest(int k, int[] nums) {
        this.k = k;
        foreach (var n in nums) Add(n);
    }

    public int Add(int val) {
        heap.Enqueue(val, val);
        if (heap.Count > k) heap.Dequeue();
        return heap.Peek();
    }
}
```

```java
class KthLargest {
    private final int k;
    private final PriorityQueue<Integer> heap = new PriorityQueue<>();

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int n : nums) add(n);
    }

    public int add(int val) {
        heap.add(val);
        if (heap.size() > k) heap.poll();
        return heap.peek();
    }
}
```

```python
class KthLargest:
    def __init__(self, k: int, nums: List[int]):
        self.k = k
        self.heap = []
        for n in nums:
            self.add(n)

    def add(self, val: int) -> int:
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0]
```

## Explain
**Time** O(log k) per add, **space** O(k).
