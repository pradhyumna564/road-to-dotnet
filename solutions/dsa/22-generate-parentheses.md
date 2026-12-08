# 22. Generate Parentheses
note: Backtrack: add "(" while opens < n, add ")" while closes < opens.

## Problem
Given n, list every string of n pairs of parentheses that is correctly balanced.

## Hint 1
Build the string one character at a time. When is it legal to add "("? When is it legal to add ")"?

## Hint 2
You can add "(" while you've used fewer than n of them. You can add ")" only if it closes something: closes < opens.

## Hint 3
Recurse with (current string, opens, closes); when the length hits 2n, record it.

## Starter
```csharp
public class Solution {
    public IList<string> GenerateParenthesis(int n) {
        
    }
}
```

```java
class Solution {
    public List<String> generateParenthesis(int n) {
        
    }
}
```

```python
class Solution:
    def generateParenthesis(self, n: int) -> List[str]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<string> GenerateParenthesis(int n) {
        var res = new List<string>();
        var sb = new StringBuilder();
        void Go(int open, int close) {
            if (sb.Length == 2 * n) { res.Add(sb.ToString()); return; }
            if (open < n) { sb.Append('('); Go(open + 1, close); sb.Length--; }
            if (close < open) { sb.Append(')'); Go(open, close + 1); sb.Length--; }
        }
        Go(0, 0);
        return res;
    }
}
```

```java
class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        go(new StringBuilder(), 0, 0, n, res);
        return res;
    }

    private void go(StringBuilder sb, int open, int close, int n, List<String> res) {
        if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
        if (open < n) { sb.append('('); go(sb, open + 1, close, n, res); sb.setLength(sb.length() - 1); }
        if (close < open) { sb.append(')'); go(sb, open, close + 1, n, res); sb.setLength(sb.length() - 1); }
    }
}
```

```python
class Solution:
    def generateParenthesis(self, n: int) -> List[str]:
        res = []
        def go(cur, opens, closes):
            if len(cur) == 2 * n:
                res.append(cur)
                return
            if opens < n:
                go(cur + "(", opens + 1, closes)
            if closes < opens:
                go(cur + ")", opens, closes + 1)
        go("", 0, 0)
        return res
```

## Explain
**Time** and **space** grow with the Catalan number C(n) ≈ 4ⁿ / (n√n) — that's how many valid strings exist. The two rules mean no invalid string is ever built.
