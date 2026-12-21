# 703. Kth Largest Element in a Stream
note: Keep a min-heap of the k largest values seen; its root is the k-th largest — push each new value and pop if the heap grows past k.
tags: Tree, Design, Binary Search Tree, Heap (Priority Queue), Binary Tree, Data Stream

## Problem
Design a class that tracks the **k-th largest** value in a stream of numbers:
- `KthLargest(k, nums)` starts with the numbers in `nums`;
- `add(val)` adds `val` to the stream and returns the current k-th largest value (counting duplicates).

## Examples
**Example 1**
```text
Input:  KthLargest(3, [4,5,8,2]), add(3), add(5), add(10), add(9), add(4)
Output: 4, 5, 5, 8, 8
```
After add(3), the values are 2,3,4,5,8 and the 3rd largest is 4. After add(5), they're 2,3,4,5,5,8 and the 3rd largest is 5.

**Example 2**
```text
Input:  KthLargest(1, []), add(-3), add(-2), add(-4), add(0), add(4)
Output: -3, -2, -2, 0, 4
```

## Constraints
- 0 ≤ nums.length ≤ 10^4, 1 ≤ k ≤ 10^4
- −10^4 ≤ values ≤ 10^4
- At most 10^4 calls to `add`; there are always at least k values when `add` returns.

## Hint 1
Only the k largest values can ever matter. Anything smaller than the current k-th largest will never be the answer again.

## Hint 2
Keep exactly the k largest values. Among those, you need fast access to the **smallest** one.

## Hint 3
A min-heap of size k: push the new value; if the size exceeds k, pop the minimum. The root is the answer.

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

```cpp
class KthLargest {
public:
    KthLargest(int k, vector<int>& nums) {

    }
    int add(int val) {

    }
};
```

## Tests
- `(lambda s: [s.add(3), s.add(5), s.add(10), s.add(9), s.add(4)])(KthLargest(3, [4, 5, 8, 2]))` => `[4, 5, 5, 8, 8]`
- `(lambda s: [s.add(-3), s.add(-2), s.add(-4), s.add(0), s.add(4)])(KthLargest(1, []))` => `[-3, -2, -2, 0, 4]`
- `(lambda s: [s.add(1), s.add(1), s.add(2)])(KthLargest(2, [1]))` => `[1, 1, 1]`

## Understanding
This is the streaming version of "k-th largest", so you can't sort once. A heap of size k gives O(log k) per `add` and O(k) memory, however long the stream gets. Note the direction: a **min**-heap holds the k **largest** values.

## Approach 1: Keep everything sorted
### Intuition
Keep all values in a sorted list; insert each new value at its position with binary search, and read the element at index `len − k`. Insertion shifts elements, so it's O(n) per `add`.

```csharp
public class KthLargest {
    private readonly int k;
    private readonly List<int> sorted;
    public KthLargest(int k, int[] nums) { this.k = k; sorted = nums.OrderBy(x => x).ToList(); }
    public int Add(int val) {
        int i = sorted.BinarySearch(val);
        sorted.Insert(i < 0 ? ~i : i, val);
        return sorted[sorted.Count - k];
    }
}
```

```java
class KthLargest {
    private final int k;
    private final List<Integer> sorted = new ArrayList<>();
    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) sorted.add(x);
        Collections.sort(sorted);
    }
    public int add(int val) {
        int i = Collections.binarySearch(sorted, val);
        sorted.add(i < 0 ? -i - 1 : i, val);
        return sorted.get(sorted.size() - k);
    }
}
```

```python
class KthLargest:
    def __init__(self, k: int, nums: List[int]):
        self.k, self.vals = k, sorted(nums)

    def add(self, val: int) -> int:
        bisect.insort(self.vals, val)
        return self.vals[-self.k]
```

```cpp
class KthLargest {
    int k;
    vector<int> sorted;                            // kept in ascending order
public:
    KthLargest(int k, vector<int>& nums) : k(k), sorted(nums) {
        sort(sorted.begin(), sorted.end());
    }
    int add(int val) {
        sorted.insert(lower_bound(sorted.begin(), sorted.end(), val), val);   // O(n) shift
        return sorted[sorted.size() - k];
    }
};
```

### Complexity
- **Time:** O(n) per `add` (the insertion shift).
- **Space:** O(n)

## Approach 2: Min-heap of size k
### Algorithm
1. Constructor: push every number, popping whenever the size exceeds k.
2. `add(val)`: push `val`; if the size exceeds k, pop; return the root.

```csharp
public class KthLargest {
    private readonly int k;
    private readonly PriorityQueue<int, int> heap = new();
    public KthLargest(int k, int[] nums) {
        this.k = k;
        foreach (int x in nums) Add(x);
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
        for (int x : nums) add(x);
    }
    public int add(int val) {
        heap.offer(val);
        if (heap.size() > k) heap.poll();
        return heap.peek();
    }
}
```

```python
class KthLargest:
    def __init__(self, k: int, nums: List[int]):
        self.k, self.heap = k, []
        for x in nums:
            self.add(x)

    def add(self, val: int) -> int:
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0]
```

```cpp
class KthLargest {
    int k;
    priority_queue<int, vector<int>, greater<int>> heap;   // min-heap of the k largest
public:
    KthLargest(int k, vector<int>& nums) : k(k) {
        for (int x : nums) add(x);
    }
    int add(int val) {
        heap.push(val);
        if ((int)heap.size() > k) heap.pop();
        return heap.top();                         // smallest of the k largest
    }
};
```

### Dry run — k = 3, start `[4,5,8,2]`
| step | heap (the k largest) | root |
|------|----------------------|------|
| build | 4 5 8 (2 popped) | 4 |
| add 3 | 3 pushed and popped → 4 5 8 | **4** |
| add 5 | 4 popped → 5 5 8 | **5** |
| add 10 | 5 popped → 5 8 10 | **5** |
| add 9 | 5 popped → 8 9 10 | **8** |
| add 4 | 4 pushed and popped | **8** |

### Complexity
- **Time:** O(n log k) to build, O(log k) per `add`.
- **Space:** O(k)

## Explain
Give Approach 2 and explain the direction: the heap's root is the smallest of the top k, which is exactly the k-th largest, and it's the first to be evicted when something bigger arrives. This is the general "top k over a stream" template.
