# 295. Find Median from Data Stream
note: Two heaps — a max-heap for the smaller half and a min-heap for the larger half, kept balanced; the median comes from their tops.
tags: Two Pointers, Design, Sorting, Heap (Priority Queue), Data Stream

## Problem
Design `MedianFinder`:
- `addNum(num)` adds an integer from a data stream;
- `findMedian()` returns the median of everything added so far: the middle value for an odd count, or the average of the two middle values for an even count.

## Examples
**Example 1**
```text
Input:  addNum(1), addNum(2), findMedian(), addNum(3), findMedian()
Output: null, null, 1.5, null, 2.0
```

**Example 2**
```text
Input:  addNum(-1), findMedian(), addNum(-2), findMedian(), addNum(-3), findMedian()
Output: null, -1.0, null, -1.5, null, -2.0
```

## Constraints
- −10^5 ≤ num ≤ 10^5
- `findMedian` is only called after at least one `addNum`.
- At most 5 × 10^4 calls in total.

## Follow-up
If all numbers are in [0, 100], how would you optimise? What if 99% of them are?

## Hint 1
Keeping a sorted list makes `findMedian` O(1), but inserting into the middle is O(n).

## Hint 2
The median only depends on the **largest of the smaller half** and the **smallest of the larger half**.

## Hint 3
Keep the smaller half in a max-heap and the larger half in a min-heap, with sizes equal or the max-heap one bigger. Insert by pushing through one heap into the other, then rebalance.

## Starter
```csharp
public class MedianFinder {

    public MedianFinder() {
        
    }

    public void AddNum(int num) {
        
    }

    public double FindMedian() {
        
    }
}
```

```java
class MedianFinder {

    public MedianFinder() {
        
    }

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

```cpp
class MedianFinder {
public:
    MedianFinder() {

    }
    void addNum(int num) {

    }
    double findMedian() {

    }
};
```

## Tests
- `(lambda m: [m.addNum(1), m.addNum(2), m.findMedian(), m.addNum(3), m.findMedian()])(MedianFinder())` => `[None, None, 1.5, None, 2.0]`
- `(lambda m: [m.addNum(-1), m.findMedian(), m.addNum(-2), m.findMedian(), m.addNum(-3), m.findMedian()])(MedianFinder())` => `[None, -1.0, None, -1.5, None, -2.0]`
- `(lambda m: [m.addNum(5), m.addNum(5), m.addNum(1), m.addNum(9), m.findMedian()])(MedianFinder())` => `[None, None, None, None, 5.0]`

## Understanding
Values arrive one by one, and the median can be asked for at any time. Two heaps keep exactly the two values the median depends on at their tops, with O(log n) work per insert.

## Approach 1: Keep a sorted list
```csharp
public class MedianFinder {
    private readonly List<int> a = new();
    public MedianFinder() { }
    public void AddNum(int num) {
        int i = a.BinarySearch(num);
        a.Insert(i < 0 ? ~i : i, num);
    }
    public double FindMedian() {
        int n = a.Count;
        return n % 2 == 1 ? a[n / 2] : (a[n / 2 - 1] + (double)a[n / 2]) / 2;
    }
}
```

```java
class MedianFinder {
    private final List<Integer> a = new ArrayList<>();
    public MedianFinder() { }
    public void addNum(int num) {
        int i = Collections.binarySearch(a, num);
        a.add(i < 0 ? -i - 1 : i, num);
    }
    public double findMedian() {
        int n = a.size();
        return n % 2 == 1 ? a.get(n / 2) : (a.get(n / 2 - 1) + (double) a.get(n / 2)) / 2;
    }
}
```

```python
class MedianFinder:
    def __init__(self):
        self.a = []

    def addNum(self, num: int) -> None:
        bisect.insort(self.a, num)

    def findMedian(self) -> float:
        a, n = self.a, len(self.a)
        return float(a[n // 2]) if n % 2 else (a[n // 2 - 1] + a[n // 2]) / 2
```

```cpp
class MedianFinder {
    vector<int> a;                                 // kept sorted
public:
    MedianFinder() {}
    void addNum(int num) { a.insert(lower_bound(a.begin(), a.end(), num), num); }
    double findMedian() {
        int n = a.size();
        return n % 2 == 1 ? a[n / 2] : (a[n / 2 - 1] + (double)a[n / 2]) / 2;
    }
};
```

### Complexity
- **Time:** O(n) per `addNum` (shifting), O(1) per `findMedian`.
- **Space:** O(n)

## Approach 2: Two heaps
### Algorithm
1. `low` = max-heap (smaller half), `high` = min-heap (larger half).
2. `addNum(x)`: push `x` into `low`; move `low`'s top into `high`; if `high` now has more elements than `low`, move `high`'s top back into `low`.
3. `findMedian`: if `low` is bigger, return its top; otherwise the average of both tops.

```csharp
public class MedianFinder {
    private readonly PriorityQueue<int, int> low = new(Comparer<int>.Create((a, b) => b.CompareTo(a)));
    private readonly PriorityQueue<int, int> high = new();
    public MedianFinder() { }
    public void AddNum(int num) {
        low.Enqueue(num, num);
        int t = low.Dequeue();
        high.Enqueue(t, t);
        if (high.Count > low.Count) { t = high.Dequeue(); low.Enqueue(t, t); }
    }
    public double FindMedian() =>
        low.Count > high.Count ? low.Peek() : (low.Peek() + (double)high.Peek()) / 2;
}
```

```java
class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> high = new PriorityQueue<>();
    public MedianFinder() { }
    public void addNum(int num) {
        low.offer(num);
        high.offer(low.poll());
        if (high.size() > low.size()) low.offer(high.poll());
    }
    public double findMedian() {
        return low.size() > high.size() ? low.peek() : (low.peek() + (double) high.peek()) / 2;
    }
}
```

```python
class MedianFinder:
    def __init__(self):
        self.low, self.high = [], []             # low: max-heap (negated), high: min-heap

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

```cpp
class MedianFinder {
    priority_queue<int> low;                                   // max-heap: smaller half
    priority_queue<int, vector<int>, greater<int>> high;       // min-heap: bigger half
public:
    MedianFinder() {}
    void addNum(int num) {
        low.push(num);
        high.push(low.top()); low.pop();           // keep every low ≤ every high
        if (high.size() > low.size()) { low.push(high.top()); high.pop(); }
    }
    double findMedian() {
        return low.size() > high.size() ? low.top() : (low.top() + (double)high.top()) / 2;
    }
};
```

### Dry run — add 1, 2, 3
| add | low (max-heap) | high (min-heap) | median |
|-----|----------------|-----------------|--------|
| 1 | 1 | — | 1 |
| 2 | 1 | 2 | (1 + 2) / 2 = **1.5** |
| 3 | 2, 1 | 3 | **2** |

### Complexity
- **Time:** O(log n) per `addNum`, O(1) per `findMedian`.
- **Space:** O(n)

## Explain
Give Approach 2 and state the two invariants: every value in `low` ≤ every value in `high`, and `low.size − high.size` is 0 or 1. Pushing through `low` into `high` keeps the first invariant automatically. Follow-up: with values in [0, 100], keep 101 counters and walk them to find the middle (O(100) per query); if only 99% are in range, add counters for "below" and "above" that range.
