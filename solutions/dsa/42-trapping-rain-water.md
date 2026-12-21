# 42. Trapping Rain Water
note: Water above a bar = min(tallest bar to its left, tallest to its right) − its height. Two pointers let you settle the side whose max is smaller without knowing the other side fully.
tags: Two Pointers, Array, Dynamic Programming, Stack

## Problem
`height[i]` is the height of a bar of width 1 at position `i` in an elevation map. After it rains, water collects in the dips between bars. Return the total units of water held.

## Examples
**Example 1**
```text
Input:  height = [3, 0, 2, 0, 4]
Output: 7
```
Above index 1: min(3, 4) − 0 = 3. Index 2: min(3, 4) − 2 = 1. Index 3: min(3, 4) − 0 = 3. Total 3 + 1 + 3 = 7.

**Example 2**
```text
Input:  height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]
Output: 6
```

**Example 3**
```text
Input:  height = [5, 4, 3]
Output: 0
```
The ground only slopes down, so the water runs off.

## Constraints
- 1 ≤ n ≤ 2 × 10^4
- 0 ≤ height[i] ≤ 10^5

## Hint 1
Don't think about "pools"; think about **one column at a time**. How high can water stand above column `i`?

## Hint 2
The water level at `i` is `min(maxLeft[i], maxRight[i])`, where those are the tallest bars at or before `i` and at or after `i`. Water = that level − `height[i]`. Two pre-computed arrays give an O(n) solution.

## Hint 3
To use O(1) space: keep `l`, `r`, `leftMax` and `rightMax`. If `leftMax < rightMax`, column `l` is limited by `leftMax` — the right side is surely at least as tall — so settle `l` and move it. Otherwise settle `r`.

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

```cpp
class Solution {
public:
    int trap(vector<int>& height) {

    }
};
```

## Tests
- `Solution().trap([3, 0, 2, 0, 4])` => `7`
- `Solution().trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])` => `6`
- `Solution().trap([5, 4, 3])` => `0`
- `Solution().trap([4, 2, 0, 3, 2, 5])` => `9`
- `Solution().trap([1])` => `0`

## Understanding
The trick is to change the question from "how big is each pool?" (hard) to "how much water sits on top of each column?" (easy). Water above column `i` rises until it spills over the lower of the two highest walls around it:

`water[i] = min(maxLeft[i], maxRight[i]) − height[i]`

where both maxima include `height[i]` itself, so the value is never negative. The approaches below differ only in how they get `maxLeft` and `maxRight`.

## Approach 1: Brute force per column
For each column, scan left and right for the tallest bars.

```csharp
public class Solution {
    public int Trap(int[] height) {
        int total = 0, n = height.Length;
        for (int i = 0; i < n; i++) {
            int ml = 0, mr = 0;
            for (int j = 0; j <= i; j++) ml = Math.Max(ml, height[j]);
            for (int j = i; j < n; j++) mr = Math.Max(mr, height[j]);
            total += Math.Min(ml, mr) - height[i];
        }
        return total;
    }
}
```

```java
class Solution {
    public int trap(int[] height) {
        int total = 0, n = height.length;
        for (int i = 0; i < n; i++) {
            int ml = 0, mr = 0;
            for (int j = 0; j <= i; j++) ml = Math.max(ml, height[j]);
            for (int j = i; j < n; j++) mr = Math.max(mr, height[j]);
            total += Math.min(ml, mr) - height[i];
        }
        return total;
    }
}
```

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        return sum(min(max(height[:i + 1]), max(height[i:])) - h for i, h in enumerate(height))
```

```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        int total = 0, n = height.size();
        for (int i = 0; i < n; i++) {
            int ml = 0, mr = 0;
            for (int j = 0; j <= i; j++) ml = max(ml, height[j]);
            for (int j = i; j < n; j++) mr = max(mr, height[j]);
            total += min(ml, mr) - height[i];
        }
        return total;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Prefix and suffix maxima
### Intuition
The brute force recomputes the same maxima over and over. Compute them once: `maxLeft` from left to right and `maxRight` from right to left. This is the same idea as a prefix sum, but with `max` instead of `+`.

```csharp
public class Solution {
    public int Trap(int[] height) {
        int n = height.Length, total = 0;
        int[] ml = new int[n], mr = new int[n];
        for (int i = 0; i < n; i++) ml[i] = Math.Max(i > 0 ? ml[i - 1] : 0, height[i]);
        for (int i = n - 1; i >= 0; i--) mr[i] = Math.Max(i < n - 1 ? mr[i + 1] : 0, height[i]);
        for (int i = 0; i < n; i++) total += Math.Min(ml[i], mr[i]) - height[i];
        return total;
    }
}
```

