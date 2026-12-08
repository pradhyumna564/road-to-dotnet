# 42. Trapping Rain Water
note: Water above a bar = min(tallest left, tallest right) − bar; two pointers track both maxima.

## Problem
Bars of width 1 with given heights form an elevation map. Work out how many units of rain water get trapped between them.

## Hint 1
Think about one bar at a time: the water above it depends on the tallest bar to its left and the tallest to its right.

## Hint 2
water[i] = min(maxLeft, maxRight) − height[i]. Prefix/suffix max arrays give an O(n) time, O(n) space solution.

## Hint 3
For O(1) space use two pointers. Whichever side has the smaller max is the limiting side, so you can settle that bar now and move that pointer.

## Starter
```csharp
public class Solution {
    public int Trap(int[] height) {
        
    }
}
```

```java
class Solution {
    public int trap(int[] height) {
        
    }
}
```

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int Trap(int[] height) {
        int l = 0, r = height.Length - 1, leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            leftMax = Math.Max(leftMax, height[l]);
            rightMax = Math.Max(rightMax, height[r]);
            if (leftMax < rightMax) water += leftMax - height[l++];
            else water += rightMax - height[r--];
        }
        return water;
    }
}
```

```java
class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            leftMax = Math.max(leftMax, height[l]);
            rightMax = Math.max(rightMax, height[r]);
            if (leftMax < rightMax) water += leftMax - height[l++];
            else water += rightMax - height[r--];
        }
        return water;
    }
}
```

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        l, r = 0, len(height) - 1
        left_max = right_max = water = 0
        while l < r:
            left_max = max(left_max, height[l])
            right_max = max(right_max, height[r])
            if left_max < right_max:
                water += left_max - height[l]
                l += 1
            else:
                water += right_max - height[r]
                r -= 1
        return water
```

## Explain
**Time** O(n), **space** O(1). If leftMax < rightMax, the water at l is decided by leftMax no matter what lies between, so it's safe to count it.
