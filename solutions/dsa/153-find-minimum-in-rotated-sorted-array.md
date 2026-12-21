# 153. Find Minimum in Rotated Sorted Array
note: Compare nums[mid] with nums[hi]: if mid is bigger, the drop (minimum) is right of mid; otherwise the minimum is at mid or left of it.
tags: Array, Binary Search

## Problem
A sorted array of **distinct** integers was rotated some number of times: its tail was moved to the front, so `[1,3,5,6,9]` might become `[5,6,9,1,3]`. Given the rotated array, return its **minimum** in O(log n) time.

## Examples
**Example 1**
```text
Input:  nums = [5, 6, 9, 1, 3]
Output: 1
```

**Example 2**
```text
Input:  nums = [2, 4, 8]
Output: 2
```
It was rotated 0 times (or n times), so it's still sorted.

**Example 3**
```text
Input:  nums = [3, 1, 2]
Output: 1
```

## Constraints
- 1 ≤ nums.length ≤ 5000
- −5000 ≤ nums[i] ≤ 5000
- All values are distinct; the array is a rotated ascending array.

## Hint 1
The array is two ascending runs, and the minimum is where the second run starts. Every element of the first run is bigger than every element of the second.

## Hint 2
Compare `nums[mid]` with the last element `nums[hi]`. If `nums[mid] > nums[hi]`, which run is `mid` in?

## Hint 3
If `nums[mid] > nums[hi]`, the minimum is strictly right of `mid`: `lo = mid + 1`. Otherwise `mid` is in the second run, and the minimum is `mid` or to its left: `hi = mid`. Stop when `lo == hi`.

## Starter
```csharp
public class Solution {
    public int FindMin(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int findMin(int[] nums) {
        
    }
}
```

```python
class Solution:
    def findMin(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int findMin(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().findMin([5, 6, 9, 1, 3])` => `1`
- `Solution().findMin([2, 4, 8])` => `2`
- `Solution().findMin([3, 1, 2])` => `1`
- `Solution().findMin([7])` => `7`
- `Solution().findMin([4, 5, 6, 7, 0, 1, 2])` => `0`
- `Solution().findMin([2, 1])` => `1`

## Understanding
The predicate "is `nums[i]` ≤ the last element?" is false across the first run and true across the second, which is monotonic, so binary search applies. Comparing with `nums[hi]` (not `nums[lo]`) also handles the not-rotated case: there, `nums[mid] ≤ nums[hi]` always holds, so `hi` keeps moving left to index 0.

## Approach 1: Linear scan for the drop
```csharp
public class Solution {
    public int FindMin(int[] nums) {
        for (int i = 1; i < nums.Length; i++)
            if (nums[i] < nums[i - 1]) return nums[i];
        return nums[0];
    }
}
```

```java
class Solution {
    public int findMin(int[] nums) {
        for (int i = 1; i < nums.length; i++)
            if (nums[i] < nums[i - 1]) return nums[i];
        return nums[0];
    }
}
```

```python
class Solution:
    def findMin(self, nums: List[int]) -> int:
        for i in range(1, len(nums)):
            if nums[i] < nums[i - 1]:
                return nums[i]
        return nums[0]
```

```cpp
class Solution {
public:
    int findMin(vector<int>& nums) {
        for (size_t i = 1; i < nums.size(); i++)
            if (nums[i] < nums[i - 1]) return nums[i];
        return nums[0];
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Approach 2: Binary search against the right end
### Algorithm
1. `lo = 0`, `hi = n − 1`.
2. While `lo < hi`: `mid = lo + (hi − lo) / 2`; if `nums[mid] > nums[hi]`, `lo = mid + 1`; else `hi = mid`.
3. Return `nums[lo]`.

```csharp
public class Solution {
    public int FindMin(int[] nums) {
        int lo = 0, hi = nums.Length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1;
            else hi = mid;
        }
        return nums[lo];
    }
}
```

```java
class Solution {
    public int findMin(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1;
            else hi = mid;
        }
        return nums[lo];
    }
}
```

```python
class Solution:
    def findMin(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] > nums[hi]:
                lo = mid + 1
            else:
                hi = mid
        return nums[lo]
```

```cpp
class Solution {
public:
    int findMin(vector<int>& nums) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1;   // minimum is right of mid
            else hi = mid;
        }
        return nums[lo];
    }
};
```

### Dry run — `nums = [5, 6, 9, 1, 3]`
| lo | hi | mid | nums[mid] vs nums[hi] | action |
|----|----|-----|-----------------------|--------|
| 0 | 4 | 2 | 9 > 3 | lo = 3 |
| 3 | 4 | 3 | 1 ≤ 3 | hi = 3 |
| 3 | 3 | | | return nums[3] = **1** |

### Complexity
- **Time:** O(log n)
- **Space:** O(1)

## Explain
Give Approach 2 and explain why the comparison is with `nums[hi]`. The returned index `lo` is also the **rotation count**, which *Search in Rotated Sorted Array* can reuse. With duplicates (problem 154), when `nums[mid] == nums[hi]` you can only do `hi--`, and the worst case becomes O(n).
