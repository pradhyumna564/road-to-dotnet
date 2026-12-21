# 11. Container With Most Water
note: Start with the widest container and always move the shorter wall inward — the shorter wall can never do better with any other partner.
tags: Two Pointers, Array, Greedy

## Problem
You get an array `height` of `n` non-negative integers. Picture a vertical line at every index `i` with height `height[i]`.

Choose **two** lines. Together with the x-axis they form a container. It holds `min(height[i], height[j]) × (j − i)` units of water (the water level is set by the shorter line). Return the largest amount any pair can hold. The container can't be tilted.

## Examples
**Example 1**
```text
Input:  height = [2, 7, 4, 1, 6, 3]
Output: 18
```
Lines at index 1 (height 7) and index 4 (height 6): min(7, 6) × (4 − 1) = 6 × 3 = 18.

**Example 2**
```text
Input:  height = [3, 3]
Output: 3
```

**Example 3**
```text
Input:  height = [1, 8, 6, 2, 5, 4, 8, 3, 7]
Output: 49
```
Index 1 (8) and index 8 (7): 7 × 7 = 49.

## Constraints
- 2 ≤ n ≤ 10^5
- 0 ≤ height[i] ≤ 10^4

## Hint 1
The area depends on the width and on the shorter of the two lines. Which pair has the biggest width?

## Hint 2
Start at the two ends. Moving either pointer inward makes the width smaller, so the only hope of a larger area is a taller *shorter wall*.

## Hint 3
Always move the pointer at the shorter line. That shorter line can't do better with any other partner: every other partner gives a smaller width, and the height is still capped by the shorter line itself.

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

```cpp
class Solution {
public:
    int maxArea(vector<int>& height) {

    }
};
```

## Tests
- `Solution().maxArea([2, 7, 4, 1, 6, 3])` => `18`
- `Solution().maxArea([3, 3])` => `3`
- `Solution().maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7])` => `49`
- `Solution().maxArea([1, 2, 4, 3])` => `4`
- `Solution().maxArea([0, 0, 0])` => `0`

## Understanding
Don't confuse this with *Trapping Rain Water*. Here only **two** lines matter and the lines in between don't block anything. The difficulty is that there are n²/2 pairs. The two-pointer idea works by proving that, at each step, one of the two lines can be thrown away for good.

Here's why the shorter line can be dropped. Say `height[l] ≤ height[r]`. Any container that uses `l` with some other `r' < r` has a smaller width, and its height is at most `height[l]`. So it can't beat the container `(l, r)` you just measured. Line `l` is finished, so do `l++`.

## Approach 1: Every pair
```csharp
public class Solution {
    public int MaxArea(int[] height) {
        int best = 0;
        for (int i = 0; i < height.Length; i++)
            for (int j = i + 1; j < height.Length; j++)
                best = Math.Max(best, Math.Min(height[i], height[j]) * (j - i));
        return best;
    }
}
```

```java
class Solution {
    public int maxArea(int[] height) {
        int best = 0;
        for (int i = 0; i < height.length; i++)
            for (int j = i + 1; j < height.length; j++)
                best = Math.max(best, Math.min(height[i], height[j]) * (j - i));
        return best;
    }
}
```

```python
class Solution:
    def maxArea(self, height: List[int]) -> int:
        n = len(height)
        return max(min(height[i], height[j]) * (j - i)
                   for i in range(n) for j in range(i + 1, n))
```

```cpp
class Solution {
public:
    int maxArea(vector<int>& height) {
        int best = 0, n = height.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                best = max(best, min(height[i], height[j]) * (j - i));
        return best;
    }
};
```

### Complexity
- **Time:** O(n²) — 5 × 10^9 pairs for n = 10^5. Times out.
- **Space:** O(1)

## Approach 2: Two pointers, move the shorter wall
### Algorithm
1. `l = 0`, `r = n − 1`, `best = 0`.
2. While `l < r`: `best = max(best, min(h[l], h[r]) × (r − l))`. If `h[l] < h[r]`, do `l++`; otherwise do `r--`.

```csharp
public class Solution {
    public int MaxArea(int[] height) {
        int l = 0, r = height.Length - 1, best = 0;
        while (l < r) {
            best = Math.Max(best, Math.Min(height[l], height[r]) * (r - l));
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
            best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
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
            best = max(best, min(height[l], height[r]) * (r - l))
            if height[l] < height[r]:
                l += 1
            else:
                r -= 1
        return best
```

```cpp
class Solution {
public:
    int maxArea(vector<int>& height) {
        int l = 0, r = (int)height.size() - 1, best = 0;
        while (l < r) {
            best = max(best, min(height[l], height[r]) * (r - l));
            if (height[l] < height[r]) l++; else r--;   // move the shorter wall
        }
        return best;
    }
};
```

### Dry run — `height = [2, 7, 4, 1, 6, 3]`
| l (h) | r (h) | area | best | move |
|-------|-------|------|------|------|
| 0 (2) | 5 (3) | 2 × 5 = 10 | 10 | 2 < 3 → l++ |
| 1 (7) | 5 (3) | 3 × 4 = 12 | 12 | 3 shorter → r-- |
| 1 (7) | 4 (6) | 6 × 3 = 18 | 18 | 6 shorter → r-- |
| 1 (7) | 3 (1) | 1 × 2 = 2 | 18 | r-- |
| 1 (7) | 2 (4) | 4 × 1 = 4 | 18 | r-- → stop |

### Complexity
- **Time:** O(n) — each step drops one line.
- **Space:** O(1)

## Explain
Approach 2 is optimal. Interviewers mostly care about the **proof**: moving the taller wall can never help, because the width shrinks while the height is still capped by the shorter wall. When the heights are equal, moving either pointer is fine.
