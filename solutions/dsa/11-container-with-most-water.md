# 11. Container With Most Water
note: Start wide; always move the shorter wall inward — the taller one can't do better with a narrower base.

## Problem
Given wall heights along a line, pick two walls that, with the x-axis, hold the most water (width × shorter height). Return that amount.

## Hint 1
Checking every pair is O(n²). Start with the widest pair: the first and last wall.

## Hint 2
The water level is limited by the shorter wall. Moving the taller wall inward can only shrink the width without raising the limit.

## Hint 3
So always move the pointer at the shorter wall, recording the best area as you go.

## Starter
```csharp
public class Solution {
    public int MaxArea(int[] height) {
        
    }
}
```

```java
class Solution {
    public int maxArea(int[] height) {
        
    }
}
```

```python
class Solution:
    def maxArea(self, height: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int MaxArea(int[] height) {
        int l = 0, r = height.Length - 1, best = 0;
        while (l < r) {
            best = Math.Max(best, (r - l) * Math.Min(height[l], height[r]));
            if (height[l] < height[r]) l++; else r--;
        }
        return best;
    }
}
```

```java
class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, (r - l) * Math.min(height[l], height[r]));
            if (height[l] < height[r]) l++; else r--;
        }
        return best;
    }
}
```

```python
class Solution:
    def maxArea(self, height: List[int]) -> int:
        l, r, best = 0, len(height) - 1, 0
        while l < r:
            best = max(best, (r - l) * min(height[l], height[r]))
            if height[l] < height[r]:
                l += 1
            else:
                r -= 1
        return best
```

## Explain
**Time** O(n), **space** O(1). Each move safely discards the shorter wall, because every remaining pair using it is narrower and no taller.