```java
class Solution {
    public int trap(int[] height) {
        int n = height.length, total = 0;
        int[] ml = new int[n], mr = new int[n];
        for (int i = 0; i < n; i++) ml[i] = Math.max(i > 0 ? ml[i - 1] : 0, height[i]);
        for (int i = n - 1; i >= 0; i--) mr[i] = Math.max(i < n - 1 ? mr[i + 1] : 0, height[i]);
        for (int i = 0; i < n; i++) total += Math.min(ml[i], mr[i]) - height[i];
        return total;
    }
}
```

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        ml = list(itertools.accumulate(height, max))
        mr = list(itertools.accumulate(reversed(height), max))[::-1]
        return sum(min(a, b) - h for a, b, h in zip(ml, mr, height))
```

```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        int n = height.size(), total = 0;
        vector<int> ml(n), mr(n);
        for (int i = 0; i < n; i++) ml[i] = max(i > 0 ? ml[i - 1] : 0, height[i]);
        for (int i = n - 1; i >= 0; i--) mr[i] = max(i < n - 1 ? mr[i + 1] : 0, height[i]);
        for (int i = 0; i < n; i++) total += min(ml[i], mr[i]) - height[i];
        return total;
    }
};
```

### Complexity
- **Time:** O(n) — three passes.
- **Space:** O(n) — two extra arrays.

## Approach 3: Two pointers
### Intuition
You don't need both maxima exactly, only the **smaller** one. Keep `leftMax` (the tallest seen from the left up to `l`) and `rightMax` (the tallest seen from the right down to `r`). If `leftMax < rightMax`, then the true `maxRight[l]` is at least `rightMax`, which is bigger than `leftMax`. So the water at `l` is exactly `leftMax − height[l]`. Settle it and move `l` right. Otherwise, by the mirror argument, settle `r` and move it left.

### Algorithm
1. `l = 0`, `r = n − 1`, `leftMax = rightMax = total = 0`.
2. While `l < r`:
   - update `leftMax = max(leftMax, h[l])` and `rightMax = max(rightMax, h[r])`;
   - if `leftMax < rightMax`: `total += leftMax − h[l]`, `l++`;
   - else: `total += rightMax − h[r]`, `r--`.

```csharp
public class Solution {
    public int Trap(int[] height) {
        int l = 0, r = height.Length - 1, leftMax = 0, rightMax = 0, total = 0;
        while (l < r) {
            leftMax = Math.Max(leftMax, height[l]);
            rightMax = Math.Max(rightMax, height[r]);
            if (leftMax < rightMax) total += leftMax - height[l++];
            else total += rightMax - height[r--];
        }
        return total;
    }
}
```

```java
class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1, leftMax = 0, rightMax = 0, total = 0;
        while (l < r) {
            leftMax = Math.max(leftMax, height[l]);
            rightMax = Math.max(rightMax, height[r]);
            if (leftMax < rightMax) total += leftMax - height[l++];
            else total += rightMax - height[r--];
        }
        return total;
    }
}
```

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        l, r = 0, len(height) - 1
        left_max = right_max = total = 0
        while l < r:
            left_max = max(left_max, height[l])
            right_max = max(right_max, height[r])
            if left_max < right_max:
                total += left_max - height[l]
                l += 1
            else:
                total += right_max - height[r]
                r -= 1
        return total
```

```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        int l = 0, r = (int)height.size() - 1, leftMax = 0, rightMax = 0, total = 0;
        while (l < r) {
            leftMax = max(leftMax, height[l]);
            rightMax = max(rightMax, height[r]);
            if (leftMax < rightMax) total += leftMax - height[l++];   // left side is the limit
            else total += rightMax - height[r--];
        }
        return total;
    }
};
```

### Dry run — `height = [3, 0, 2, 0, 4]`
| l | r | leftMax | rightMax | settle | water | total |
|---|---|---------|----------|--------|-------|-------|
| 0 | 4 | 3 | 4 | l (3 < 4) | 3 − 3 = 0 | 0 |
| 1 | 4 | 3 | 4 | l | 3 − 0 = 3 | 3 |
| 2 | 4 | 3 | 4 | l | 3 − 2 = 1 | 4 |
| 3 | 4 | 3 | 4 | l | 3 − 0 = 3 | 7 |
| 4 | 4 | — | — | stop | | **7** |

### Complexity
- **Time:** O(n) — one pass.
- **Space:** O(1)

## Explain
Present the approaches in this order: brute force → prefix/suffix maxima (O(n) space) → two pointers (O(1) space). The step interviewers want explained is the jump from 2 to 3: you only need the *smaller* side's max, and the side with the smaller running max is already settled.

A monotonic stack is a fourth O(n) method that fills water layer by layer. It's covered in the Stack lesson.
