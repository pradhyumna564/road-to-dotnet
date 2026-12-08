# 33. Search in Rotated Sorted Array
note: One half around mid is always sorted; check if the target lies inside that sorted half, otherwise search the other.

## Problem
Search for a target in a rotated sorted array of distinct values; return its index or −1, in O(log n).

## Hint 1
Split at mid. Even after rotation, at least one of the two halves is in normal sorted order.

## Hint 2
If nums[lo] ≤ nums[mid], the left half is sorted. Otherwise the right half is.

## Hint 3
In the sorted half you can check "is the target between its ends?" with two comparisons. If yes, search there; if not, search the other half.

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

## Solution
```csharp
public class Solution {
    public int Search(int[] nums, int target) {
        int lo = 0, hi = nums.Length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {                 // left half sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;
            } else {                                     // right half sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;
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
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;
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
            if nums[lo] <= nums[mid]:  # left half sorted
                if nums[lo] <= target < nums[mid]:
                    hi = mid - 1
                else:
                    lo = mid + 1
            else:  # right half sorted
                if nums[mid] < target <= nums[hi]:
                    lo = mid + 1
                else:
                    hi = mid - 1
        return -1
```

## Explain
**Time** O(log n), **space** O(1).
