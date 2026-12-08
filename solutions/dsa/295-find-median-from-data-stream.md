# 295. Find Median from Data Stream
note: Two heaps: a max-heap for the smaller half and a min-heap for the larger half, kept balanced in size.

## Problem
Design a structure that accepts numbers one at a time and can report the median of everything added so far at any moment.

## Hint 1
Re-sorting after every insert is too slow. The median only depends on the middle of the data.

## Hint 2
Split the numbers into a lower half and an upper half. You need the largest of the lower half and the smallest of the upper half — two heaps.

## Hint 3
Always push into the lower (max) heap, move its top to the upper (min) heap, then if upper is bigger move its top back. The lower heap ends up equal or one larger.

## Starter
```csharp
public class MedianFinder {
    public MedianFinder() { }

    public void AddNum(int num) {
        
    }

    public double FindMedian() {
        
    }
}
```

```java
class MedianFinder {
    public MedianFinder() { }

    public void addNum(int num) {
        
    }

    public double findMedian() {
        
    }
}
```

```python
class MedianFinder:
    def __init__(self):
        pass

    def addNum(self, num: int) -> None:
        pass

    def findMedian(self) -> float:
        pass
```

## Solution
```csharp
public class MedianFinder {
    private readonly PriorityQueue<int, int> low = new(Comparer<int>.Create((a, b) => b.CompareTo(a)));   // max-heap
    private readonly PriorityQueue<int, int> high = new();                                                // min-heap

    public MedianFinder() { }

    public void AddNum(int num) {
        low.Enqueue(num, num);
        int top = low.Dequeue();
        high.Enqueue(top, top);
        if (high.Count > low.Count) { int x = high.Dequeue(); low.Enqueue(x, x); }
    }

    public double FindMedian() {
        return low.Count > high.Count ? low.Peek() : (low.Peek() + (double)high.Peek()) / 2;
    }
}
```

```java
class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> high = new PriorityQueue<>();

    public MedianFinder() { }

    public void addNum(int num) {
        low.add(num);
        high.add(low.poll());
        if (high.size() > low.size()) low.add(high.poll());
    }

    public double findMedian() {
        return low.size() > high.size() ? low.peek() : (low.peek() + (double) high.peek()) / 2;
    }
}
```

```python
class MedianFinder:
    def __init__(self):
        self.low = []   # max-heap (negated values)
        self.high = []  # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self) -> float:
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2
```

## Explain
**addNum** O(log n), **findMedian** O(1), **space** O(n).
