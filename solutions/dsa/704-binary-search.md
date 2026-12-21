# 704. Binary Search
note: Closed range [lo, hi]; compare nums[mid] with the target and drop the half that can't contain it; stop when lo > hi.
tags: Array, Binary Search

## Problem
Given a sorted (ascending) array of **distinct** integers `nums` and a `target`, return the index of `target`, or `-1` if it isn't there. The solution must run in O(log n).

## Examples
**Example 1**
```text
Input:  nums = [-4, 0, 3, 7, 11, 20], target = 7
Output: 3
```

**Example 2**
```text
Input:  nums = [-4, 0, 3, 7, 11, 20], target = 5
Output: -1
```
5 would sit between 3 and 7, but it isn't in the array.

**Example 3**
```text
Input:  nums = [8], target = 8
Output: 0
```

## Constraints
- 1 ≤ nums.length ≤ 10^4
- −10^4 < nums[i], target < 10^4
- `nums` is sorted ascending and has no duplicates.

## Hint 1
Look at the middle element. If it's smaller than the target, can the target be to its left?

## Hint 2
Keep `lo` and `hi` as the edges of the part that can still contain the target. Each comparison shrinks it to one half.

## Hint 3
`while (lo <= hi)`: `mid = lo + (hi − lo) / 2`. Equal → return; smaller → `lo = mid + 1`; bigger → `hi = mid − 1`. Return −1 when the loop ends.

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
- `Solution().search([-4, 0, 3, 7, 11, 20], 7)` => `3`
- `Solution().search([-4, 0, 3, 7, 11, 20], 5)` => `-1`
- `Solution().search([8], 8)` => `0`
- `Solution().search([8], 2)` => `-1`
- `Solution().search([1, 2, 3, 4, 5, 6, 7], 1)` => `0`
- `Solution().search([1, 2, 3, 4, 5, 6, 7], 7)` => `6`

## Understanding
This is the template every other problem in the lesson builds on. The invariant is that if the target exists, it's inside `[lo, hi]`. Every branch keeps that true and makes the range strictly smaller, so the loop always ends. Test the first element, the last element and a missing value.

## Approach 1: Linear scan
```csharp
public class Solution {
    public int Search(int[] nums, int target) {
        for (int i = 0; i < nums.Length; i++)
            if (nums[i] == target) return i;
        return -1;
    }
}
```

```java
class Solution {
    public int search(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++)
            if (nums[i] == target) return i;
        return -1;
    }
}
```

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        for i, x in enumerate(nums):
            if x == target:
                return i
        return -1
```

```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        for (int i = 0; i < (int)nums.size(); i++)
            if (nums[i] == target) return i;
        return -1;
    }
};
```

### Complexity
- **Time:** O(n) — it ignores that the array is sorted.
- **Space:** O(1)

## Approach 2: Binary search
### Algorithm
1. `lo = 0`, `hi = n − 1`.
2. While `lo ≤ hi`: `mid = lo + (hi − lo) / 2`. If `nums[mid] == target`, return `mid`. If it's smaller, `lo = mid + 1`; otherwise `hi = mid − 1`.
3. Return −1.

```csharp
public class Solution {
    public int Search(int[] nums, int target) {
        int lo = 0, hi = nums.Length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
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
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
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
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
};
```

### Dry run — `nums = [-4, 0, 3, 7, 11, 20]`, `target = 5`
| lo | hi | mid | nums[mid] | action |
|----|----|-----|-----------|--------|
| 0 | 5 | 2 | 3 | 3 < 5 → lo = 3 |
| 3 | 5 | 4 | 11 | 11 > 5 → hi = 3 |
| 3 | 3 | 3 | 7 | 7 > 5 → hi = 2 |
| 3 | 2 | | | lo > hi → **−1** |

### Complexity
- **Time:** O(log n)
- **Space:** O(1)

## Explain
Give Approach 2 and mention `lo + (hi − lo) / 2` (overflow-safe in C# and Java). In real code you'd call `Array.BinarySearch` / `Arrays.binarySearch` / `bisect`, but interviewers want the loop and its invariant.
