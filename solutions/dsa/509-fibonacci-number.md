# 509. Fibonacci Number
note: F(n) = F(n−1) + F(n−2) — naive recursion is exponential; memoize it, or just keep the last two values in a loop.
tags: Math, Dynamic Programming, Recursion, Memoization

## Problem
The Fibonacci sequence starts `F(0) = 0`, `F(1) = 1`, and every later term is the sum of the previous two: `F(n) = F(n − 1) + F(n − 2)`. Given `n`, return `F(n)`.

## Examples
**Example 1**
```text
Input:  n = 2
Output: 1
```
F(2) = F(1) + F(0) = 1 + 0.

**Example 2**
```text
Input:  n = 4
Output: 3
```
The sequence is 0, 1, 1, 2, 3.

**Example 3**
```text
Input:  n = 0
Output: 0
```

## Constraints
- 0 ≤ n ≤ 30

## Hint 1
The definition already is a recursive function: two base cases and one recursive rule.

## Hint 2
Draw the call tree for `F(5)`. How many times is `F(2)` computed?

## Hint 3
Store each answer once it's computed (memoization), or build up from `F(0)` and `F(1)` keeping only the last two values.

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

```cpp
class Solution {
public:
    int fib(int n) {

    }
};
```

## Tests
- `Solution().fib(2)` => `1`
- `Solution().fib(4)` => `3`
- `Solution().fib(0)` => `0`
- `Solution().fib(1)` => `1`
- `Solution().fib(20)` => `6765`

## Understanding
This is the "hello world" of recursion and of dynamic programming. The point isn't the answer, it's seeing **why** the direct recursion is slow (overlapping sub-calls) and how caching fixes it. With n ≤ 30 even the slow version passes, but it makes about 2.7 million calls for n = 30.

## Approach 1: Plain recursion
```csharp
public class Solution {
    public int Fib(int n) => n < 2 ? n : Fib(n - 1) + Fib(n - 2);
}
```

```java
class Solution {
    public int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        return n if n < 2 else self.fib(n - 1) + self.fib(n - 2)
```

```cpp
class Solution {
public:
    int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
};
```

### Complexity
- **Time:** O(φⁿ) ≈ O(1.6ⁿ)
- **Space:** O(n) call stack

## Approach 2: Recursion with memoization
### Intuition
There are only n + 1 different inputs. Remember each result the first time, and every later call for it becomes a lookup.

```csharp
public class Solution {
    private readonly Dictionary<int, int> memo = new();
    public int Fib(int n) {
        if (n < 2) return n;
        if (memo.TryGetValue(n, out int v)) return v;
        return memo[n] = Fib(n - 1) + Fib(n - 2);
    }
}
```

```java
class Solution {
    private final Map<Integer, Integer> memo = new HashMap<>();
    public int fib(int n) {
        if (n < 2) return n;
        Integer v = memo.get(n);
        if (v != null) return v;
        int r = fib(n - 1) + fib(n - 2);
        memo.put(n, r);
        return r;
    }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        @functools.cache
        def f(k):
            return k if k < 2 else f(k - 1) + f(k - 2)
        return f(n)
```

```cpp
class Solution {
    unordered_map<int, int> memo;
public:
    int fib(int n) {
        if (n < 2) return n;
        auto it = memo.find(n);
        if (it != memo.end()) return it->second;
        return memo[n] = fib(n - 1) + fib(n - 2);
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 3: Iterate with two variables
### Algorithm
1. `a = 0` (F(0)), `b = 1` (F(1)).
2. Repeat n times: `(a, b) = (b, a + b)`.
3. Return `a`.

```csharp
public class Solution {
    public int Fib(int n) {
        int a = 0, b = 1;
        for (int i = 0; i < n; i++) (a, b) = (b, a + b);
        return a;
    }
}
```

```java
class Solution {
    public int fib(int n) {
        int a = 0, b = 1;
        for (int i = 0; i < n; i++) { int t = a + b; a = b; b = t; }
        return a;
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

```cpp
class Solution {
public:
    int fib(int n) {
        int a = 0, b = 1;
        for (int i = 0; i < n; i++) { int t = a + b; a = b; b = t; }
        return a;
    }
};
```

### Dry run — `n = 4`
| i | a | b |
|---|---|---|
| start | 0 | 1 |
| 0 | 1 | 1 |
| 1 | 1 | 2 |
| 2 | 2 | 3 |
| 3 | **3** | 5 |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Walk through all three: the plain recursion (and why it's exponential), the memoized version (top-down DP), and the two-variable loop (bottom-up DP with O(1) space). An O(log n) solution exists using matrix powers or fast doubling; mention it only if asked.
