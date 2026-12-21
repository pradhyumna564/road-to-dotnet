# 239. Sliding Window Maximum
note: Monotonic deque of indexes with decreasing values; pop smaller values from the back, expired indexes from the front; the front is the max.
tags: Array, Queue, Sliding Window, Heap (Priority Queue), Monotonic Queue

## Problem
Given an integer array `nums` and a window size `k`, slide the window from the left end to the right end one step at a time. Return an array with the **largest value inside the window** at each position (there are `n − k + 1` windows).

## Examples
**Example 1**
```text
Input:  nums = [4, 2, 12, 3, 8, 1, 7], k = 3
Output: [12, 12, 12, 8, 8]
```
Windows: [4,2,12] → 12, [2,12,3] → 12, [12,3,8] → 12, [3,8,1] → 8, [8,1,7] → 8.

**Example 2**
```text
Input:  nums = [5], k = 1
Output: [5]
```

**Example 3**
```text
Input:  nums = [9, 8, 7, 6], k = 2
Output: [9, 8, 7]
```

## Constraints
- 1 ≤ nums.length ≤ 10^5
- −10^4 ≤ nums[i] ≤ 10^4
- 1 ≤ k ≤ nums.length

## Hint 1
Recomputing the max of every window is O(n·k). When a new element enters, which older elements can **never** be a window's maximum again?

## Hint 2
If a newer element is at least as big as an older one, the older one is useless for every future window: it leaves sooner and is no bigger. Throw it away.

## Hint 3
Keep a deque of indexes whose values decrease from front to back. When adding `i`, pop smaller-or-equal values from the back. Pop the front once it falls out of the window (`front ≤ i − k`). The front is the answer.

## Starter
```csharp
public class Solution {
    public int[] MaxSlidingWindow(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().maxSlidingWindow([4, 2, 12, 3, 8, 1, 7], 3)` => `[12, 12, 12, 8, 8]`
- `Solution().maxSlidingWindow([5], 1)` => `[5]`
- `Solution().maxSlidingWindow([9, 8, 7, 6], 2)` => `[9, 8, 7]`
- `Solution().maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3)` => `[3, 3, 5, 5, 6, 7]`
- `Solution().maxSlidingWindow([2, 2, 2], 2)` => `[2, 2]`
- `Solution().maxSlidingWindow([1, 2, 3], 3)` => `[3]`

## Understanding
A sum can be updated in O(1) when the window slides (add one, subtract one), but a **max** can't: when the max leaves, you don't know the next biggest. So you need a structure that remembers the "candidates" in order. A heap works (O(n log n)). The monotonic deque is better: it keeps only the elements that could still become a maximum, and they're already sorted.

## Approach 1: Scan every window
```csharp
public class Solution {
    public int[] MaxSlidingWindow(int[] nums, int k) {
        var res = new int[nums.Length - k + 1];
        for (int i = 0; i + k <= nums.Length; i++) {
            int m = nums[i];
            for (int j = i + 1; j < i + k; j++) m = Math.Max(m, nums[j]);
            res[i] = m;
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int[] res = new int[nums.length - k + 1];
        for (int i = 0; i + k <= nums.length; i++) {
            int m = nums[i];
            for (int j = i + 1; j < i + k; j++) m = Math.max(m, nums[j]);
            res[i] = m;
        }
        return res;
    }
}
```

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        return [max(nums[i:i + k]) for i in range(len(nums) - k + 1)]
```

```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        vector<int> res;
        for (int i = 0; i + k <= (int)nums.size(); i++)
            res.push_back(*max_element(nums.begin() + i, nums.begin() + i + k));
        return res;
    }
};
```

### Complexity
- **Time:** O(n · k)
- **Space:** O(1) besides the output

## Approach 2: Max-heap with lazy removal
### Intuition
Push `(value, index)` into a max-heap. Before reading the top, pop entries whose index has left the window. Stale entries deeper in the heap don't matter until they reach the top.

```csharp
public class Solution {
    public int[] MaxSlidingWindow(int[] nums, int k) {
        var pq = new PriorityQueue<int, int>();          // element = index, priority = -value
        var res = new int[nums.Length - k + 1];
        for (int i = 0; i < nums.Length; i++) {
            pq.Enqueue(i, -nums[i]);
            if (i >= k - 1) {
                while (pq.Peek() <= i - k) pq.Dequeue();
                res[i - k + 1] = nums[pq.Peek()];
            }
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> b[0] - a[0]);
        int[] res = new int[nums.length - k + 1];
        for (int i = 0; i < nums.length; i++) {
            pq.offer(new int[]{nums[i], i});
            if (i >= k - 1) {
                while (pq.peek()[1] <= i - k) pq.poll();
                res[i - k + 1] = pq.peek()[0];
            }
        }
        return res;
    }
}
```

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        heap, res = [], []
        for i, x in enumerate(nums):
            heapq.heappush(heap, (-x, i))
            if i >= k - 1:
                while heap[0][1] <= i - k:
                    heapq.heappop(heap)
                res.append(-heap[0][0])
        return res
```

