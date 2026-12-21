# 70. Climbing Stairs
note: ways(n) = ways(n − 1) + ways(n − 2): the last move was either 1 step or 2 steps.

## Problem
You climb a staircase of n steps, taking 1 or 2 steps at a time. Count the distinct ways to reach the top.

## Hint 1
Think about the very last move onto step n. Where could you have been just before it?

## Hint 2
Either on step n − 1 (then a 1-step) or on step n − 2 (then a 2-step). So ways(n) = ways(n − 1) + ways(n − 2).

## Hint 3
That's the Fibonacci recurrence. Build it bottom-up with two variables instead of recursing.

## Starter
```csharp
public class Solution {
    public int ClimbStairs(int n) {
        
    }
}
```

```java
class Solution {
    public int climbStairs(int n) {
        
    }
}
```

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int climbStairs(int n) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int ClimbStairs(int n) {
        int a = 1, b = 1;                    // ways to reach step i-1 and step i
        for (int i = 2; i <= n; i++) (a, b) = (b, a + b);
        return b;
    }
}
```

```java
class Solution {
    public int climbStairs(int n) {
        int a = 1, b = 1;
        for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }
        return b;
    }
}
```

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        a, b = 1, 1  # ways to reach step i-1 and step i
        for _ in range(2, n + 1):
            a, b = b, a + b
        return b
```

```cpp
class Solution {
public:
    int climbStairs(int n) {
        int a = 1, b = 1;                          // ways to reach step i-2 and i-1
        for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }
        return b;
    }
};
```

## Explain
**Time** O(n), **space** O(1). This is the template for most 1-D DP: define the state, find the recurrence from the last choice, then fill in order.
