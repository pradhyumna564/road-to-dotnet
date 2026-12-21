# 1. Two Sum
note: Walk once; for each number look up its complement (target − x) in a map of values already seen → index.
tags: Array, Hash Table

## Problem
Given an integer array `nums` and an integer `target`, return the **indexes** of the two numbers that add up to `target`. You can't use the same element twice.

Exactly one valid answer exists. You may return the two indexes in either order.

## Examples
**Example 1**
```text
Input:  nums = [5, 9, 1, 4], target = 6
Output: [0, 2]
```
nums[0] + nums[2] = 5 + 1 = 6.

**Example 2**
```text
Input:  nums = [4, 6, 3], target = 9
Output: [1, 2]
```

**Example 3**
```text
Input:  nums = [2, 2], target = 4
Output: [0, 1]
```
Two **different** positions holding the same value are fine.

## Constraints
- 2 ≤ nums.length ≤ 10^4
- -10^9 ≤ nums[i], target ≤ 10^9
- Exactly one answer exists.

## Follow-up
Can you beat O(n²)?

## Hint 1
For a fixed `nums[i]`, you know exactly which value its partner must have. What is it?

## Hint 2
Searching the array for that partner is O(n). What structure answers "is this value here, and where?" in O(1)?

## Hint 3
Keep a map from value to index for the elements you've **already passed**. For each new `x`, check the map for `target - x` before you add `x` itself.

## Starter
```csharp
public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        
    }
}
```

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {

    }
};
```

## Tests
- `sorted(Solution().twoSum([5, 9, 1, 4], 6))` => `[0, 2]`
- `sorted(Solution().twoSum([4, 6, 3], 9))` => `[1, 2]`
- `sorted(Solution().twoSum([2, 2], 4))` => `[0, 1]`
- `sorted(Solution().twoSum([3, 5, 3], 6))` => `[0, 2]`
- `sorted(Solution().twoSum([-3, 8, 0, 12], 8))` => `[1, 2]`

## Understanding
Two details make this different from *Two Sum II*. The array is **not sorted**, and you must return the **original indexes**, so sorting plus two pointers would lose the positions unless you carry them along. The fifth test (`[3, 5, 3]`, target 6) catches solutions that insert `x` into the map before looking up its complement, which lets `3` pair with itself.

## Approach 1: Check every pair
```csharp
public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        for (int i = 0; i < nums.Length; i++)
            for (int j = i + 1; j < nums.Length; j++)
                if (nums[i] + nums[j] == target) return new[] { i, j };
        return new int[0];
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                if (nums[i] + nums[j] == target) return new int[] { i, j };
        return new int[0];
    }
}
```

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                if nums[i] + nums[j] == target:
                    return [i, j]
        return []
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for (int i = 0; i < (int)nums.size(); i++)
            for (int j = i + 1; j < (int)nums.size(); j++)
                if (nums[i] + nums[j] == target) return {i, j};
        return {};
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Sort indexes + two pointers
### Intuition
Sort the **indexes** by their values (keeping the original positions), then use the sorted-array two-pointer walk from *Two Sum II*.

```csharp
public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        int[] idx = Enumerable.Range(0, nums.Length).OrderBy(i => nums[i]).ToArray();
        int l = 0, r = idx.Length - 1;
        while (l < r) {
            long sum = (long)nums[idx[l]] + nums[idx[r]];
            if (sum == target) return new[] { idx[l], idx[r] };
            if (sum < target) l++; else r--;
        }
        return new int[0];
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Integer[] idx = new Integer[nums.length];
        for (int i = 0; i < idx.length; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> Integer.compare(nums[a], nums[b]));
        int l = 0, r = idx.length - 1;
        while (l < r) {
            long sum = (long) nums[idx[l]] + nums[idx[r]];
            if (sum == target) return new int[] { idx[l], idx[r] };
            if (sum < target) l++; else r--;
        }
        return new int[0];
    }
}
```

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        idx = sorted(range(len(nums)), key=lambda i: nums[i])
        l, r = 0, len(idx) - 1
        while l < r:
            s = nums[idx[l]] + nums[idx[r]]
            if s == target:
                return [idx[l], idx[r]]
            if s < target:
                l += 1
            else:
                r -= 1
        return []
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        vector<int> idx(nums.size());
        iota(idx.begin(), idx.end(), 0);                       // 0, 1, 2, ...
        sort(idx.begin(), idx.end(), [&](int a, int b) { return nums[a] < nums[b]; });
        int l = 0, r = (int)idx.size() - 1;
        while (l < r) {
            long long sum = (long long)nums[idx[l]] + nums[idx[r]];
            if (sum == target) return {idx[l], idx[r]};
            if (sum < target) l++; else r--;
        }
        return {};
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n) for the index array.

## Approach 3: One-pass hash map
### Intuition
As you walk, remember every value you've passed and where it was. For the current `x`, the partner must be `target - x`. If it's in the map, you have both indexes. Checking **before** inserting `x` guarantees the partner is a different element.

### Algorithm
1. `seen` = empty map from value to index.
2. For `i, x`: if `target - x` is in `seen`, return `[seen[target - x], i]`; otherwise set `seen[x] = i`.

```csharp
public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        var seen = new Dictionary<int, int>();
        for (int i = 0; i < nums.Length; i++) {
            if (seen.TryGetValue(target - nums[i], out int j)) return new[] { j, i };
            seen[nums[i]] = i;
        }
        return new int[0];
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[] { j, i };
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}
```

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, x in enumerate(nums):
            if target - x in seen:
                return [seen[target - x], i]
            seen[x] = i
        return []
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;                          // value -> index
        for (int i = 0; i < (int)nums.size(); i++) {
            auto it = seen.find(target - nums[i]);
            if (it != seen.end()) return {it->second, i};
            seen[nums[i]] = i;
        }
        return {};
    }
};
```

### Dry run — `nums = [5, 9, 1, 4]`, `target = 6`
| i | x | need | seen before | result |
|---|---|------|-------------|--------|
| 0 | 5 | 1 | {} | store 5→0 |
| 1 | 9 | −3 | {5:0} | store 9→1 |
| 2 | 1 | 5 | {5:0, 9:1} | found → **[0, 2]** |

### Complexity
- **Time:** O(n) on average.
- **Space:** O(n) for the map.

## Explain
Approach 3 is the answer interviewers expect: one pass, O(n) time, O(n) space. Mention Approach 2 if they ask for less memory. Note that `target - x` can't overflow here (the values are at most 10^9 in magnitude, so the difference fits in 32 bits), but the sum in Approach 2 could get close, so it uses `long`.
