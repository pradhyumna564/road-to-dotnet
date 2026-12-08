# 1046. Last Stone Weight
note: Max-heap: repeatedly take the two heaviest stones and push back their difference if it isn't zero.

## Problem
Repeatedly smash the two heaviest stones together: equal stones both vanish, otherwise the lighter one vanishes and the heavier loses that much weight. Return the weight of the last stone, or 0 if none remain.

## Hint 1
Each round needs the two largest values — a max-heap gives them in O(log n).

## Hint 2
Pop two, and if they differ push back the difference.

## Hint 3
Python's heapq is a min-heap: store negated weights to simulate a max-heap.

## Starter
```csharp
public class Solution {
    public int LastStoneWeight(int[] stones) {
        
    }
}
```

```java
class Solution {
    public int lastStoneWeight(int[] stones) {
        
    }
}
```

```python
class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int LastStoneWeight(int[] stones) {
        var heap = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b - a));   // max-heap
        foreach (var s in stones) heap.Enqueue(s, s);
        while (heap.Count > 1) {
            int y = heap.Dequeue(), x = heap.Dequeue();
            if (y != x) heap.Enqueue(y - x, y - x);
        }
        return heap.Count == 0 ? 0 : heap.Peek();
    }
}
```

```java
class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
        for (int s : stones) heap.add(s);
        while (heap.size() > 1) {
            int y = heap.poll(), x = heap.poll();
            if (y != x) heap.add(y - x);
        }
        return heap.isEmpty() ? 0 : heap.peek();
    }
}
```

```python
class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        heap = [-s for s in stones]  # negate for a max-heap
        heapq.heapify(heap)
        while len(heap) > 1:
            y, x = -heapq.heappop(heap), -heapq.heappop(heap)
            if y != x:
                heapq.heappush(heap, -(y - x))
        return -heap[0] if heap else 0
```

## Explain
**Time** O(n log n), **space** O(n).
