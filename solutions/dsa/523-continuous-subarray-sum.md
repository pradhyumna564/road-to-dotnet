# 523. Continuous Subarray Sum
note: Store the FIRST index where each prefix remainder (mod k) appears, seeded {0: −1}; a repeat at least 2 positions later means a good subarray.
tags: Array, Hash Table, Prefix Sum, Math

## Problem
Given an integer array `nums` and an integer `k`, return `true` if there is a contiguous subarray of **length at least 2** whose sum is a multiple of `k` (0 counts as a multiple of every `k`). Otherwise return `false`.

## Examples
**Example 1**
```text
Input:  nums = [5, 2, 4, 1], k = 6
Output: true
```
[2, 4] sums to 6.

**Example 2**
```text
Input:  nums = [5, 2, 4, 1], k = 13
Output: false
```
The sums of length ≥ 2 are 7, 6, 5, 11, 7 and 12. None is a multiple of 13.

**Example 3**
```text
Input:  nums = [3, 0], k = 5
Output: false
```
The only length-2 subarray sums to 3. The single `0` would be a multiple of 5, but its length is 1.

## Constraints
- 1 ≤ nums.length ≤ 10^5
- 0 ≤ nums[i] ≤ 10^9
- 0 ≤ sum(nums) ≤ 2^31 − 1
- 1 ≤ k ≤ 2^31 − 1

## Hint 1
This is like *Subarray Sums Divisible by K*, but you only need to know **whether** one exists, and its length must be ≥ 2.

## Hint 2
Two prefixes with equal remainders enclose a multiple of k. To check the length, you need to know **where** the earlier prefix was.

## Hint 3
Map each remainder to the **first** index where it appeared, seeded `{0: −1}`. At index `i`, if the current remainder was first seen at `j` with `i − j ≥ 2`, return true. Never overwrite an existing entry; you want the earliest index.

## Starter
```csharp
public class Solution {
    public bool CheckSubarraySum(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public boolean checkSubarraySum(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def checkSubarraySum(self, nums: List[int], k: int) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool checkSubarraySum(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().checkSubarraySum([5, 2, 4, 1], 6)` => `True`
- `Solution().checkSubarraySum([5, 2, 4, 1], 13)` => `False`
- `Solution().checkSubarraySum([3, 0], 5)` => `False`
- `Solution().checkSubarraySum([0, 0], 1)` => `True`
- `Solution().checkSubarraySum([23, 2, 4, 6, 6], 7)` => `True`
- `Solution().checkSubarraySum([1, 2, 12], 6)` => `False`

## Understanding
Two details separate this from 974. First, you need a **length**, so the map stores indexes instead of counts. Second, you keep the **first** index for each remainder, because the earliest occurrence gives the longest subarray. The seed `{0: −1}` stands for the empty prefix "before index 0", which makes a qualifying subarray starting at index 0 have length `i − (−1) = i + 1`.

## Approach 1: Every subarray of length ≥ 2
```csharp
public class Solution {
    public bool CheckSubarraySum(int[] nums, int k) {
        for (int i = 0; i < nums.Length; i++) {
            long sum = nums[i];
            for (int j = i + 1; j < nums.Length; j++) {
                sum += nums[j];
                if (sum % k == 0) return true;
            }
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean checkSubarraySum(int[] nums, int k) {
        for (int i = 0; i < nums.length; i++) {
            long sum = nums[i];
            for (int j = i + 1; j < nums.length; j++) {
                sum += nums[j];
                if (sum % k == 0) return true;
            }
        }
        return false;
    }
}
```

```python
class Solution:
    def checkSubarraySum(self, nums: List[int], k: int) -> bool:
        for i in range(len(nums)):
            s = nums[i]
            for j in range(i + 1, len(nums)):
                s += nums[j]
                if s % k == 0:
                    return True
        return False
```

```cpp
class Solution {
public:
    bool checkSubarraySum(vector<int>& nums, int k) {
        int n = nums.size();
        for (int i = 0; i < n; i++) {
            long long sum = nums[i];
            for (int j = i + 1; j < n; j++) {
                sum += nums[j];
                if (sum % k == 0) return true;
            }
        }
        return false;
    }
};
```

### Complexity
- **Time:** O(n²) — too slow for n = 10^5.
- **Space:** O(1)

## Approach 2: First index of each remainder
### Intuition
If the prefix remainder at index `i` equals the one first seen at index `j`, then `nums[j+1..i]` sums to a multiple of k, and its length is `i − j`. Keeping the earliest `j` gives every remainder its best chance of reaching length 2.

### Algorithm
1. `first = {0: −1}`, `s = 0`.
2. For `i`, `x`: `s = (s + x) % k`. If `s` is in `first` and `i − first[s] ≥ 2`, return true. If `s` isn't in `first`, set `first[s] = i`.
3. Return false.

```csharp
public class Solution {
    public bool CheckSubarraySum(int[] nums, int k) {
        var first = new Dictionary<int, int> { [0] = -1 };
        int s = 0;
        for (int i = 0; i < nums.Length; i++) {
            s = (int)(((long)s + nums[i]) % k);
            if (first.TryGetValue(s, out int j)) { if (i - j >= 2) return true; }
            else first[s] = i;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean checkSubarraySum(int[] nums, int k) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);
        int s = 0;
        for (int i = 0; i < nums.length; i++) {
            s = (int) (((long) s + nums[i]) % k);
            Integer j = first.get(s);
            if (j != null) { if (i - j >= 2) return true; }
            else first.put(s, i);
        }
        return false;
    }
}
```

```python
class Solution:
    def checkSubarraySum(self, nums: List[int], k: int) -> bool:
        first = {0: -1}
        s = 0
        for i, x in enumerate(nums):
            s = (s + x) % k
            if s in first:
                if i - first[s] >= 2:
                    return True
            else:
                first[s] = i
        return False
```

```cpp
class Solution {
public:
    bool checkSubarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> first{{0, -1}};    // remainder -> first index it appeared
        int s = 0;
        for (int i = 0; i < (int)nums.size(); i++) {
            s = (int)(((long long)s + nums[i]) % k);
            auto it = first.find(s);
            if (it != first.end()) { if (i - it->second >= 2) return true; }
            else first[s] = i;
        }
        return false;
    }
};
```

### Dry run — `nums = [23, 2, 4, 6, 6]`, `k = 7`
| i | x | s mod 7 | first before | result |
|---|---|---------|--------------|--------|
| 0 | 23 | 2 | {0:−1} | store 2→0 |
| 1 | 2 | 4 | {0:−1, 2:0} | store 4→1 |
| 2 | 4 | 1 | … | store 1→2 |
| 3 | 6 | 0 | 0 → −1 | 3 − (−1) = 4 ≥ 2 → **true** |

The subarray is `[23, 2, 4, 6]`, which sums to 35 = 5 × 7.

### Complexity
- **Time:** O(n)
- **Space:** O(min(n, k))

## Explain
Approach 2 is optimal. Values are non-negative here, so no remainder normalisation is needed, but the `long` cast guards against `s + nums[i]` overflowing before the `%`. Keep the three variants straight: **count** subarrays → map of counts (560, 974); **exists with a minimum length** or **longest** → map of first indexes (523, 525).
