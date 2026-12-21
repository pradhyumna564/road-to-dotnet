# 69. Sqrt(x)
note: Find the first r with r·r > x (using 64-bit math), then the answer is r − 1.
tags: Math, Binary Search

## Problem
Given a non-negative integer `x`, return the integer part of its square root, i.e. the largest integer `r` with `r × r ≤ x`. You may not use a built-in power or square-root function.

## Examples
**Example 1**
```text
Input:  x = 15
Output: 3
```
3 × 3 = 9 ≤ 15, but 4 × 4 = 16 > 15.

**Example 2**
```text
Input:  x = 16
Output: 4
```

**Example 3**
```text
Input:  x = 0
Output: 0
```

## Constraints
- 0 ≤ x ≤ 2^31 − 1

## Hint 1
As `r` grows, `r × r ≤ x` is true, true, …, then false forever. What does that shape suggest?

## Hint 2
Binary-search the boundary. The answer is at most `x` (and at most 46340 for 32-bit `x`).

## Hint 3
Find the first `r` in `[0, x + 1]` with `r × r > x`, then return `r − 1`. Compute `r × r` in 64-bit to avoid overflow.

## Starter
```csharp
public class Solution {
    public int MySqrt(int x) {
        
    }
}
```

```java
class Solution {
    public int mySqrt(int x) {
        
    }
}
```

```python
class Solution:
    def mySqrt(self, x: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int mySqrt(int x) {

    }
};
```

## Tests
- `Solution().mySqrt(15)` => `3`
- `Solution().mySqrt(16)` => `4`
- `Solution().mySqrt(0)` => `0`
- `Solution().mySqrt(1)` => `1`
- `Solution().mySqrt(2147395599)` => `46339`
- `Solution().mySqrt(2147483647)` => `46340`

## Understanding
It's a search for the **last** `r` where a condition holds, which equals (first `r` where it fails) − 1, so the lower-bound template applies. The trap is overflow: in C# and Java `mid * mid` overflows `int` once `mid` passes 46340, so cast to `long`.

## Approach 1: Count upwards
```csharp
public class Solution {
    public int MySqrt(int x) {
        long r = 0;
        while ((r + 1) * (r + 1) <= x) r++;
        return (int)r;
    }
}
```

```java
class Solution {
    public int mySqrt(int x) {
        long r = 0;
        while ((r + 1) * (r + 1) <= x) r++;
        return (int) r;
    }
}
```

```python
class Solution:
    def mySqrt(self, x: int) -> int:
        r = 0
        while (r + 1) * (r + 1) <= x:
            r += 1
        return r
```

```cpp
class Solution {
public:
    int mySqrt(int x) {
        long long r = 0;
        while ((r + 1) * (r + 1) <= x) r++;
        return r;
    }
};
```

### Complexity
- **Time:** O(√x), about 46,000 steps at most. That's acceptable, but it isn't logarithmic.
- **Space:** O(1)

## Approach 2: Binary search for the boundary
### Algorithm
1. `lo = 0`, `hi = x + 1` (as `long`); find the first `r` with `r × r > x`.
2. While `lo < hi`: if `mid × mid > x`, `hi = mid`; else `lo = mid + 1`.
3. Return `lo − 1`.

```csharp
public class Solution {
    public int MySqrt(int x) {
        long lo = 0, hi = (long)x + 1;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (mid * mid > x) hi = mid;
            else lo = mid + 1;
        }
        return (int)(lo - 1);
    }
}
```

```java
class Solution {
    public int mySqrt(int x) {
        long lo = 0, hi = (long) x + 1;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (mid * mid > x) hi = mid;
            else lo = mid + 1;
        }
        return (int) (lo - 1);
    }
}
```

```python
class Solution:
    def mySqrt(self, x: int) -> int:
        lo, hi = 0, x + 1
        while lo < hi:
            mid = (lo + hi) // 2
            if mid * mid > x:
                hi = mid
            else:
                lo = mid + 1
        return lo - 1
```

```cpp
class Solution {
public:
    int mySqrt(int x) {
        long long lo = 0, hi = (long long)x + 1;   // first r with r*r > x
        while (lo < hi) {
            long long mid = lo + (hi - lo) / 2;
            if (mid * mid > x) hi = mid;
            else lo = mid + 1;
        }
        return lo - 1;
    }
};
```

### Dry run — `x = 15`
| lo | hi | mid | mid² > 15? | action |
|----|----|-----|------------|--------|
| 0 | 16 | 8 | 64 yes | hi = 8 |
| 0 | 8 | 4 | 16 yes | hi = 4 |
| 0 | 4 | 2 | 4 no | lo = 3 |
| 3 | 4 | 3 | 9 no | lo = 4 |
| 4 | 4 | | | return 4 − 1 = **3** |

### Complexity
- **Time:** O(log x)
- **Space:** O(1)

## Explain
Give Approach 2 and mention the 64-bit multiplication. If asked for something faster, Newton's method (`r = (r + x / r) / 2`, starting at `r = x`) converges quadratically. The "find the last r with r² ≤ x" pattern returns in *Koko Eating Bananas* and the other binary-search-on-the-answer problems.
