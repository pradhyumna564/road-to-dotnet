# 88. Merge Sorted Array
note: Fill nums1 from the back, always placing the larger of the two current tails.

## Problem
nums1 has room for m + n numbers (its first m are sorted, the rest are placeholders); nums2 has n sorted numbers. Merge nums2 into nums1 so nums1 ends up fully sorted, in place.

## Hint 1
Merging from the front would overwrite values of nums1 you still need.

## Hint 2
The empty space is at the END of nums1. So fill from the end, placing the largest remaining value first.

## Hint 3
Use pointers i = m − 1, j = n − 1, w = m + n − 1. Loop while j ≥ 0; anything left in nums1 is already in place.

## Starter
```csharp
public class Solution {
    public void Merge(int[] nums1, int m, int[] nums2, int n) {
        
    }
}
```

```java
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        
    }
}
```

```python
class Solution:
    def merge(self, nums1: List[int], m: int, nums2: List[int], n: int) -> None:
        pass
```

## Solution
```csharp
public class Solution {
    public void Merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, w = m + n - 1;
        while (j >= 0)
            nums1[w--] = (i >= 0 && nums1[i] > nums2[j]) ? nums1[i--] : nums2[j--];
    }
}
```

```java
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, w = m + n - 1;
        while (j >= 0)
            nums1[w--] = (i >= 0 && nums1[i] > nums2[j]) ? nums1[i--] : nums2[j--];
    }
}
```

```python
class Solution:
    def merge(self, nums1: List[int], m: int, nums2: List[int], n: int) -> None:
        i, j, w = m - 1, n - 1, m + n - 1
        while j >= 0:
            if i >= 0 and nums1[i] > nums2[j]:
                nums1[w] = nums1[i]
                i -= 1
            else:
                nums1[w] = nums2[j]
                j -= 1
            w -= 1
```

## Explain
**Time** O(m + n), **space** O(1).
