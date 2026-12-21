# 215. Kth Largest Element in an Array
note: A size-k min-heap gives O(n log k); quickselect (random pivot, three-way partition) finds position n−k in O(n) on average.
tags: Array, Divide and Conquer, Sorting, Heap (Priority Queue), Quickselect

## Problem
Given an integer array `nums` and an integer `k`, return the **k-th largest** element: the element that would be at position k if the array were sorted in descending order. Duplicates count separately.

## Examples
**Example 1**
```text
Input:  nums = [3,2,1,5,6,4], k = 2
Output: 5
```

**Example 2**
```text
Input:  nums = [3,2,3,1,2,4,5,5,6], k = 4
Output: 4
```
Descending: 6, 5, 5, 4, … — the 4th is 4.

**Example 3**
```text
Input:  nums = [1], k = 1
Output: 1
```

## Constraints
- 1 ≤ k ≤ nums.length ≤ 10^5
- −10^4 ≤ nums[i] ≤ 10^4

## Follow-up
Can you do it without sorting the whole array?

## Hint 1
Sorting gives the answer at index `n − k` in ascending order. That's O(n log n).

## Hint 2
Keep only the k largest seen so far in a min-heap; its root is the answer. That's O(n log k).

## Hint 3
Quickselect: partition around a pivot like quick sort, but recurse only into the side that contains index `n − k`. A random pivot gives O(n) on average.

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

```cpp
class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().findKthLargest([3, 2, 1, 5, 6, 4], 2)` => `5`
- `Solution().findKthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)` => `4`
- `Solution().findKthLargest([1], 1)` => `1`
- `Solution().findKthLargest([2, 2, 2, 2], 2)` => `2`
- `Solution().findKthLargest([-1, -5, 0, 7, 3], 5)` => `-5`

## Understanding
You need one order statistic, not the full order. All three approaches are reasonable answers; they differ in time, memory and worst case. With many duplicates, plain two-way quickselect can degrade, which is why the three-way partition is used.

## Approach 1: Sort
```csharp
public class Solution {
    public int FindKthLargest(int[] nums, int k) {
        var a = (int[])nums.Clone();
        Array.Sort(a);
        return a[a.Length - k];
    }
}
```

```java
class Solution {
    public int findKthLargest(int[] nums, int k) {
        int[] a = nums.clone();
        Arrays.sort(a);
        return a[a.length - k];
    }
}
```

```python
class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        return sorted(nums)[-k]
```

```cpp
class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        vector<int> a = nums;
        sort(a.begin(), a.end());
        return a[a.size() - k];
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n) for the copy

## Approach 2: Min-heap of size k
```csharp
public class Solution {
    public int FindKthLargest(int[] nums, int k) {
        var heap = new PriorityQueue<int, int>();
        foreach (int x in nums) {
            heap.Enqueue(x, x);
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
        for (int x : nums) {
            heap.offer(x);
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
        for x in nums:
            heapq.heappush(heap, x)
            if len(heap) > k:
                heapq.heappop(heap)
        return heap[0]
```

```cpp
class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        priority_queue<int, vector<int>, greater<int>> heap;   // min-heap of the k largest
        for (int x : nums) {
            heap.push(x);
            if ((int)heap.size() > k) heap.pop();
        }
        return heap.top();
    }
};
```

### Complexity
- **Time:** O(n log k)
- **Space:** O(k)

## Approach 3: Quickselect
### Algorithm
1. `target = n − k` (its index in ascending order); `lo = 0`, `hi = n − 1`.
2. Pick a random pivot value `p`; three-way partition `[lo, hi]` into `< p` (ending before `lt`), `== p` (`lt..gt`), `> p` (after `gt`).
3. If `target < lt`: `hi = lt − 1`. If `target > gt`: `lo = gt + 1`. Otherwise return `p`.

```csharp
public class Solution {
    public int FindKthLargest(int[] nums, int k) {
        var a = (int[])nums.Clone();
        int target = a.Length - k, lo = 0, hi = a.Length - 1;
        while (true) {
            int p = a[Random.Shared.Next(lo, hi + 1)];
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (a[i] < p) { (a[lt], a[i]) = (a[i], a[lt]); lt++; i++; }
                else if (a[i] > p) { (a[gt], a[i]) = (a[i], a[gt]); gt--; }
                else i++;
            }
            if (target < lt) hi = lt - 1;
            else if (target > gt) lo = gt + 1;
            else return p;
        }
    }
}
```

```java
class Solution {
    public int findKthLargest(int[] nums, int k) {
        int[] a = nums.clone();
        Random rnd = new Random();
        int target = a.length - k, lo = 0, hi = a.length - 1;
        while (true) {
            int p = a[lo + rnd.nextInt(hi - lo + 1)];
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (a[i] < p) { int t = a[lt]; a[lt] = a[i]; a[i] = t; lt++; i++; }
                else if (a[i] > p) { int t = a[gt]; a[gt] = a[i]; a[i] = t; gt--; }
                else i++;
            }
            if (target < lt) hi = lt - 1;
            else if (target > gt) lo = gt + 1;
            else return p;
        }
    }
}
```

```python
class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        a = list(nums)
        target, lo, hi = len(a) - k, 0, len(a) - 1
        while True:
            p = a[random.randint(lo, hi)]
            lt, i, gt = lo, lo, hi
            while i <= gt:
                if a[i] < p:
                    a[lt], a[i] = a[i], a[lt]
                    lt += 1
                    i += 1
                elif a[i] > p:
                    a[gt], a[i] = a[i], a[gt]
                    gt -= 1
                else:
                    i += 1
            if target < lt:
                hi = lt - 1
            elif target > gt:
                lo = gt + 1
            else:
                return p
```

```cpp
class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        vector<int> a = nums;
        mt19937 rng(7);
        int target = a.size() - k, lo = 0, hi = (int)a.size() - 1;
        while (true) {                             // quickselect with a 3-way split
            int p = a[lo + rng() % (hi - lo + 1)];
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (a[i] < p) swap(a[lt++], a[i++]);
                else if (a[i] > p) swap(a[gt--], a[i]);
                else i++;
            }
            if (target < lt) hi = lt - 1;
            else if (target > gt) lo = gt + 1;
            else return p;
        }
        // (std::nth_element does this in one line)
    }
};
```

### Dry run — `[3,2,1,5,6,4]`, k = 2 → target index 4
| range | pivot | after partition | target 4 is in |
|-------|-------|-----------------|----------------|
| [0, 5] | 3 | 2 1 \| 3 \| 6 4 5 (equal block at 2) | right → [3, 5] |
| [3, 5] | 5 | 4 \| 5 \| 6 (equal block at 4) | the equal block → **5** |

(Pivots are random; this run shows one possible sequence.)

### Complexity
- **Time:** O(n) on average, O(n²) in the (very unlikely) worst case.
- **Space:** O(n) here for the copy; O(1) if you may modify the input.

## Explain
Discuss all three. The heap is the safe choice in an interview and works on streams. Quickselect is the asymptotically best on average; explain that it's quick sort recursing into only one side, so the work is n + n/2 + n/4 + … ≈ 2n.
