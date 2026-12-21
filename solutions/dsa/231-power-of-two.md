# 231. Power of Two
note: Recursively: n is a power of two if n == 1, or n is even and n/2 is one; with bits, a power of two has exactly one set bit, so n > 0 && (n & (n−1)) == 0.
tags: Math, Bit Manipulation, Recursion

## Problem
Given an integer `n`, return `true` if it equals `2^x` for some integer `x ≥ 0`, and `false` otherwise.

## Examples
**Example 1**
```text
Input:  n = 1
Output: true
```
1 = 2^0.

**Example 2**
```text
Input:  n = 64
Output: true
```

**Example 3**
```text
Input:  n = 6
Output: false
```

## Constraints
- −2^31 ≤ n ≤ 2^31 − 1

## Follow-up
Can you solve it without loops or recursion?

## Hint 1
Zero and negative numbers are never powers of two. Handle them first.

## Hint 2
If `n` is a power of two bigger than 1, it's even and `n / 2` is also a power of two. That's a recursion that ends at 1.

## Hint 3
In binary, a power of two is a single `1` followed by zeros. `n − 1` flips that 1 to 0 and all the zeros to 1s, so `n & (n − 1)` is 0 exactly for powers of two.

## Starter
```csharp
public class Solution {
    public bool IsPowerOfTwo(int n) {
        
    }
}
```

```java
class Solution {
    public boolean isPowerOfTwo(int n) {
        
    }
}
```

```python
class Solution:
    def isPowerOfTwo(self, n: int) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isPowerOfTwo(int n) {

    }
};
```

## Tests
- `Solution().isPowerOfTwo(1)` => `True`
- `Solution().isPowerOfTwo(64)` => `True`
- `Solution().isPowerOfTwo(6)` => `False`
- `Solution().isPowerOfTwo(0)` => `False`
- `Solution().isPowerOfTwo(-8)` => `False`
- `Solution().isPowerOfTwo(1073741824)` => `True`

## Understanding
The traps are `0` and negatives: `-8` is not `2^x` for any integer x ≥ 0, and `0 & -1 == 0` would wrongly pass the bit test without the `n > 0` check.

## Approach 1: Recursion (divide by two)
### Intuition
Base cases: `n ≤ 0` → false, `n == 1` → true. Recursive case: an odd number above 1 can't be a power of two; an even one is a power of two exactly when `n / 2` is.

```csharp
public class Solution {
    public bool IsPowerOfTwo(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        return n % 2 == 0 && IsPowerOfTwo(n / 2);
    }
}
```

```java
class Solution {
    public boolean isPowerOfTwo(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        return n % 2 == 0 && isPowerOfTwo(n / 2);
    }
}
```

```python
class Solution:
    def isPowerOfTwo(self, n: int) -> bool:
        if n <= 0:
            return False
        if n == 1:
            return True
        return n % 2 == 0 and self.isPowerOfTwo(n // 2)
```

```cpp
class Solution {
public:
    bool isPowerOfTwo(int n) {
        if (n <= 0) return false;
        if (n == 1) return true;
        return n % 2 == 0 && isPowerOfTwo(n / 2);
    }
};
```

### Complexity
- **Time:** O(log n)
- **Space:** O(log n) call stack (at most 31 levels)

## Approach 2: Bit trick
### Algorithm
Return `n > 0 && (n & (n − 1)) == 0`.

```csharp
public class Solution {
    public bool IsPowerOfTwo(int n) => n > 0 && (n & (n - 1)) == 0;
}
```

```java
class Solution {
    public boolean isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; }
}
```

```python
class Solution:
    def isPowerOfTwo(self, n: int) -> bool:
        return n > 0 and n & (n - 1) == 0
```

```cpp
class Solution {
public:
    bool isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; }   // exactly one bit set
};
```

### Dry run
| n | binary | n − 1 | n & (n − 1) | result |
|---|--------|-------|-------------|--------|
| 64 | 1000000 | 0111111 | 0 | true |
| 6 | 110 | 101 | 100 | false |
| 0 | — | — | (n > 0 fails) | false |

### Complexity
- **Time:** O(1)
- **Space:** O(1)

## Explain
Give the recursion to show the base cases clearly, then the bit trick as the follow-up answer. `n & (n − 1)` clears the lowest set bit; it comes back in the Bit manipulation lesson (counting bits, *Number of 1 Bits*). In .NET you can also write `BitOperations.IsPow2(n)`.
