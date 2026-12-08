## Base case and recursive case
```csharp
int Factorial(int n) => n <= 1 ? 1 : n * Factorial(n - 1);   // base case: n <= 1
```

## Call stack
Each call gets a stack frame. Too deep (e.g. 100,000 levels) → `StackOverflowException`, which can't be caught. Convert to a loop or explicit stack if depth is huge.

## Recursion tree
Naive `Fib(n)` calls `Fib(n-1)` and `Fib(n-2)` → a tree with ~2ⁿ nodes → O(2ⁿ).

## Memoization preview
Cache results so each subproblem is solved once → O(n).

```csharp
var memo = new Dictionary<int, long>();
long Fib(int n) => n < 2 ? n : memo.TryGetValue(n, out var v) ? v : memo[n] = Fib(n - 1) + Fib(n - 2);
```
