# 75. Sort Colors
note: Dutch national flag: three regions — 0s before low, 2s after high, scan with mid and swap into place.

## Problem
An array holds only 0s, 1s and 2s (colours). Sort it in place in one pass with constant extra space.

## Hint 1
Counting the three values and rewriting works, but takes two passes. Can you place each value as you see it?

## Hint 2
Keep three pointers: everything before `low` is 0, everything after `high` is 2, and `mid` scans the unknown middle.

## Hint 3
If nums[mid] is 0, swap it to low (advance low and mid). If it's 2, swap it to high (advance only high — the swapped-in value is unchecked). If it's 1, just advance mid.

## Starter
```csharp
public class Solution {
    public void SortColors(int[] nums) {
        
    }
}
```

```java
class Solution {
    public void sortColors(int[] nums) {
        
    }
}
```

```python
class Solution:
    def sortColors(self, nums: List[int]) -> None:
        pass
```

## Solution
```csharp
public class Solution {
    public void SortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.Length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) { Swap(nums, low, mid); low++; mid++; }
            else if (nums[mid] == 2) { Swap(nums, mid, high); high--; }
            else mid++;
        }
    }

    private static void Swap(int[] a, int i, int j) => (a[i], a[j]) = (a[j], a[i]);
}
```

```java
class Solution {
    public void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) swap(nums, low++, mid++);
            else if (nums[mid] == 2) swap(nums, mid, high--);
            else mid++;
        }
    }

    private void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}
```

```python
class Solution:
    def sortColors(self, nums: List[int]) -> None:
        low, mid, high = 0, 0, len(nums) - 1
        while mid <= high:
            if nums[mid] == 0:
                nums[low], nums[mid] = nums[mid], nums[low]
                low += 1; mid += 1
            elif nums[mid] == 2:
                nums[mid], nums[high] = nums[high], nums[mid]
                high -= 1
            else:
                mid += 1
```

## Explain
**Time** O(n), **space** O(1). This partitioning trick is also the core of 3-way quicksort.
