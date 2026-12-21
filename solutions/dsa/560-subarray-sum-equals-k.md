# 560. Subarray Sum Equals K
note: A subarray j..i sums to k exactly when prefix[i] − prefix[j] = k — keep counts of earlier prefix sums in a map (seeded {0: 1}) and add count[running − k] each step.
tags: Array, Hash Table, Prefix Sum

## Problem
Given an integer array `nums` and an integer `k`, return how many **contiguous, non-empty subarrays** have a sum equal to `k`.

## Examples
**Example 1**
```text
Input:  nums = [1, 2, 1, 2], k = 3
Output: 3
```
[1, 2] at 0–1, [2, 1] at 1–2 and [1, 2] at 2–3.

**Example 2**
```text
Input:  nums = [3, -3, 3], k = 3
Output: 3
```
[3] at index 0, [3] at index 2, and the whole array [3, −3, 3].

**Example 3**
```text
Input:  nums = [0, 0], k = 0
Output: 3
```
[0], [0] and [0, 0].

## Constraints
- 1 ≤ nums.length ≤ 2 × 10^4
- -1000 ≤ nums[i] ≤ 1000
- -10^7 ≤ k ≤ 10^7

## Hint 1
There are about n²/2 subarrays. Can you get the sum of any one of them in O(1)?

## Hint 2
With running sums: `sum(j..i) = prefix[i+1] − prefix[j]`. You need pairs where that difference equals `k`. Does this look like Two Sum?

## Hint 3
Walk once with a running sum `s`. You want earlier prefixes equal to `s − k`, so keep a map of how often each prefix value has occurred. Seed it with `{0: 1}`, the empty prefix.

## Starter
```csharp
public class Solution {
    public int SubarraySum(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int subarraySum(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().subarraySum([1, 2, 1, 2], 3)` => `3`
- `Solution().subarraySum([3, -3, 3], 3)` => `3`
- `Solution().subarraySum([0, 0], 0)` => `3`
- `Solution().subarraySum([1, 1, 1], 2)` => `2`
- `Solution().subarraySum([1, -1, 0], 0)` => `3`

## Understanding
Negative numbers are the twist. With only positive values, a sliding window would work: grow it until the sum reaches k, shrink it when it passes k. With negatives, shrinking can make the sum go **up**, so the window loses its logic. Prefix sums don't care about signs, which makes this the defining problem of the lesson.

## Approach 1: Every start, extend the end
### Intuition
Fix the start `i`, then extend the end `j` while keeping a running sum, and count every time it equals `k`.

```csharp
public class Solution {
    public int SubarraySum(int[] nums, int k) {
        int count = 0;
        for (int i = 0; i < nums.Length; i++) {
            int sum = 0;
            for (int j = i; j < nums.Length; j++) {
                sum += nums[j];
                if (sum == k) count++;
            }
        }
        return count;
    }
}
```

```java
class Solution {
    public int subarraySum(int[] nums, int k) {
        int count = 0;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum == k) count++;
            }
        }
        return count;
    }
}
```

```python
class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        count = 0
        for i in range(len(nums)):
            s = 0
            for j in range(i, len(nums)):
                s += nums[j]
                if s == k:
                    count += 1
        return count
```

```cpp
class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        int count = 0, n = nums.size();
        for (int i = 0; i < n; i++) {
            int sum = 0;
            for (int j = i; j < n; j++) {
                sum += nums[j];
                if (sum == k) count++;
            }
        }
        return count;
    }
};
```

### Complexity
- **Time:** O(n²) — 2 × 10^8 steps at the limit. That's borderline in C#/Java and too slow in Python.
- **Space:** O(1)

## Approach 2: Prefix sum + hash map
### Intuition
Let `s` be the running sum after element `i`. A subarray ending at `i` has sum `k` exactly when the prefix just before its start equals `s − k`. So the number of such subarrays is **how many earlier prefixes equal `s − k`**, and a hash map of prefix-sum counts answers that in O(1). The seed `{0: 1}` stands for the empty prefix before index 0, so that subarrays starting at 0 are counted.

### Algorithm
1. `seen = {0: 1}`, `s = 0`, `count = 0`.
2. For each `x`: `s += x`; `count += seen[s − k]` (0 if absent); `seen[s] += 1`.
3. Return `count`.

Query **before** you insert `s`; otherwise, when `k = 0`, the empty subarray would be counted.

```csharp
public class Solution {
    public int SubarraySum(int[] nums, int k) {
        var seen = new Dictionary<int, int> { [0] = 1 };
        int s = 0, count = 0;
        foreach (int x in nums) {
            s += x;
            count += seen.GetValueOrDefault(s - k);
            seen[s] = seen.GetValueOrDefault(s) + 1;
        }
        return count;
    }
}
```

```java
class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);
        int s = 0, count = 0;
        for (int x : nums) {
            s += x;
            count += seen.getOrDefault(s - k, 0);
            seen.merge(s, 1, Integer::sum);
        }
        return count;
    }
}
```

```python
class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        seen = Counter({0: 1})
        s = count = 0
        for x in nums:
            s += x
            count += seen[s - k]
            seen[s] += 1
        return count
```

```cpp
class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> seen{{0, 1}};      // prefix sum -> how many times seen
        int s = 0, count = 0;
        for (int x : nums) {
            s += x;
            auto it = seen.find(s - k);
            if (it != seen.end()) count += it->second;
            seen[s]++;
        }
        return count;
    }
};
```

### Dry run — `nums = [3, -3, 3]`, `k = 3`
| x | s | need s − k | seen before | count |
|---|---|------------|-------------|-------|
| 3 | 3 | 0 | {0:1} | 1 |
| −3 | 0 | −3 | {0:1, 3:1} | 1 |
| 3 | 3 | 0 | {0:2, 3:1} | 1 + 2 = **3** |

The last step finds **two** earlier prefixes equal to 0 (the empty one, and the one after `[3, −3]`), giving the subarrays [3, −3, 3] and [3].

### Complexity
- **Time:** O(n) on average.
- **Space:** O(n) for the map.

## Explain
Approach 2 is the expected answer, and it's worth memorising as a template. Interviewers often ask why a sliding window doesn't work. Answer: negative numbers break the "shrink to reduce the sum" rule. Variations in this lesson: divisible by k (974), multiple of k with length ≥ 2 (523), equal 0s and 1s (525) and binary arrays (930).
