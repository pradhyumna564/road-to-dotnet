# 241. Different Ways to Add Parentheses
note: Split at every operator, recursively get all results of the left and right parts, and combine each pair; memoize on the substring.
tags: Math, String, Dynamic Programming, Recursion, Memoization

## Problem
Given an expression of non-negative integers joined by `+`, `-` and `*`, return the results of **every** possible way to fully parenthesise it, meaning every possible order of applying the operators. Return them in any order; equal results from different groupings all appear.

## Examples
**Example 1**
```text
Input:  expression = "2-1-1"
Output: [0, 2]
```
`(2-1)-1 = 0` and `2-(1-1) = 2`.

**Example 2**
```text
Input:  expression = "2*3-4*5"
Output: [-34, -14, -10, -10, 10]
```
`2*(3-(4*5))`, `(2*3)-(4*5)`, `(2*(3-4))*5`, `2*((3-4)*5)`, `((2*3)-4)*5`.

**Example 3**
```text
Input:  expression = "11"
Output: [11]
```

## Constraints
- 1 ≤ expression.length ≤ 20
- Numbers are in [0, 99]; operators are `+`, `-`, `*`.
- At most 10^4 results.

## Hint 1
Whichever operator is applied **last** splits the expression into a left part and a right part.

## Hint 2
Try every operator as the last one. The left part on its own can produce several values, and so can the right part; that's the same problem on a shorter string.

## Hint 3
`ways(expr)`: if there's no operator, return `[number]`. Otherwise, for each operator at `i`, combine every `a` in `ways(left)` with every `b` in `ways(right)`. Cache results by substring.

## Starter
```csharp
public class Solution {
    public IList<int> DiffWaysToCompute(string expression) {
        
    }
}
```

```java
class Solution {
    public List<Integer> diffWaysToCompute(String expression) {
        
    }
}
```

```python
class Solution:
    def diffWaysToCompute(self, expression: str) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> diffWaysToCompute(string expression) {

    }
};
```

## Tests
- `sorted(Solution().diffWaysToCompute("2-1-1"))` => `[0, 2]`
- `sorted(Solution().diffWaysToCompute("2*3-4*5"))` => `[-34, -14, -10, -10, 10]`
- `sorted(Solution().diffWaysToCompute("11"))` => `[11]`
- `sorted(Solution().diffWaysToCompute("1+2*3"))` => `[7, 9]`

## Understanding
This is divide and conquer where each split has **many** results per side, so you combine them with a double loop (a Cartesian product). The number of groupings grows like the Catalan numbers, so the output itself can be large. Memoization avoids recomputing the same substring, which appears under many different splits.

## Approach 1: Divide at each operator
### Algorithm
1. For each index `i` where `expr[i]` is an operator: `L = ways(expr[0..i))`, `R = ways(expr(i..])`; add `a op b` for every `a ∈ L`, `b ∈ R`.
2. If no operator was found, the expression is a single number; return it.

```csharp
public class Solution {
    public IList<int> DiffWaysToCompute(string expression) {
        var res = new List<int>();
        for (int i = 0; i < expression.Length; i++) {
            char c = expression[i];
            if (c != '+' && c != '-' && c != '*') continue;
            var left = DiffWaysToCompute(expression[..i]);
            var right = DiffWaysToCompute(expression[(i + 1)..]);
            foreach (int a in left)
                foreach (int b in right)
                    res.Add(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
        if (res.Count == 0) res.Add(int.Parse(expression));
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> diffWaysToCompute(String expression) {
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < expression.length(); i++) {
            char c = expression.charAt(i);
            if (c != '+' && c != '-' && c != '*') continue;
            List<Integer> left = diffWaysToCompute(expression.substring(0, i));
            List<Integer> right = diffWaysToCompute(expression.substring(i + 1));
            for (int a : left)
                for (int b : right)
                    res.add(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
        if (res.isEmpty()) res.add(Integer.parseInt(expression));
        return res;
    }
}
```

```python
class Solution:
    def diffWaysToCompute(self, expression: str) -> List[int]:
        res = []
        for i, c in enumerate(expression):
            if c in "+-*":
                for a in self.diffWaysToCompute(expression[:i]):
                    for b in self.diffWaysToCompute(expression[i + 1:]):
                        res.append(a + b if c == '+' else a - b if c == '-' else a * b)
        return res or [int(expression)]
```

