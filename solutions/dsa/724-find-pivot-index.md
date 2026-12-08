# 724. Find Pivot Index
note: Left sum vs total − left − nums[i]: the pivot is where both sides are equal.

## Problem
Find the leftmost index where the sum of the numbers to its left equals the sum of the numbers to its right (an empty side counts as 0). Return −1 if there isn't one.

## Hint 1
If you know the total sum, you don't need to re-add the right side for every index.

## Hint 2
Keep a running leftSum as you walk. The right side is then total − leftSum − nums[i].

## Hint 3
Check the condition before adding nums[i] to leftSum, and return the first index that matches.

## Starter
```csharp
public class Solution {
    public int PivotIndex(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int pivotIndex(int[] nums) {
        
    }
}
```

```python
class Solution:
    def pivotIndex(self, nums: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int PivotIndex(int[] nums) {
        int total = nums.Sum(), left = 0;
        for (int i = 0; i < nums.Length; i++) {
            if (left == total - left - nums[i]) return i;
            left += nums[i];
        }
        return -1;
    }
}
```

```java
class Solution {
    public int pivotIndex(int[] nums) {
        int total = 0, left = 0;
        for (int n : nums) total += n;
        for (int i = 0; i < nums.length; i++) {
            if (left == total - left - nums[i]) return i;
            left += nums[i];
        }
        return -1;
    }
}
```

```python
class Solution:
    def pivotIndex(self, nums: List[int]) -> int:
        total, left = sum(nums), 0
        for i, x in enumerate(nums):
            if left == total - left - x:
                return i
            left += x
        return -1
```

## Explain
**Time** O(n), **space** O(1). Two passes: one for the total, one to find the pivot.
