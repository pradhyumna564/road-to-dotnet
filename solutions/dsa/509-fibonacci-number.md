# 509. Fibonacci Number
note: Each value only depends on the previous two — keep two variables instead of recursing.

## Problem
Compute the n-th Fibonacci number, where F(0) = 0, F(1) = 1 and each later number is the sum of the two before it.

## Hint 1
The direct recursive definition works but recomputes the same values exponentially many times.

## Hint 2
Memoise results, or build up from the bottom: F(2), F(3), … each needs only the two previous values.

## Hint 3
Keep a = F(i−1), b = F(i) and repeat (a, b) = (b, a + b) n − 1 times.

## Starter
```csharp
public class Solution {
    public int Fib(int n) {
        
    }
}
```

```java
class Solution {
    public int fib(int n) {
        
    }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int Fib(int n) {
        if (n < 2) return n;
        int a = 0, b = 1;
        for (int i = 2; i <= n; i++) (a, b) = (b, a + b);
        return b;
    }
}
```

```java
class Solution {
    public int fib(int n) {
        if (n < 2) return n;
        int a = 0, b = 1;
        for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }
        return b;
    }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        a, b = 0, 1
        for _ in range(n):
            a, b = b, a + b
        return a
```

## Explain
**Time** O(n), **space** O(1). It's the gentlest introduction to recursion → memoisation → bottom-up DP.
