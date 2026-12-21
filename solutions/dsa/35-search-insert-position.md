# 35. Search Insert Position
note: Lower bound — the first index with nums[i] ≥ target; half-open [lo, hi) with hi = n so "insert at the end" works.
tags: Array, Binary Search

## Problem
Given a sorted array of **distinct** integers `nums` and a `target`, return the index of `target` if it's present. Otherwise return the index where it **would be inserted** to keep the array sorted. Use O(log n) time.

## Examples
**Example 1**
```text
Input:  nums = [2, 4, 7, 9], target = 7
Output: 2
```

**Example 2**
```text
Input:  nums = [2, 4, 7, 9], target = 5
Output: 2
```
5 goes between 4 and 7, at index 2.

**Example 3**
```text
Input:  nums = [2, 4, 7, 9], target = 10
Output: 4
```
It goes after the last element.

## Constraints
- 1 ≤ nums.length ≤ 10^4
- −10^4 ≤ nums[i], target ≤ 10^4
- `nums` is sorted ascending and has no duplicates.

## Hint 1
In both cases (found or not), the answer is the first index whose value is **at least** `target`.

## Hint 2
That index can be `n` (when the target is bigger than everything), so your search range must include `n`.

## Hint 3
`lo = 0`, `hi = n`. While `lo < hi`: if `nums[mid] ≥ target`, `hi = mid`, else `lo = mid + 1`. Return `lo`.

## Starter
```csharp
public class Solution {
    public int SearchInsert(int[] nums, int target) {
        
    }
}
```

```java
class Solution {
    public int searchInsert(int[] nums, int target) {
        
    }
}
```

```python
class Solution:
    def searchInsert(self, nums: List[int], target: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int searchInsert(vector<int>& nums, int target) {

    }
};
```

## Tests
- `Solution().searchInsert([2, 4, 7, 9], 7)` => `2`
- `Solution().searchInsert([2, 4, 7, 9], 5)` => `2`
- `Solution().searchInsert([2, 4, 7, 9], 10)` => `4`
- `Solution().searchInsert([2, 4, 7, 9], 1)` => `0`
- `Solution().searchInsert([6], 6)` => `0`

## Understanding
"Found" and "insert position" are the same question: the first index `i` with `nums[i] ≥ target`. That's the **lower bound**, the most reusable binary-search template. Python's `bisect_left` does exactly this.

## Approach 1: Linear scan
```csharp
public class Solution {
    public int SearchInsert(int[] nums, int target) {
        int i = 0;
        while (i < nums.Length && nums[i] < target) i++;
        return i;
    }
}
```

```java
class Solution {
    public int searchInsert(int[] nums, int target) {
        int i = 0;
        while (i < nums.length && nums[i] < target) i++;
        return i;
    }
}
```

```python
class Solution:
    def searchInsert(self, nums: List[int], target: int) -> int:
        i = 0
        while i < len(nums) and nums[i] < target:
            i += 1
        return i
```

```cpp
class Solution {
public:
    int searchInsert(vector<int>& nums, int target) {
        int i = 0;
        while (i < (int)nums.size() && nums[i] < target) i++;
        return i;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Approach 2: Lower bound
### Algorithm
1. `lo = 0`, `hi = n` (half-open: `hi` itself is a valid answer).
2. While `lo < hi`: `mid = lo + (hi − lo) / 2`; if `nums[mid] ≥ target`, `hi = mid` (mid may be the answer), else `lo = mid + 1`.
3. Return `lo`.

```csharp
public class Solution {
    public int SearchInsert(int[] nums, int target) {
        int lo = 0, hi = nums.Length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
```

```java
class Solution {
    public int searchInsert(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
```

```python
class Solution:
    def searchInsert(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] >= target:
                hi = mid
            else:
                lo = mid + 1
        return lo
```

```cpp
class Solution {
public:
    int searchInsert(vector<int>& nums, int target) {
        int lo = 0, hi = nums.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        return lo;                                 // = lower_bound(...) - nums.begin()
    }
};
```

### Dry run — `nums = [2, 4, 7, 9]`, `target = 5`
| lo | hi | mid | nums[mid] ≥ 5? | action |
|----|----|-----|----------------|--------|
| 0 | 4 | 2 | 7 yes | hi = 2 |
| 0 | 2 | 1 | 4 no | lo = 2 |
| 2 | 2 | | | stop → **2** |

### Complexity
- **Time:** O(log n)
- **Space:** O(1)

## Explain
Give Approach 2 and say it's the lower-bound template, the same one used for first/last position, square root and "binary search on the answer". The two details to get right are `hi = n` (not `n − 1`) and `hi = mid` (not `mid − 1`).