```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        priority_queue<pair<int, int>> pq;         // {value, index}: max-heap by value
        vector<int> res;
        for (int i = 0; i < (int)nums.size(); i++) {
            pq.push({nums[i], i});
            if (i >= k - 1) {
                while (pq.top().second <= i - k) pq.pop();   // drop maxes that left the window
                res.push_back(pq.top().first);
            }
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n) — stale entries can pile up.

## Approach 3: Monotonic deque
### Algorithm
1. The deque holds indexes; their values strictly decrease from front to back.
2. For each `i`: while the back's value `≤ nums[i]`, pop the back. Push `i`.
3. If the front `≤ i − k`, pop the front (it has left the window).
4. If `i ≥ k − 1`, the answer for this window is `nums[front]`.

```csharp
public class Solution {
    public int[] MaxSlidingWindow(int[] nums, int k) {
        var dq = new LinkedList<int>();                  // indexes, values decreasing
        var res = new int[nums.Length - k + 1];
        for (int i = 0; i < nums.Length; i++) {
            while (dq.Count > 0 && nums[dq.Last.Value] <= nums[i]) dq.RemoveLast();
            dq.AddLast(i);
            if (dq.First.Value <= i - k) dq.RemoveFirst();
            if (i >= k - 1) res[i - k + 1] = nums[dq.First.Value];
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        Deque<Integer> dq = new ArrayDeque<>();          // indexes, values decreasing
        int[] res = new int[nums.length - k + 1];
        for (int i = 0; i < nums.length; i++) {
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
            dq.addLast(i);
            if (dq.peekFirst() <= i - k) dq.pollFirst();
            if (i >= k - 1) res[i - k + 1] = nums[dq.peekFirst()];
        }
        return res;
    }
}
```

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        dq, res = deque(), []                            # indexes, values decreasing
        for i, x in enumerate(nums):
            while dq and nums[dq[-1]] <= x:
                dq.pop()
            dq.append(i)
            if dq[0] <= i - k:
                dq.popleft()
            if i >= k - 1:
                res.append(nums[dq[0]])
        return res
```

```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque<int> dq;                             // indexes, values decreasing
        vector<int> res;
        for (int i = 0; i < (int)nums.size(); i++) {
            while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
            dq.push_back(i);
            if (dq.front() <= i - k) dq.pop_front();
            if (i >= k - 1) res.push_back(nums[dq.front()]);
        }
        return res;
    }
};
```

### Dry run — `nums = [4, 2, 12, 3, 8, 1, 7]`, `k = 3`
| i | x | pop back | pop front | deque (values) | output |
|---|---|----------|-----------|----------------|--------|
| 0 | 4 | | | [4] | |
| 1 | 2 | | | [4, 2] | |
| 2 | 12 | 2, 4 | | [12] | 12 |
| 3 | 3 | | | [12, 3] | 12 |
| 4 | 8 | 3 | | [12, 8] | 12 |
| 5 | 1 | | 12 (index 2 ≤ 2) | [8, 1] | 8 |
| 6 | 7 | 1 | | [8, 7] | 8 |

### Complexity
- **Time:** O(n) — each index is pushed once and popped at most once.
- **Space:** O(k) for the deque.

## Explain
Approach 3 is the expected answer; mention the heap as the "first idea" if you like. Store **indexes**, not values, so you can tell when the front has expired. The same monotonic deque solves *Shortest Subarray with Sum at Least K* (862) and *Constrained Subsequence Sum* (1425). You'll see the monotonic *stack*, its sibling, in the Stack lesson.
