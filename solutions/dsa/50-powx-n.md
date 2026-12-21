# 50. Pow(x, n)
note: Fast power — x^n = (x^(n/2))², times x if n is odd; handle negative n as 1/x^(−n) using a long so −2^31 doesn't overflow.
tags: Math, Recursion

## Problem
Implement `pow(x, n)`: return `x` raised to the integer power `n`. `n` can be negative or zero.

## Examples
**Example 1**
```text
Input:  x = 2.0, n = 10
Output: 1024.0
```

**Example 2**
```text
Input:  x = 2.1, n = 3
Output: 9.261
```

**Example 3**
```text
Input:  x = 2.0, n = -2
Output: 0.25
```
2^−2 = 1 / 2² = 1/4.

## Constraints
- −100.0 < x < 100.0
- −2^31 ≤ n ≤ 2^31 − 1
- n is an integer; either x ≠ 0 or n > 0
- −10^4 ≤ x^n ≤ 10^4

## Hint 1
Multiplying x by itself n times works, but n can be about two billion.

## Hint 2
`x^10 = (x^5)²` and `x^5 = x · (x^2)²`. Each step halves the exponent.

## Hint 3
Compute `half = pow(x, n / 2)` **once**, return `half * half` (or `half * half * x` if n is odd). For negative n use `1 / pow(x, −n)`, with −n stored in a `long`.

## Starter
```csharp
public class Solution {
    public double MyPow(double x, int n) {
        
    }
}
```

```java
class Solution {
    public double myPow(double x, int n) {
        
    }
}
```

```python
class Solution:
    def myPow(self, x: float, n: int) -> float:
        pass
```

```cpp
class Solution {
public:
    double myPow(double x, int n) {

    }
};
```

## Tests
- `Solution().myPow(2.0, 10)` => `1024.0`
- `round(Solution().myPow(2.1, 3), 5)` => `9.261`
- `Solution().myPow(2.0, -2)` => `0.25`
- `Solution().myPow(5.0, 0)` => `1.0`
- `Solution().myPow(-2.0, 3)` => `-8.0`
- `round(Solution().myPow(0.5, 20), 10)` => `round(0.5 ** 20, 10)`

## Understanding
Two traps: speed (n up to about 2 × 10^9 needs O(log n)) and the edge `n = int.MinValue`, whose negation doesn't fit in an `int`. Convert n to `long` before negating. Floating-point results can differ in the last digits between methods, so the tests round.

## Approach 1: Multiply n times
```csharp
public class Solution {
    public double MyPow(double x, int n) {
        long N = n;
        if (N < 0) { x = 1 / x; N = -N; }
        double r = 1;
        for (long i = 0; i < N; i++) r *= x;
        return r;
    }
}
```

```java
class Solution {
    public double myPow(double x, int n) {
        long N = n;
        if (N < 0) { x = 1 / x; N = -N; }
        double r = 1;
        for (long i = 0; i < N; i++) r *= x;
        return r;
    }
}
```

```python
class Solution:
    def myPow(self, x: float, n: int) -> float:
        if n < 0:
            x, n = 1 / x, -n
        r = 1.0
        for _ in range(n):
            r *= x
        return r
```

```cpp
class Solution {
public:
    double myPow(double x, int n) {
        long long N = n;                           // -2^31 has no positive int
        if (N < 0) { x = 1 / x; N = -N; }
        double r = 1;
        for (long long i = 0; i < N; i++) r *= x;
        return r;
    }
};
```

### Complexity
- **Time:** O(|n|), too slow for |n| near 2^31.
- **Space:** O(1)

## Approach 2: Recursive fast power
### Algorithm
1. `N = (long)n`; if `N < 0`: `x = 1/x`, `N = −N`.
2. `pow(x, N)`: if `N == 0` return 1; `half = pow(x, N / 2)`; return `N` even ? `half²` : `half² · x`.

```csharp
public class Solution {
    public double MyPow(double x, int n) {
        long N = n;
        if (N < 0) { x = 1 / x; N = -N; }
        return Pow(x, N);
    }
    private double Pow(double x, long n) {
        if (n == 0) return 1.0;
        double half = Pow(x, n / 2);
        return n % 2 == 0 ? half * half : half * half * x;
    }
}
```

```java
class Solution {
    public double myPow(double x, int n) {
        long N = n;
        if (N < 0) { x = 1 / x; N = -N; }
        return pow(x, N);
    }
    private double pow(double x, long n) {
        if (n == 0) return 1.0;
        double half = pow(x, n / 2);
        return n % 2 == 0 ? half * half : half * half * x;
    }
}
```

```python
class Solution:
    def myPow(self, x: float, n: int) -> float:
        def p(x, n):
            if n == 0:
                return 1.0
            half = p(x, n // 2)
            return half * half if n % 2 == 0 else half * half * x
        if n < 0:
            x, n = 1 / x, -n
        return p(x, n)
```

```cpp
class Solution {
public:
    double myPow(double x, int n) {
        long long N = n;
        if (N < 0) { x = 1 / x; N = -N; }
        return power(x, N);
    }
private:
    double power(double x, long long n) {
        if (n == 0) return 1.0;
        double half = power(x, n / 2);             // one recursive call, used twice
        return n % 2 == 0 ? half * half : half * half * x;
    }
};
```

### Dry run — `x = 2, n = 10`
| call | n | half | returns |
|------|---|------|---------|
| p(2, 10) | 10 | p(2, 5) = 32 | 32 · 32 = **1024** |
| p(2, 5) | 5 | p(2, 2) = 4 | 4 · 4 · 2 = 32 |
| p(2, 2) | 2 | p(2, 1) = 2 | 2 · 2 = 4 |
| p(2, 1) | 1 | p(2, 0) = 1 | 1 · 1 · 2 = 2 |
| p(2, 0) | 0 | — | 1 |

### Complexity
- **Time:** O(log |n|)
- **Space:** O(log |n|) call stack (about 32 levels)

## Explain
Give Approach 2 and call out the two classic bugs: calling `Pow(x, n/2)` twice (that's O(n) again) and negating `int.MinValue`. The iterative version reads n's bits from low to high: square `x` each step and multiply it into the result when the bit is 1. It's the same idea with O(1) space.
