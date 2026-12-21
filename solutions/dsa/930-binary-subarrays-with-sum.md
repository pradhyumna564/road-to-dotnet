# 930. Binary Subarrays With Sum
note: Same as Subarray Sum Equals K (prefix counts) — or, since values are 0/1, atMost(goal) − atMost(goal − 1) with a sliding window in O(1) space.
tags: Array, Hash Table, Prefix Sum, Sliding Window

## Problem
Given a binary array `nums` (0s and 1s) and an integer `goal`, return how many non-empty **contiguous** subarrays have a sum exactly equal to `goal`.

## Examples
**Example 1**
```text
Input:  nums = [1, 0, 1, 0, 1], goal = 2
Output: 4
```
[1,0,1] (0–2), [1,0,1,0] (0–3), [0,1,0,1] (1–4) and [1,0,1] (2–4).

**Example 2**
```text
Input:  nums = [0, 0, 0], goal = 0
Output: 6
```
All six subarrays contain only zeros.

## Constraints
- 1 ≤ nums.length ≤ 3 × 10^4
- nums[i] is 0 or 1
- 0 ≤ goal ≤ nums.length

## Hint 1
You've already solved the general version of this problem in this lesson. Which one?

## Hint 2
*Subarray Sum Equals K* works unchanged: a running sum plus a map of how often each prefix sum has appeared.

## Hint 3
For O(1) space: count the subarrays with sum **at most** `goal` using a sliding window (all values are ≥ 0, so a window works), then subtract the count for **at most** `goal − 1`.

## Starter
```csharp
public class Solution {
    public int NumSubarraysWithSum(int[] nums, int goal) {
        
    }
}
```

```java
class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) {
        
    }
}
```

```python
class Solution:
    def numSubarraysWithSum(self, nums: List[int], goal: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int numSubarraysWithSum(vector<int>& nums, int goal) {

    }
};
```

## Tests
- `Solution().numSubarraysWithSum([1, 0, 1, 0, 1], 2)` => `4`
- `Solution().numSubarraysWithSum([0, 0, 0], 0)` => `6`
- `Solution().numSubarraysWithSum([1, 1, 1], 3)` => `1`
- `Solution().numSubarraysWithSum([0, 1, 0], 1)` => `4`
- `Solution().numSubarraysWithSum([1, 1], 3)` => `0`

## Understanding
This problem connects two lessons. The prefix-sum solution is a direct copy of 560. Because the values are non-negative, a **sliding window** also works, but "sum exactly equal" isn't monotonic when zeros are involved, so you count "at most" twice and subtract. That **exactly(k) = atMost(k) − atMost(k − 1)** trick comes back in the Sliding window lesson.

## Approach 1: Prefix sum + hash map
### Intuition
This is 560 exactly. The prefix sum never exceeds n, so an array can stand in for the map.

```csharp
public class Solution {
    public int NumSubarraysWithSum(int[] nums, int goal) {
        var count = new int[nums.Length + 1];
        count[0] = 1;
        int s = 0, ans = 0;
        foreach (int x in nums) {
            s += x;
            if (s >= goal) ans += count[s - goal];
            count[s]++;
        }
        return ans;
    }
}
```

```java
class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) {
        int[] count = new int[nums.length + 1];
        count[0] = 1;
        int s = 0, ans = 0;
        for (int x : nums) {
            s += x;
            if (s >= goal) ans += count[s - goal];
            count[s]++;
        }
        return ans;
    }
}
```

```python
class Solution:
    def numSubarraysWithSum(self, nums: List[int], goal: int) -> int:
        count = Counter({0: 1})
        s = ans = 0
        for x in nums:
            s += x
            ans += count[s - goal]
            count[s] += 1
        return ans
```

```cpp
class Solution {
public:
    int numSubarraysWithSum(vector<int>& nums, int goal) {
        vector<int> count(nums.size() + 1, 0);
        count[0] = 1;
        int s = 0, ans = 0;
        for (int x : nums) {
            s += x;
            if (s >= goal) ans += count[s - goal];
            count[s]++;
        }
        return ans;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 2: atMost(goal) − atMost(goal − 1)
### Intuition
Counting windows whose sum is **at most** g is easy with two pointers. Grow the right end; while the sum exceeds g, shrink from the left. Every window ending at `r` and starting anywhere in `[l, r]` qualifies, which is `r − l + 1` subarrays. Subarrays with sum exactly g = (sum ≤ g) − (sum ≤ g − 1).

### Algorithm
1. `atMost(g)`: if g < 0, return 0. `l = 0`, `s = 0`, `res = 0`. For each `r`: `s += nums[r]`; while `s > g`: `s -= nums[l++]`; `res += r − l + 1`.
2. Return `atMost(goal) − atMost(goal − 1)`.

```csharp
public class Solution {
    public int NumSubarraysWithSum(int[] nums, int goal) => AtMost(nums, goal) - AtMost(nums, goal - 1);

    private static int AtMost(int[] nums, int g) {
        if (g < 0) return 0;
        int l = 0, s = 0, res = 0;
        for (int r = 0; r < nums.Length; r++) {
            s += nums[r];
            while (s > g) s -= nums[l++];
            res += r - l + 1;
        }
        return res;
    }
}
```

```java
class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) { return atMost(nums, goal) - atMost(nums, goal - 1); }

    private int atMost(int[] nums, int g) {
        if (g < 0) return 0;
        int l = 0, s = 0, res = 0;
        for (int r = 0; r < nums.length; r++) {
            s += nums[r];
            while (s > g) s -= nums[l++];
            res += r - l + 1;
        }
        return res;
    }
}
```

```python
class Solution:
    def numSubarraysWithSum(self, nums: List[int], goal: int) -> int:
        def at_most(g: int) -> int:
            if g < 0:
                return 0
            l = s = res = 0
            for r, x in enumerate(nums):
                s += x
                while s > g:
                    s -= nums[l]
                    l += 1
                res += r - l + 1
            return res
        return at_most(goal) - at_most(goal - 1)
```

```cpp
class Solution {
public:
    int numSubarraysWithSum(vector<int>& nums, int goal) { return atMost(nums, goal) - atMost(nums, goal - 1); }
private:
    int atMost(const vector<int>& nums, int g) {
        if (g < 0) return 0;
        int l = 0, s = 0, res = 0;
        for (int r = 0; r < (int)nums.size(); r++) {
            s += nums[r];
            while (s > g) s -= nums[l++];
            res += r - l + 1;
        }
        return res;
    }
};
```

### Dry run — `nums = [0, 1, 0]`, `goal = 1`
| | windows counted per r | total |
|---|---|---|
| atMost(1) | r=0: 1, r=1: 2, r=2: 3 | 6 |
| atMost(0) | r=0: 1, r=1: 0 (shrinks past the 1), r=2: 1 | 2 |
| answer | 6 − 2 | **4** |

### Complexity
- **Time:** O(n) — each pointer moves at most n times per call.
- **Space:** O(1)

## Explain
Both are O(n). Approach 1 is the general tool, and it handles negative numbers too. Approach 2 uses O(1) space but needs non-negative values. If an interviewer asks for constant space, Approach 2 is the answer, and the atMost subtraction trick is worth remembering on its own (see *Subarrays with K Different Integers*).
