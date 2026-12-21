# 209. Minimum Size Subarray Sum
note: Shortest window: grow r until sum ≥ target, then shrink l while it still holds, recording the length each time.
tags: Array, Sliding Window, Binary Search, Prefix Sum

## Problem
Given an array of **positive** integers `nums` and a positive integer `target`, return the length of the shortest contiguous subarray whose sum is **at least** `target`. If no subarray reaches the target, return `0`.

## Examples
**Example 1**
```text
Input:  target = 8, nums = [3, 1, 4, 2, 5]
Output: 3
```
[3, 1, 4] sums to 8. No two neighbours reach 8; the best pair is 2 + 5 = 7.

**Example 2**
```text
Input:  target = 7, nums = [2, 3, 1, 2, 4, 3]
Output: 2
```
[4, 3] sums to 7.

**Example 3**
```text
Input:  target = 11, nums = [1, 1, 1, 1, 1]
Output: 0
```
Even the whole array only sums to 5.

## Constraints
- 1 ≤ target ≤ 10^9
- 1 ≤ nums.length ≤ 10^5
- 1 ≤ nums[i] ≤ 10^4

## Follow-up
After the O(n) solution, try an O(n log n) one.

## Hint 1
All the numbers are positive. What happens to a window's sum when you add an element, or remove one?

## Hint 2
Adding always raises the sum and removing always lowers it. Once a window reaches the target, the only way to find a shorter one ending at the same `r` is to move `l` forward.

## Hint 3
For each `r`: add `nums[r]`, then while `sum ≥ target`, record `r − l + 1`, subtract `nums[l]` and do `l++`.

## Starter
```csharp
public class Solution {
    public int MinSubArrayLen(int target, int[] nums) {
        
    }
}
```

```java
class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        
    }
}
```

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {

    }
};
```

## Tests
- `Solution().minSubArrayLen(8, [3, 1, 4, 2, 5])` => `3`
- `Solution().minSubArrayLen(7, [2, 3, 1, 2, 4, 3])` => `2`
- `Solution().minSubArrayLen(11, [1, 1, 1, 1, 1])` => `0`
- `Solution().minSubArrayLen(4, [1, 4, 4])` => `1`
- `Solution().minSubArrayLen(15, [5, 1, 3, 5, 10, 7, 4, 9, 2, 8])` => `2`

## Understanding
This is the "shortest valid window" template. It works because the numbers are **positive**, which makes the condition monotonic: a valid window stays valid when it grows, and an invalid one stays invalid when it shrinks. With negative numbers you'd need prefix sums plus a monotonic deque (LeetCode 862).

## Approach 1: Every start, extend until it's enough
```csharp
public class Solution {
    public int MinSubArrayLen(int target, int[] nums) {
        int best = int.MaxValue;
        for (int i = 0; i < nums.Length; i++) {
            long sum = 0;
            for (int j = i; j < nums.Length; j++) {
                sum += nums[j];
                if (sum >= target) { best = Math.Min(best, j - i + 1); break; }
            }
        }
        return best == int.MaxValue ? 0 : best;
    }
}
```

```java
class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int best = Integer.MAX_VALUE;
        for (int i = 0; i < nums.length; i++) {
            long sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum >= target) { best = Math.min(best, j - i + 1); break; }
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }
}
```

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        best = float("inf")
        for i in range(len(nums)):
            s = 0
            for j in range(i, len(nums)):
                s += nums[j]
                if s >= target:
                    best = min(best, j - i + 1)
                    break
        return 0 if best == float("inf") else best
```

