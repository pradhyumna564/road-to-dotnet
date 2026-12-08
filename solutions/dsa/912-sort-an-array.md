# 912. Sort an Array
note: Merge sort: split in half, sort each half recursively, merge the two sorted halves — always O(n log n).

## Problem
Sort an integer array in ascending order without using the language's built-in sort, in O(n log n) time.

## Hint 1
Quick sort is O(n²) on bad inputs unless you randomise. Merge sort is O(n log n) every time.

## Hint 2
Split the array in half, sort each half (recursively), then merge two sorted halves with two pointers.

## Hint 3
Allocate one temporary buffer up front and reuse it for every merge to avoid lots of small allocations.

## Starter
```csharp
public class Solution {
    public int[] SortArray(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        
    }
}
```

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        pass
```

## Solution
```csharp
public class Solution {
    public int[] SortArray(int[] nums) {
        var tmp = new int[nums.Length];
        Sort(nums, tmp, 0, nums.Length - 1);
        return nums;
    }

    private void Sort(int[] a, int[] tmp, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        Sort(a, tmp, lo, mid);
        Sort(a, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        Array.Copy(tmp, lo, a, lo, hi - lo + 1);
    }
}
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        sort(nums, new int[nums.length], 0, nums.length - 1);
        return nums;
    }

    private void sort(int[] a, int[] tmp, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        sort(a, tmp, lo, mid);
        sort(a, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
    }
}
```

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        if len(nums) <= 1:
            return nums
        mid = len(nums) // 2
        left, right = self.sortArray(nums[:mid]), self.sortArray(nums[mid:])
        out, i, j = [], 0, 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                out.append(left[i]); i += 1
            else:
                out.append(right[j]); j += 1
        return out + left[i:] + right[j:]
```

## Explain
**Time** O(n log n), **space** O(n) for the buffer. Heap sort gives O(1) extra space; counting sort works when the value range is small.
