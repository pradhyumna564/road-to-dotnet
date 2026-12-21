# 33. Search in Rotated Sorted Array
note: At every mid one half is sorted; if the target lies inside that sorted half's range, search it, otherwise search the other half.
tags: Array, Binary Search

## Problem
A sorted array of **distinct** integers has been rotated at an unknown point (for example `[1,3,5,6,9]` became `[5,6,9,1,3]`). Given the rotated array and a `target`, return the target's index, or `-1` if it isn't there, in O(log n) time.

## Examples
**Example 1**
```text
Input:  nums = [5, 6, 9, 1, 3], target = 1
Output: 3
```

**Example 2**
```text
Input:  nums = [5, 6, 9, 1, 3], target = 7
Output: -1
```

**Example 3**
```text
Input:  nums = [4], target = 4
Output: 0
```

## Constraints
- 1 ≤ nums.length ≤ 5000
- −10^4 ≤ nums[i], target ≤ 10^4
- All values are distinct; the array is a rotated ascending array.

## Hint 1
Split at `mid`. At least one of the halves `[lo, mid]` and `[mid, hi]` is in normal sorted order. How can you tell which?

## Hint 2
If `nums[lo] ≤ nums[mid]`, the left half is sorted; otherwise the right half is. For a sorted half you can check in O(1) whether the target is inside its range.

## Hint 3
If the target is within the sorted half's `[first, last]` range, move into that half; otherwise move into the other half. Then repeat.

## Starter
```csharp
public class Solution {
    public int Search(int[] nums, int target) {
        
    }
}
```

```java
class Solution {
    public int search(int[] nums, int target) {
        
    }
}
```

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {

    }
};
```

## Tests
- `Solution().search([5, 6, 9, 1, 3], 1)` => `3`
- `Solution().search([5, 6, 9, 1, 3], 7)` => `-1`
- `Solution().search([4], 4)` => `0`
- `Solution().search([4, 5, 6, 7, 0, 1, 2], 0)` => `4`
- `Solution().search([1, 3], 3)` => `1`
- `Solution().search([3, 1], 1)` => `1`
- `Solution().search([1, 2, 3, 4, 5], 4)` => `3`

## Understanding
You can't compare the target with `nums[mid]` alone, because the order "wraps around". But the sorted half gives a range test you can trust: a value is in the sorted left half exactly when `nums[lo] ≤ target < nums[mid]`. If it fails, the target can only be in the other half. Two-element arrays such as `[3, 1]` test the `≤` in `nums[lo] ≤ nums[mid]` (when `lo == mid`).

## Approach 1: Find the rotation point, then search one run
### Intuition
Use *Find Minimum in Rotated Sorted Array* to get the index `p` of the smallest element. The two runs are `[0, p − 1]` and `[p, n − 1]`, both sorted. Pick the run whose range contains the target and run a classic binary search there.

```csharp
public class Solution {
    public int Search(int[] nums, int target) {
        int n = nums.Length, lo = 0, hi = n - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
        }
        int p = lo;                                       // index of the minimum
        if (target >= nums[p] && target <= nums[n - 1]) { lo = p; hi = n - 1; }
        else { lo = 0; hi = p - 1; }
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
}
```

```java
class Solution {
    public int search(int[] nums, int target) {
        int n = nums.length, lo = 0, hi = n - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
        }
        int p = lo;                                       // index of the minimum
        if (target >= nums[p] && target <= nums[n - 1]) { lo = p; hi = n - 1; }
        else { lo = 0; hi = p - 1; }
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
}
```

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        n, lo, hi = len(nums), 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] > nums[hi]:
                lo = mid + 1
            else:
                hi = mid
        p = lo                                            # index of the minimum
        lo, hi = (p, n - 1) if nums[p] <= target <= nums[-1] else (0, p - 1)
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1
```

```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int n = nums.size(), lo = 0, hi = n - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
        }
        int p = lo;                                // index of the minimum
        if (target >= nums[p] && target <= nums[n - 1]) { lo = p; hi = n - 1; }
        else { lo = 0; hi = p - 1; }
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
};
```

### Complexity
- **Time:** O(log n) — two binary searches.
- **Space:** O(1)

## Approach 2: One pass, using the sorted half
### Algorithm
1. `lo = 0`, `hi = n − 1`. While `lo ≤ hi`: `mid`; if `nums[mid] == target`, return `mid`.
2. If `nums[lo] ≤ nums[mid]` (left half sorted): if `nums[lo] ≤ target < nums[mid]`, `hi = mid − 1`, else `lo = mid + 1`.
3. Otherwise (right half sorted): if `nums[mid] < target ≤ nums[hi]`, `lo = mid + 1`, else `hi = mid − 1`.
4. Return −1.

```csharp
public class Solution {
    public int Search(int[] nums, int target) {
        int lo = 0, hi = nums.Length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {                  // left half is sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {                                      // right half is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
}
```

```java
class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {                  // left half is sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {                                      // right half is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
}
```

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[lo] <= nums[mid]:                     # left half is sorted
                if nums[lo] <= target < nums[mid]:
                    hi = mid - 1
                else:
                    lo = mid + 1
            else:                                         # right half is sorted
                if nums[mid] < target <= nums[hi]:
                    lo = mid + 1
                else:
                    hi = mid - 1
        return -1
```

```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {           // left half is sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {                               // right half is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
};
```

### Dry run — `nums = [5, 6, 9, 1, 3]`, `target = 1`
| lo | hi | mid | sorted half | target inside? | action |
|----|----|-----|-------------|----------------|--------|
| 0 | 4 | 2 (9) | left [5..9] | 1 not in [5, 9) | lo = 3 |
| 3 | 4 | 3 (1) | | nums[mid] == 1 | **return 3** |

### Complexity
- **Time:** O(log n)
- **Space:** O(1)

## Explain
Either is fine. Approach 2 is the classic interview answer; Approach 1 is easier to get right under pressure because it reuses two templates you already know. With duplicates (problem 81), `nums[lo] == nums[mid] == nums[hi]` hides which half is sorted, so you shrink both ends by one, and the worst case becomes O(n).