```cpp
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int best = INT_MAX, n = nums.size();
        for (int i = 0; i < n; i++) {
            long long sum = 0;
            for (int j = i; j < n; j++) {
                sum += nums[j];
                if (sum >= target) { best = min(best, j - i + 1); break; }
            }
        }
        return best == INT_MAX ? 0 : best;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Prefix sums + binary search
### Intuition
Prefix sums of positive numbers are strictly increasing. For each start `i`, binary-search for the first `j` where `prefix[j] ≥ prefix[i] + target`.

```csharp
public class Solution {
    public int MinSubArrayLen(int target, int[] nums) {
        int n = nums.Length, best = int.MaxValue;
        var prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
        for (int i = 0; i < n; i++) {
            int j = Array.BinarySearch(prefix, prefix[i] + target);
            if (j < 0) j = ~j;                   // first index ≥ the value
            if (j <= n) best = Math.Min(best, j - i);
        }
        return best == int.MaxValue ? 0 : best;
    }
}
```

```java
class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int n = nums.length, best = Integer.MAX_VALUE;
        long[] prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
        for (int i = 0; i < n; i++) {
            int j = Arrays.binarySearch(prefix, prefix[i] + target);
            if (j < 0) j = -j - 1;               // first index ≥ the value
            if (j <= n) best = Math.min(best, j - i);
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }
}
```

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        prefix = list(itertools.accumulate(nums, initial=0))
        best = float("inf")
        for i in range(len(nums)):
            j = bisect.bisect_left(prefix, prefix[i] + target)
            if j <= len(nums):
                best = min(best, j - i)
        return 0 if best == float("inf") else best
```

```cpp
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int n = nums.size(), best = INT_MAX;
        vector<long long> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
        for (int i = 0; i < n; i++) {
            // first index j with prefix[j] >= prefix[i] + target
            int j = lower_bound(prefix.begin(), prefix.end(), prefix[i] + target) - prefix.begin();
            if (j <= n) best = min(best, j - i);
        }
        return best == INT_MAX ? 0 : best;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n)

## Approach 3: Sliding window
### Algorithm
1. `l = 0`, `sum = 0`, `best = ∞`.
2. For each `r`: `sum += nums[r]`; while `sum ≥ target`: `best = min(best, r − l + 1)`, `sum −= nums[l]`, `l++`.
3. Return `best`, or 0 if it was never set.

```csharp
public class Solution {
    public int MinSubArrayLen(int target, int[] nums) {
        int l = 0, sum = 0, best = int.MaxValue;
        for (int r = 0; r < nums.Length; r++) {
            sum += nums[r];
            while (sum >= target) {
                best = Math.Min(best, r - l + 1);
                sum -= nums[l++];
            }
        }
        return best == int.MaxValue ? 0 : best;
    }
}
```

```java
class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int l = 0, sum = 0, best = Integer.MAX_VALUE;
        for (int r = 0; r < nums.length; r++) {
            sum += nums[r];
            while (sum >= target) {
                best = Math.min(best, r - l + 1);
                sum -= nums[l++];
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }
}
```

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        l = s = 0
        best = float("inf")
        for r, x in enumerate(nums):
            s += x
            while s >= target:
                best = min(best, r - l + 1)
                s -= nums[l]
                l += 1
        return 0 if best == float("inf") else best
```

```cpp
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int l = 0, sum = 0, best = INT_MAX;
        for (int r = 0; r < (int)nums.size(); r++) {
            sum += nums[r];
            while (sum >= target) {                // valid: try to shrink
                best = min(best, r - l + 1);
                sum -= nums[l++];
            }
        }
        return best == INT_MAX ? 0 : best;
    }
};
```

### Dry run — `target = 7`, `nums = [2, 3, 1, 2, 4, 3]`
| r | sum after add | shrinking (record → drop) | best |
|---|---------------|----------------------------|------|
| 0–2 | 2, 5, 6 | — | ∞ |
| 3 | 8 | record 4 → drop 2 (sum 6) | 4 |
| 4 | 10 | record 4 → drop 3 (7) → record 3 → drop 1 (6) | 3 |
| 5 | 9 | record 3 → drop 2 (7) → record **2** → drop 4 (3) | **2** |

### Complexity
- **Time:** O(n) — `l` and `r` each move at most n times.
- **Space:** O(1)

## Explain
Approach 3 is optimal, and Approach 2 answers the O(n log n) follow-up. Remember the recording position for "shortest": **inside** the shrink loop, before you drop `nums[l]`. The sum fits in an `int` (at most 10^5 × 10^4 = 10^9).
