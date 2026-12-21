# 1004. Max Consecutive Ones III
note: Rephrase as "longest window containing at most k zeros" — extend r, count zeros, shrink l while zeros > k.
tags: Array, Sliding Window, Prefix Sum

## Problem
Given a binary array `nums` and an integer `k`, you may flip **at most `k`** zeros into ones. Return the length of the longest run of consecutive 1s you can get.

## Examples
**Example 1**
```text
Input:  nums = [1, 0, 1, 1, 0, 0, 1], k = 1
Output: 4
```
Flip the zero at index 1 to get 1, 1, 1, 1 (indexes 0–3).

**Example 2**
```text
Input:  nums = [0, 0, 1, 1, 0, 1, 1, 0], k = 2
Output: 6
```
Flip the zeros at indexes 1 and 4 to get indexes 1–6 as six 1s.

**Example 3**
```text
Input:  nums = [1, 1, 1], k = 0
Output: 3
```

## Constraints
- 1 ≤ nums.length ≤ 10^5
- nums[i] is 0 or 1
- 0 ≤ k ≤ nums.length

## Hint 1
Don't think about *which* zeros to flip. After flipping, a run of 1s is some subarray. What must be true about that subarray?

## Hint 2
A subarray can become all 1s exactly when it contains **at most k zeros**. So find the longest such subarray.

## Hint 3
Sliding window: grow `r`, count zeros inside, and while the count is above `k` move `l` forward (decrementing the count when a zero leaves).

## Starter
```csharp
public class Solution {
    public int LongestOnes(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int longestOnes(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def longestOnes(self, nums: List[int], k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().longestOnes([1, 0, 1, 1, 0, 0, 1], 1)` => `4`
- `Solution().longestOnes([0, 0, 1, 1, 0, 1, 1, 0], 2)` => `6`
- `Solution().longestOnes([1, 1, 1], 0)` => `3`
- `Solution().longestOnes([0, 0, 0], 0)` => `0`
- `Solution().longestOnes([0, 0, 0], 5)` => `3`

## Understanding
The useful step is the **rephrasing**. "Flip at most k zeros" sounds like a choice problem, but any window with at most k zeros can be made all 1s, so the task is just "longest window with zeros ≤ k". The constraint is monotonic: growing the window can only add zeros. That's exactly when a sliding window works.

## Approach 1: Every start, extend
```csharp
public class Solution {
    public int LongestOnes(int[] nums, int k) {
        int best = 0;
        for (int i = 0; i < nums.Length; i++) {
            int zeros = 0, j = i;
            while (j < nums.Length && zeros + (nums[j] == 0 ? 1 : 0) <= k) { zeros += nums[j] == 0 ? 1 : 0; j++; }
            best = Math.Max(best, j - i);
        }
        return best;
    }
}
```

```java
class Solution {
    public int longestOnes(int[] nums, int k) {
        int best = 0;
        for (int i = 0; i < nums.length; i++) {
            int zeros = 0, j = i;
            while (j < nums.length && zeros + (nums[j] == 0 ? 1 : 0) <= k) { zeros += nums[j] == 0 ? 1 : 0; j++; }
            best = Math.max(best, j - i);
        }
        return best;
    }
}
```

```python
class Solution:
    def longestOnes(self, nums: List[int], k: int) -> int:
        best = 0
        for i in range(len(nums)):
            zeros, j = 0, i
            while j < len(nums) and zeros + (nums[j] == 0) <= k:
                zeros += nums[j] == 0
                j += 1
            best = max(best, j - i)
        return best
```

```cpp
class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {
        int best = 0, n = nums.size();
        for (int i = 0; i < n; i++) {
            int zeros = 0, j = i;
            while (j < n && zeros + (nums[j] == 0 ? 1 : 0) <= k) { zeros += nums[j] == 0 ? 1 : 0; j++; }
            best = max(best, j - i);
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Sliding window with a zero count
### Algorithm
1. `l = 0`, `zeros = 0`, `best = 0`.
2. For each `r`: if `nums[r] == 0`, then `zeros++`. While `zeros > k`: if `nums[l] == 0`, then `zeros--`; then `l++`. Set `best = max(best, r − l + 1)`.

```csharp
public class Solution {
    public int LongestOnes(int[] nums, int k) {
        int l = 0, zeros = 0, best = 0;
        for (int r = 0; r < nums.Length; r++) {
            if (nums[r] == 0) zeros++;
            while (zeros > k) { if (nums[l] == 0) zeros--; l++; }
            best = Math.Max(best, r - l + 1);
        }
        return best;
    }
}
```

```java
class Solution {
    public int longestOnes(int[] nums, int k) {
        int l = 0, zeros = 0, best = 0;
        for (int r = 0; r < nums.length; r++) {
            if (nums[r] == 0) zeros++;
            while (zeros > k) { if (nums[l] == 0) zeros--; l++; }
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def longestOnes(self, nums: List[int], k: int) -> int:
        l = zeros = best = 0
        for r, x in enumerate(nums):
            if x == 0:
                zeros += 1
            while zeros > k:
                if nums[l] == 0:
                    zeros -= 1
                l += 1
            best = max(best, r - l + 1)
        return best
```

```cpp
class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {
        int l = 0, zeros = 0, best = 0;
        for (int r = 0; r < (int)nums.size(); r++) {
            if (nums[r] == 0) zeros++;
            while (zeros > k) { if (nums[l] == 0) zeros--; l++; }
            best = max(best, r - l + 1);
        }
        return best;
    }
};
```

### Dry run — `nums = [1, 0, 1, 1, 0, 0, 1]`, `k = 1`
| r | x | zeros | shrink? | l | length | best |
|---|---|-------|---------|---|--------|------|
| 0 | 1 | 0 | | 0 | 1 | 1 |
| 1 | 0 | 1 | | 0 | 2 | 2 |
| 2 | 1 | 1 | | 0 | 3 | 3 |
| 3 | 1 | 1 | | 0 | 4 | **4** |
| 4 | 0 | 2 | drop 1,0 → zeros 1 | 2 | 3 | 4 |
| 5 | 0 | 2 | drop 1,1,0 → zeros 1 | 5 | 1 | 4 |
| 6 | 1 | 1 | | 5 | 2 | 4 |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Approach 2 is the "longest window" template with the simplest possible state, a single counter. The same reasoning solves *Longest Subarray of 1s After Deleting One Element* (k = 1, minus one for the deletion) and *Max Consecutive Ones II*.
