# 4. Median of Two Sorted Arrays
note: Binary search a cut in the shorter array so the left halves of both arrays together hold half the elements and every left value ≤ every right value.

## Problem
Given two sorted arrays, return the median of all their values combined, in O(log(m + n)) time.

## Hint 1
Merging is O(m + n). Instead, think about splitting both arrays into a "left part" and a "right part" whose sizes add up to half the total.

## Hint 2
If you cut the shorter array at i, the cut in the other array is forced: j = (m + n + 1) / 2 − i. Binary search on i.

## Hint 3
The cut is right when A[i−1] ≤ B[j] and B[j−1] ≤ A[i] (use ±infinity past the ends). Then the median comes from max of the left side and min of the right side.

## Starter
```csharp
public class Solution {
    public double FindMedianSortedArrays(int[] a, int[] b) {
        
    }
}
```

```java
class Solution {
    public double findMedianSortedArrays(int[] a, int[] b) {
        
    }
}
```

```python
class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        pass
```

## Solution
```csharp
public class Solution {
    public double FindMedianSortedArrays(int[] a, int[] b) {
        if (a.Length > b.Length) (a, b) = (b, a);
        int m = a.Length, n = b.Length, half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (true) {
            int i = (lo + hi) / 2, j = half - i;
            int aLeft = i == 0 ? int.MinValue : a[i - 1], aRight = i == m ? int.MaxValue : a[i];
            int bLeft = j == 0 ? int.MinValue : b[j - 1], bRight = j == n ? int.MaxValue : b[j];
            if (aLeft > bRight) hi = i - 1;
            else if (bLeft > aRight) lo = i + 1;
            else {
                int leftMax = Math.Max(aLeft, bLeft);
                if ((m + n) % 2 == 1) return leftMax;
                return (leftMax + (double)Math.Min(aRight, bRight)) / 2;
            }
        }
    }
}
```

```java
class Solution {
    public double findMedianSortedArrays(int[] a, int[] b) {
        if (a.length > b.length) return findMedianSortedArrays(b, a);
        int m = a.length, n = b.length, half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (true) {
            int i = (lo + hi) / 2, j = half - i;
            int aLeft = i == 0 ? Integer.MIN_VALUE : a[i - 1], aRight = i == m ? Integer.MAX_VALUE : a[i];
            int bLeft = j == 0 ? Integer.MIN_VALUE : b[j - 1], bRight = j == n ? Integer.MAX_VALUE : b[j];
            if (aLeft > bRight) hi = i - 1;
            else if (bLeft > aRight) lo = i + 1;
            else {
                int leftMax = Math.max(aLeft, bLeft);
                if ((m + n) % 2 == 1) return leftMax;
                return (leftMax + (double) Math.min(aRight, bRight)) / 2;
            }
        }
    }
}
```

```python
class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        a, b = (nums1, nums2) if len(nums1) <= len(nums2) else (nums2, nums1)
        m, n = len(a), len(b)
        half = (m + n + 1) // 2
        lo, hi = 0, m
        inf = float("inf")
        while True:
            i = (lo + hi) // 2
            j = half - i
            a_left = a[i - 1] if i > 0 else -inf
            a_right = a[i] if i < m else inf
            b_left = b[j - 1] if j > 0 else -inf
            b_right = b[j] if j < n else inf
            if a_left > b_right:
                hi = i - 1
            elif b_left > a_right:
                lo = i + 1
            else:
                left_max = max(a_left, b_left)
                if (m + n) % 2:
                    return float(left_max)
                return (left_max + min(a_right, b_right)) / 2
```

## Explain
**Time** O(log(min(m, n))), **space** O(1). If A[i−1] > B[j] the cut in A is too far right; otherwise too far left.
