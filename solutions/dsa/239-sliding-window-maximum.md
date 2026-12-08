# 239. Sliding Window Maximum
note: Keep a deque of indices with decreasing values; the front is always the window's maximum.

## Problem
Slide a window of size k across the array one step at a time and report the largest value inside the window at every position.

## Hint 1
Recomputing the max of each window is O(n·k). Which elements can never be the maximum again?

## Hint 2
If a newer element is bigger than an older one, the older one is useless for every future window. Throw it away.

## Hint 3
Keep a deque of indices whose values decrease from front to back. Pop smaller values from the back when adding; pop the front when it leaves the window. The front is the answer.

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

## Solution
```csharp
public class Solution {
    public int[] MaxSlidingWindow(int[] nums, int k) {
        var dq = new LinkedList<int>();   // indices, values decreasing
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
        Deque<Integer> dq = new ArrayDeque<>();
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
        dq, res = deque(), []  # dq holds indices, values decreasing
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

## Explain
**Time** O(n) — each index is pushed and popped at most once. **Space** O(k) for the deque. This "monotonic deque" pattern shows up in many window problems.