```cpp
class Solution {
public:
    vector<int> diffWaysToCompute(string expression) {
        vector<int> res;
        for (size_t i = 0; i < expression.size(); i++) {
            char c = expression[i];
            if (c != '+' && c != '-' && c != '*') continue;
            vector<int> left = diffWaysToCompute(expression.substr(0, i));
            vector<int> right = diffWaysToCompute(expression.substr(i + 1));
            for (int a : left)
                for (int b : right)
                    res.push_back(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
        if (res.empty()) res.push_back(stoi(expression));   // just a number
        return res;
    }
};
```

### Complexity
- **Time:** exponential (roughly the Catalan number of the operator count), with repeated substrings recomputed.
- **Space:** O(output) plus the recursion depth.

## Approach 2: Divide and conquer with memoization
### Intuition
`ways("3-4*5")` is needed under several different outer splits. Cache each substring's list of results.

```csharp
public class Solution {
    private readonly Dictionary<string, List<int>> memo = new();
    public IList<int> DiffWaysToCompute(string expression) => Ways(expression);
    private List<int> Ways(string e) {
        if (memo.TryGetValue(e, out var cached)) return cached;
        var res = new List<int>();
        for (int i = 0; i < e.Length; i++) {
            char c = e[i];
            if (c != '+' && c != '-' && c != '*') continue;
            foreach (int a in Ways(e[..i]))
                foreach (int b in Ways(e[(i + 1)..]))
                    res.Add(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
        if (res.Count == 0) res.Add(int.Parse(e));
        return memo[e] = res;
    }
}
```

```java
class Solution {
    private final Map<String, List<Integer>> memo = new HashMap<>();
    public List<Integer> diffWaysToCompute(String expression) { return ways(expression); }
    private List<Integer> ways(String e) {
        List<Integer> cached = memo.get(e);
        if (cached != null) return cached;
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < e.length(); i++) {
            char c = e.charAt(i);
            if (c != '+' && c != '-' && c != '*') continue;
            for (int a : ways(e.substring(0, i)))
                for (int b : ways(e.substring(i + 1)))
                    res.add(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
        if (res.isEmpty()) res.add(Integer.parseInt(e));
        memo.put(e, res);
        return res;
    }
}
```

```python
class Solution:
    def diffWaysToCompute(self, expression: str) -> List[int]:
        @functools.cache
        def ways(e):
            res = []
            for i, c in enumerate(e):
                if c in "+-*":
                    for a in ways(e[:i]):
                        for b in ways(e[i + 1:]):
                            res.append(a + b if c == '+' else a - b if c == '-' else a * b)
            return tuple(res) or (int(e),)
        return list(ways(expression))
```

```cpp
class Solution {
public:
    vector<int> diffWaysToCompute(string expression) { return ways(expression); }
private:
    unordered_map<string, vector<int>> memo;
    vector<int> ways(const string& e) {
        auto it = memo.find(e);
        if (it != memo.end()) return it->second;
        vector<int> res;
        for (size_t i = 0; i < e.size(); i++) {
            char c = e[i];
            if (c != '+' && c != '-' && c != '*') continue;
            for (int a : ways(e.substr(0, i)))
                for (int b : ways(e.substr(i + 1)))
                    res.push_back(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
        if (res.empty()) res.push_back(stoi(e));
        return memo[e] = res;
    }
};
```

### Dry run — `"2-1-1"`
| split at | left results | right results | combined |
|----------|--------------|---------------|----------|
| first `-` | `2` → [2] | `1-1` → [0] | 2 − 0 = 2 |
| second `-` | `2-1` → [1] | `1` → [1] | 1 − 1 = 0 |

Result: **[2, 0]** (any order).

### Complexity
- **Time:** still bounded by the output size (Catalan), but each distinct substring is solved once.
- **Space:** O(n² · results per substring) for the memo.

## Explain
Explain "choose the last operator" as the split. It's the same shape as *Unique Binary Search Trees II* and matrix-chain style DP: split points, solve both sides, combine. Mention that memoization matters because the same substrings recur under different splits.
