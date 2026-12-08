# 704. Binary Search
note: Keep [lo, hi] as the range that could still hold the target; compare with the middle and discard half.

## Problem
Find the index of a target in a sorted array of distinct integers, or return −1, in O(log n) time.

## Hint 1
Look at the middle element. If it's smaller than the target, which half can you ignore?

## Hint 2
Maintain lo and hi; while lo ≤ hi, check mid. Move lo to mid + 1 or hi to mid − 1.

## Hint 3
Compute mid as lo + (hi − lo) / 2 to avoid overflow in languages with fixed-size ints.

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
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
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
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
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

## Explain
**Time** O(log n), **space** O(1). The loop invariant: if the target exists, it's inside [lo, hi].
