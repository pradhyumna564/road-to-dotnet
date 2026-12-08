## Base case and recursive case
```csharp
int Factorial(int n) => n <= 1 ? 1 : n * Factorial(n - 1);   // base case: n <= 1
```

```java
int factorial(int n) { return n <= 1 ? 1 : n * factorial(n - 1); }   // base case: n <= 1
```

```python
def factorial(n):
    return 1 if n <= 1 else n * factorial(n - 1)   # base case: n <= 1
```

> **In real projects:** Walking a folder tree to compute total size, or rendering nested comments.

## Call stack
Each call gets a stack frame. Too deep (e.g. 100,000 levels) → `StackOverflowException`, which can't be caught. Convert to a loop or explicit stack if depth is huge.

> **In real projects:** A runaway recursive call ends in a StackOverflowException that crashes the process — it can't be caught.

## Recursion tree
Naive `Fib(n)` calls `Fib(n-1)` and `Fib(n-2)` → a tree with ~2ⁿ nodes → O(2ⁿ).

> **In real projects:** Visualising why a naive recursive pricing rule explodes in time.

## Memoization preview
Cache results so each subproblem is solved once → O(n).

```csharp
var memo = new Dictionary<int, long>();
long Fib(int n) => n < 2 ? n : memo.TryGetValue(n, out var v) ? v : memo[n] = Fib(n - 1) + Fib(n - 2);
```

```java
Map<Integer, Long> memo = new HashMap<>();
long fib(int n) {
    if (n < 2) return n;
    Long v = memo.get(n);
    if (v != null) return v;
    long r = fib(n - 1) + fib(n - 2);
    memo.put(n, r);
    return r;
}
```

```python
@functools.cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

> **In real projects:** Caching results of repeated sub-calculations, the same idea as caching API responses.
