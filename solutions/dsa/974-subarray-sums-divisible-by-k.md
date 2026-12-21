# 974. Subarray Sums Divisible by K
note: Two prefix sums with the same remainder mod k enclose a subarray divisible by k — count remainders (normalised to be non-negative) and add how many times each was seen before.
tags: Array, Hash Table, Prefix Sum

## Problem
Given an integer array `nums` and an integer `k`, return the number of non-empty **contiguous** subarrays whose sum is divisible by `k` (the remainder after dividing by `k` is 0).

## Examples
**Example 1**
```text
Input:  nums = [3, 1, 2, -3], k = 3
Output: 6
```
[3], [1, 2], [3, 1, 2], [1, 2, −3], [−3] and [3, 1, 2, −3]. Their sums are 3, 3, 6, 0, −3 and 3, all divisible by 3.

**Example 2**
```text
Input:  nums = [4], k = 3
Output: 0
```

## Constraints
- 1 ≤ nums.length ≤ 3 × 10^4
- -10^4 ≤ nums[i] ≤ 10^4
- 2 ≤ k ≤ 10^4

## Hint 1
In *Subarray Sum Equals K* you looked for an earlier prefix equal to `s − k`. What does "divisible by k" mean in terms of two prefix sums?

## Hint 2
`(prefix[i] − prefix[j])` is divisible by `k` exactly when `prefix[i] mod k == prefix[j] mod k`.

## Hint 3
Count how often each remainder has occurred, seeded with `{0: 1}`. Watch out: in C# and Java a negative sum gives a negative remainder, so normalise with `((s % k) + k) % k`.

## Starter
```csharp
public class Solution {
    public int SubarraysDivByK(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int subarraysDivByK(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def subarraysDivByK(self, nums: List[int], k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int subarraysDivByK(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().subarraysDivByK([3, 1, 2, -3], 3)` => `6`
- `Solution().subarraysDivByK([4], 3)` => `0`
- `Solution().subarraysDivByK([4, 5, 0, -2, -3, 1], 5)` => `7`
- `Solution().subarraysDivByK([-1, 2, 9], 2)` => `2`
- `Solution().subarraysDivByK([0, 0], 7)` => `3`

## Understanding
This is the same skeleton as 560, but the lookup key is the **remainder** instead of the exact prefix value. The trap is a language detail. For a sum of −1 with k = 3, Python gives `-1 % 3 == 2`, while C# and Java give `-1`. Without normalising, the remainders −1 and 2 would be treated as different, even though they mean the same thing mod 3.

## Approach 1: Every subarray
```csharp
public class Solution {
    public int SubarraysDivByK(int[] nums, int k) {
        int count = 0;
        for (int i = 0; i < nums.Length; i++) {
            int sum = 0;
            for (int j = i; j < nums.Length; j++) {
                sum += nums[j];
                if (sum % k == 0) count++;
            }
        }
        return count;
    }
}
```

```java
class Solution {
    public int subarraysDivByK(int[] nums, int k) {
        int count = 0;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum % k == 0) count++;
            }
        }
        return count;
    }
}
```

```python
class Solution:
    def subarraysDivByK(self, nums: List[int], k: int) -> int:
        count = 0
        for i in range(len(nums)):
            s = 0
            for j in range(i, len(nums)):
                s += nums[j]
                if s % k == 0:
                    count += 1
        return count
```

```cpp
class Solution {
public:
    int subarraysDivByK(vector<int>& nums, int k) {
        int count = 0, n = nums.size();
        for (int i = 0; i < n; i++) {
            int sum = 0;
            for (int j = i; j < n; j++) {
                sum += nums[j];
                if (sum % k == 0) count++;
            }
        }
        return count;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Count equal remainders
### Intuition
Walk with a running sum and work out `r = s mod k` (non-negative). Every earlier prefix with the same remainder starts a subarray ending here whose sum is a multiple of k. Remainders lie in `0..k−1`, so an array of size k works as the map.

### Algorithm
1. `count[0] = 1` (the empty prefix), `s = 0`, `ans = 0`.
2. For each `x`: `s += x`; `r = ((s % k) + k) % k`; `ans += count[r]`; `count[r]++`.
3. Return `ans`.

```csharp
public class Solution {
    public int SubarraysDivByK(int[] nums, int k) {
        var count = new int[k];
        count[0] = 1;
        int s = 0, ans = 0;
        foreach (int x in nums) {
            s += x;
            int r = ((s % k) + k) % k;
            ans += count[r]++;
        }
        return ans;
    }
}
```

```java
class Solution {
    public int subarraysDivByK(int[] nums, int k) {
        int[] count = new int[k];
        count[0] = 1;
        int s = 0, ans = 0;
        for (int x : nums) {
            s += x;
            int r = ((s % k) + k) % k;
            ans += count[r]++;
        }
        return ans;
    }
}
```

```python
class Solution:
    def subarraysDivByK(self, nums: List[int], k: int) -> int:
        count = [0] * k
        count[0] = 1
        s = ans = 0
        for x in nums:
            s += x
            r = s % k                 # Python's % is already non-negative for k > 0
            ans += count[r]
            count[r] += 1
        return ans
```

```cpp
class Solution {
public:
    int subarraysDivByK(vector<int>& nums, int k) {
        vector<int> count(k, 0);
        count[0] = 1;
        int s = 0, ans = 0;
        for (int x : nums) {
            s += x;
            int r = ((s % k) + k) % k;             // C++ % can be negative: shift into 0..k-1
            ans += count[r]++;
        }
        return ans;
    }
};
```

### Dry run — `nums = [3, 1, 2, -3]`, `k = 3`
| x | s | r | count[r] before | ans |
|---|---|---|-----------------|-----|
| 3 | 3 | 0 | 1 | 1 |
| 1 | 4 | 1 | 0 | 1 |
| 2 | 6 | 0 | 2 | 3 |
| −3 | 3 | 0 | 3 | **6** |

Each time remainder 0 comes back, it pairs with every earlier prefix that had remainder 0. The last step pairs with three of them (the empty prefix, after `[3]` and after `[3, 1, 2]`), giving [3, 1, 2, −3], [1, 2, −3] and [−3].

### Complexity
- **Time:** O(n)
- **Space:** O(k)

## Explain
Approach 2 is optimal. Remember the normalisation `((s % k) + k) % k` for C# and Java; it's the most common bug in this problem. In Python you don't need it.
