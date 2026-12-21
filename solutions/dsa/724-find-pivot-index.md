# 724. Find Pivot Index
note: Keep a running left sum; the right sum at i is total − left − nums[i], so a pivot is where left == total − left − nums[i].
tags: Array, Prefix Sum

## Problem
The **pivot index** of an array is an index `i` where the sum of all elements strictly to its **left** equals the sum of all elements strictly to its **right**. If `i` is at an edge, the empty side counts as 0.

Return the **leftmost** pivot index, or `-1` if there isn't one.

## Examples
**Example 1**
```text
Input:  nums = [2, 3, -1, 8, 4]
Output: 3
```
Left of index 3: 2 + 3 − 1 = 4. Right of index 3: 4. They match.

**Example 2**
```text
Input:  nums = [1, 2, 3]
Output: -1
```

**Example 3**
```text
Input:  nums = [5, 1, -1]
Output: 0
```
The left of index 0 is empty (0), and the right is 1 + (−1) = 0.

## Constraints
- 1 ≤ nums.length ≤ 10^4
- -1000 ≤ nums[i] ≤ 1000

## Hint 1
Recomputing the left and right sums for every index is O(n²). Which sum can you keep as you move?

## Hint 2
The left sum grows by one element per step. And the right sum can be derived if you know the overall total.

## Hint 3
`right = total − left − nums[i]`. Compute `total` once, then a single pass with a running `left` finds the pivot.

## Starter
```csharp
public class Solution {
    public int PivotIndex(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int pivotIndex(int[] nums) {
        
    }
}
```

```python
class Solution:
    def pivotIndex(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int pivotIndex(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().pivotIndex([2, 3, -1, 8, 4])` => `3`
- `Solution().pivotIndex([1, 2, 3])` => `-1`
- `Solution().pivotIndex([5, 1, -1])` => `0`
- `Solution().pivotIndex([0, 0, 0])` => `0`
- `Solution().pivotIndex([-1, -1, 0, 1, 1, 0])` => `5`

## Understanding
The pivot's own value belongs to **neither** side. Negative numbers are allowed, so the sums don't grow steadily and you can't stop early or binary-search. The whole problem is a single comparison per index, provided you can produce both sides' sums in O(1).

## Approach 1: Recompute both sides
```csharp
public class Solution {
    public int PivotIndex(int[] nums) {
        for (int i = 0; i < nums.Length; i++) {
            int left = 0, right = 0;
            for (int j = 0; j < i; j++) left += nums[j];
            for (int j = i + 1; j < nums.Length; j++) right += nums[j];
            if (left == right) return i;
        }
        return -1;
    }
}
```

```java
class Solution {
    public int pivotIndex(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            int left = 0, right = 0;
            for (int j = 0; j < i; j++) left += nums[j];
            for (int j = i + 1; j < nums.length; j++) right += nums[j];
            if (left == right) return i;
        }
        return -1;
    }
}
```

```python
class Solution:
    def pivotIndex(self, nums: List[int]) -> int:
        for i in range(len(nums)):
            if sum(nums[:i]) == sum(nums[i + 1:]):
                return i
        return -1
```

```cpp
class Solution {
public:
    int pivotIndex(vector<int>& nums) {
        int n = nums.size();
        for (int i = 0; i < n; i++) {
            int left = 0, right = 0;
            for (int j = 0; j < i; j++) left += nums[j];
            for (int j = i + 1; j < n; j++) right += nums[j];
            if (left == right) return i;
        }
        return -1;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Total minus running left
### Intuition
Compute the total once. At index `i`, `left` is the sum of everything before `i`, so the right side is `total − left − nums[i]`. Compare, then add `nums[i]` into `left` before moving on.

### Algorithm
1. `total = sum(nums)`, `left = 0`.
2. For each `i`: if `left == total − left − nums[i]`, return `i`; otherwise `left += nums[i]`.
3. Return −1.

```csharp
public class Solution {
    public int PivotIndex(int[] nums) {
        int total = 0, left = 0;
        foreach (int x in nums) total += x;
        for (int i = 0; i < nums.Length; i++) {
            if (left == total - left - nums[i]) return i;
            left += nums[i];
        }
        return -1;
    }
}
```

```java
class Solution {
    public int pivotIndex(int[] nums) {
        int total = 0, left = 0;
        for (int x : nums) total += x;
        for (int i = 0; i < nums.length; i++) {
            if (left == total - left - nums[i]) return i;
            left += nums[i];
        }
        return -1;
    }
}
```

```python
class Solution:
    def pivotIndex(self, nums: List[int]) -> int:
        total, left = sum(nums), 0
        for i, x in enumerate(nums):
            if left == total - left - x:
                return i
            left += x
        return -1
```

```cpp
class Solution {
public:
    int pivotIndex(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0), left = 0;
        for (int i = 0; i < (int)nums.size(); i++) {
            if (left == total - left - nums[i]) return i;
            left += nums[i];
        }
        return -1;
    }
};
```

### Dry run — `nums = [2, 3, -1, 8, 4]`, total = 16
| i | nums[i] | left | right = 16 − left − nums[i] | pivot? |
|---|---------|------|------------------------------|--------|
| 0 | 2 | 0 | 14 | no |
| 1 | 3 | 2 | 11 | no |
| 2 | −1 | 5 | 12 | no |
| 3 | 8 | 4 | 4 | **yes → 3** |

### Complexity
- **Time:** O(n) — two passes.
- **Space:** O(1)

## Explain
Approach 2 is optimal. A common slip is updating `left` **before** the comparison, which wrongly counts the pivot on the left. The same problem appears as LeetCode 1991 *Find the Middle Index in Array*.
