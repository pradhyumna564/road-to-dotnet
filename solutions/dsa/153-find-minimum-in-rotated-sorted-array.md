# 153. Find Minimum in Rotated Sorted Array
note: Compare mid with the right end: if nums[mid] > nums[hi], the minimum is to the right of mid.

## Problem
A sorted array of distinct numbers was rotated some number of times. Find its smallest element in O(log n).

## Hint 1
A rotated sorted array is two sorted runs; the minimum is where the second run starts.

## Hint 2
Compare nums[mid] with nums[hi]. If nums[mid] is bigger, the drop (and the minimum) must be after mid.

## Hint 3
Otherwise mid itself could be the minimum, so set hi = mid (not mid − 1). Loop while lo < hi.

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

## Solution
```csharp
public class Solution {
    public int FindMin(int[] nums) {
        int lo = 0, hi = nums.Length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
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
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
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

## Explain
**Time** O(log n), **space** O(1). Comparing with the right end avoids special-casing the "not rotated" array.
