# 34. Find First and Last Position of Element in Sorted Array
note: Two lower-bound searches — first index ≥ target, and first index > target (minus one); if the first isn't the target, return [-1, -1].
tags: Array, Binary Search

## Problem
Given a sorted (ascending) array `nums`, which **may contain duplicates**, and a `target`, return `[first, last]`: the first and last index where `target` appears. If it doesn't appear, return `[-1, -1]`. Use O(log n) time.

## Examples
**Example 1**
```text
Input:  nums = [1, 3, 3, 3, 6, 8], target = 3
Output: [1, 3]
```

**Example 2**
```text
Input:  nums = [1, 3, 3, 3, 6, 8], target = 4
Output: [-1, -1]
```

**Example 3**
```text
Input:  nums = [], target = 0
Output: [-1, -1]
```

## Constraints
- 0 ≤ nums.length ≤ 10^5
- −10^9 ≤ nums[i], target ≤ 10^9
- `nums` is sorted ascending.

## Hint 1
Finding *some* index of the target and then walking outwards is O(n) when the whole array is the target. Search for each boundary directly.

## Hint 2
The first position is the first index with `nums[i] ≥ target`. The position just after the last is the first index with `nums[i] > target`.

## Hint 3
Write one lower-bound function `lb(x)`. Then `first = lb(target)` and `last = lb(target + 1) − 1`. If `first == n` or `nums[first] != target`, return `[-1, -1]`.

## Starter
```csharp
public class Solution {
    public int[] SearchRange(int[] nums, int target) {
        
    }
}
```

```java
class Solution {
    public int[] searchRange(int[] nums, int target) {
        
    }
}
```

```python
class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> searchRange(vector<int>& nums, int target) {

    }
};
```

## Tests
- `Solution().searchRange([1, 3, 3, 3, 6, 8], 3)` => `[1, 3]`
- `Solution().searchRange([1, 3, 3, 3, 6, 8], 4)` => `[-1, -1]`
- `Solution().searchRange([], 0)` => `[-1, -1]`
- `Solution().searchRange([2, 2, 2], 2)` => `[0, 2]`
- `Solution().searchRange([1, 5], 5)` => `[1, 1]`
- `Solution().searchRange([1, 5], 9)` => `[-1, -1]`

## Understanding
Both boundaries come from the same lower-bound search with different conditions: `≥ target` gives the first occurrence, and `> target` gives one past the last. For integers, `> target` is the same as `≥ target + 1`, so one helper does both. Check the "not found" cases: an empty array, a target bigger than everything (`lb` returns `n`), and a target that falls in a gap.

## Approach 1: Find one, then expand
```csharp
public class Solution {
    public int[] SearchRange(int[] nums, int target) {
        int i = Array.BinarySearch(nums, target);
        if (i < 0) return new[] { -1, -1 };
        int l = i, r = i;
        while (l > 0 && nums[l - 1] == target) l--;
        while (r < nums.Length - 1 && nums[r + 1] == target) r++;
        return new[] { l, r };
    }
}
```

```java
class Solution {
    public int[] searchRange(int[] nums, int target) {
        int i = Arrays.binarySearch(nums, target);
        if (i < 0) return new int[]{-1, -1};
        int l = i, r = i;
        while (l > 0 && nums[l - 1] == target) l--;
        while (r < nums.length - 1 && nums[r + 1] == target) r++;
        return new int[]{l, r};
    }
}
```

```python
class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        if target not in nums:
            return [-1, -1]
        l = nums.index(target)
        r = l
        while r + 1 < len(nums) and nums[r + 1] == target:
            r += 1
        return [l, r]
```

```cpp
class Solution {
public:
    vector<int> searchRange(vector<int>& nums, int target) {
        auto it = lower_bound(nums.begin(), nums.end(), target);
        if (it == nums.end() || *it != target) return {-1, -1};
        int l = it - nums.begin(), r = l;
        while (l > 0 && nums[l - 1] == target) l--;
        while (r < (int)nums.size() - 1 && nums[r + 1] == target) r++;
        return {l, r};
    }
};
```

### Complexity
- **Time:** O(log n + k), where k is the number of copies, so O(n) in the worst case.
- **Space:** O(1)

## Approach 2: Two lower bounds
### Algorithm
1. `lb(x)` = first index with `nums[i] ≥ x` (half-open lower bound, returns `n` if none).
2. `first = lb(target)`. If `first == n` or `nums[first] != target`, return `[-1, -1]`.
3. `last = lb(target + 1) − 1`. Return `[first, last]`.

```csharp
public class Solution {
    public int[] SearchRange(int[] nums, int target) {
        int first = LowerBound(nums, target);
        if (first == nums.Length || nums[first] != target) return new[] { -1, -1 };
        return new[] { first, LowerBound(nums, (long)target + 1) - 1 };
    }

    private static int LowerBound(int[] nums, long x) {
        int lo = 0, hi = nums.Length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= x) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
```

```java
class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = lowerBound(nums, target);
        if (first == nums.length || nums[first] != target) return new int[]{-1, -1};
        return new int[]{first, lowerBound(nums, (long) target + 1) - 1};
    }

    private static int lowerBound(int[] nums, long x) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= x) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
```

```python
class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        def lb(x: int) -> int:
            lo, hi = 0, len(nums)
            while lo < hi:
                mid = (lo + hi) // 2
                if nums[mid] >= x:
                    hi = mid
                else:
                    lo = mid + 1
            return lo

        first = lb(target)
        if first == len(nums) or nums[first] != target:
            return [-1, -1]
        return [first, lb(target + 1) - 1]
```

```cpp
class Solution {
public:
    vector<int> searchRange(vector<int>& nums, int target) {
        int first = lowerBound(nums, target);
        if (first == (int)nums.size() || nums[first] != target) return {-1, -1};
        return {first, lowerBound(nums, (long long)target + 1) - 1};
    }
private:
    int lowerBound(const vector<int>& nums, long long x) {
        int lo = 0, hi = nums.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= x) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
};
```

### Dry run — `nums = [1, 3, 3, 3, 6, 8]`, `target = 3`
| search | steps (lo, hi → mid) | result |
|--------|----------------------|--------|
| lb(3) | (0,6)→3: 3 ≥ 3 → hi 3; (0,3)→1: 3 ≥ 3 → hi 1; (0,1)→0: 1 < 3 → lo 1 | 1 |
| lb(4) | (0,6)→3: 3 < 4 → lo 4; (4,6)→5: 8 ≥ 4 → hi 5; (4,5)→4: 6 ≥ 4 → hi 4 | 4 |

The answer is `[1, 4 − 1]` = **[1, 3]**.

### Complexity
- **Time:** O(log n) — two binary searches.
- **Space:** O(1)

## Explain
Give Approach 2. Mention that `lb(target + 1)` is "upper bound" (`bisect_right` in Python), and that `upper − lower` counts the occurrences in O(log n), a common follow-up. The `long` parameter in C# and Java avoids overflow when `target` is `int.MaxValue`.
