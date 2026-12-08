# 50. Pow(x, n)
note: Fast exponentiation: xⁿ = (x^(n/2))², times x once more if n is odd; handle negative n with 1/x.

## Problem
Compute x raised to an integer power n (n can be negative) faster than multiplying n times.

## Hint 1
x¹⁰ = (x⁵)². Halving the exponent each step needs only about log n multiplications.

## Hint 2
If n is odd, pull out one x: x⁹ = x · (x⁴)².

## Hint 3
For negative n use (1/x)^(−n). Convert n to a 64-bit number first — negating the smallest 32-bit int overflows.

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

## Solution
```csharp
public class Solution {
    public double MyPow(double x, int n) {
        long e = n;
        if (e < 0) { x = 1 / x; e = -e; }
        double result = 1;
        while (e > 0) {
            if ((e & 1) == 1) result *= x;
            x *= x;
            e >>= 1;
        }
        return result;
    }
}
```

```java
class Solution {
    public double myPow(double x, int n) {
        long e = n;
        if (e < 0) { x = 1 / x; e = -e; }
        double result = 1;
        while (e > 0) {
            if ((e & 1) == 1) result *= x;
            x *= x;
            e >>= 1;
        }
        return result;
    }
}
```

```python
class Solution:
    def myPow(self, x: float, n: int) -> float:
        if n < 0:
            x, n = 1 / x, -n
        result = 1.0
        while n:
            if n & 1:
                result *= x
            x *= x
            n >>= 1
        return result
```

## Explain
**Time** O(log n), **space** O(1) with the loop (binary exponentiation reads the bits of n).
