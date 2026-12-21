# 22. Generate Parentheses
note: Build the string character by character — add "(" while open < n, add ")" while close < open — so every completed string is valid by construction.
tags: String, Dynamic Programming, Backtracking

## Problem
Given `n`, return every string of `n` pairs of parentheses that is **well-formed** (every `(` is closed by a later `)`, and no prefix has more `)` than `(`). Any order is fine.

## Examples
**Example 1**
```text
Input:  n = 3
Output: ["((()))","(()())","(())()","()(())","()()()"]
```

**Example 2**
```text
Input:  n = 1
Output: ["()"]
```

## Constraints
- 1 ≤ n ≤ 8

## Hint 1
Brute force: generate all 2^(2n) strings of `(` and `)` and keep the valid ones. Which partial strings are already hopeless?

## Hint 2
A prefix is hopeless if it has more `)` than `(`, or more than n `(`.

## Hint 3
Track `open` and `close` counts. You may add `(` if `open < n`, and `)` if `close < open`. Record at length 2n.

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

```cpp
class Solution {
public:
    vector<string> generateParenthesis(int n) {

    }
};
```

## Tests
- `sorted(Solution().generateParenthesis(3))` => `["((()))", "(()())", "(())()", "()(())", "()()()"]`
- `Solution().generateParenthesis(1)` => `["()"]`
- `sorted(Solution().generateParenthesis(2))` => `["(())", "()()"]`
- `len(Solution().generateParenthesis(5))` => `42`

## Understanding
The number of valid strings is the n-th Catalan number (1, 2, 5, 14, 42, …, 1430 for n = 8). The two counting rules are exactly the validity conditions, so pruning with them means you never build an invalid string.

## Approach 1: Generate everything, then filter
### Intuition
Build all strings of length 2n, then check each with a running balance.

```csharp
public class Solution {
    public IList<string> GenerateParenthesis(int n) {
        var res = new List<string>();
        var buf = new char[2 * n];
        bool Valid() {
            int bal = 0;
            foreach (char c in buf) { bal += c == '(' ? 1 : -1; if (bal < 0) return false; }
            return bal == 0;
        }
        void Gen(int pos) {
            if (pos == buf.Length) { if (Valid()) res.Add(new string(buf)); return; }
            buf[pos] = '('; Gen(pos + 1);
            buf[pos] = ')'; Gen(pos + 1);
        }
        Gen(0);
        return res;
    }
}
```

```java
class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        gen(new char[2 * n], 0, res);
        return res;
    }
    private void gen(char[] buf, int pos, List<String> res) {
        if (pos == buf.length) { if (valid(buf)) res.add(new String(buf)); return; }
        buf[pos] = '('; gen(buf, pos + 1, res);
        buf[pos] = ')'; gen(buf, pos + 1, res);
    }
    private boolean valid(char[] buf) {
        int bal = 0;
        for (char c : buf) { bal += c == '(' ? 1 : -1; if (bal < 0) return false; }
        return bal == 0;
    }
}
```

```python
class Solution:
    def generateParenthesis(self, n: int) -> List[str]:
        def valid(s):
            bal = 0
            for c in s:
                bal += 1 if c == "(" else -1
                if bal < 0:
                    return False
            return bal == 0
        return ["".join(p) for p in itertools.product("()", repeat=2 * n) if valid(p)]
```

```cpp
class Solution {
public:
    vector<string> generateParenthesis(int n) {
        vector<string> res;
        string buf(2 * n, ' ');
        gen(buf, 0, res);
        return res;
    }
private:
    void gen(string& buf, size_t pos, vector<string>& res) {
        if (pos == buf.size()) { if (valid(buf)) res.push_back(buf); return; }
        buf[pos] = '('; gen(buf, pos + 1, res);
        buf[pos] = ')'; gen(buf, pos + 1, res);
    }
    bool valid(const string& buf) {
        int bal = 0;
        for (char c : buf) { bal += c == '(' ? 1 : -1; if (bal < 0) return false; }
        return bal == 0;
    }
};
```

### Complexity
- **Time:** O(n · 2^(2n))
- **Space:** O(n) besides the output

## Approach 2: Backtracking with open/close counts
### Algorithm
1. `dfs(open, close)`: if the length is 2n, record.
2. If `open < n`: append `(`, `dfs(open + 1, close)`, remove.
3. If `close < open`: append `)`, `dfs(open, close + 1)`, remove.

```csharp
public class Solution {
    public IList<string> GenerateParenthesis(int n) {
        var res = new List<string>();
        var sb = new StringBuilder();
        void Dfs(int open, int close) {
            if (sb.Length == 2 * n) { res.Add(sb.ToString()); return; }
            if (open < n) { sb.Append('('); Dfs(open + 1, close); sb.Length--; }
            if (close < open) { sb.Append(')'); Dfs(open, close + 1); sb.Length--; }
        }
        Dfs(0, 0);
        return res;
    }
}
```

```java
class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        dfs(n, 0, 0, new StringBuilder(), res);
        return res;
    }
    private void dfs(int n, int open, int close, StringBuilder sb, List<String> res) {
        if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
        if (open < n) { sb.append('('); dfs(n, open + 1, close, sb, res); sb.setLength(sb.length() - 1); }
        if (close < open) { sb.append(')'); dfs(n, open, close + 1, sb, res); sb.setLength(sb.length() - 1); }
    }
}
```

```python
class Solution:
    def generateParenthesis(self, n: int) -> List[str]:
        res, path = [], []

        def dfs(open_, close):
            if len(path) == 2 * n:
                res.append("".join(path))
                return
            if open_ < n:
                path.append("("); dfs(open_ + 1, close); path.pop()
            if close < open_:
                path.append(")"); dfs(open_, close + 1); path.pop()

        dfs(0, 0)
        return res
```

```cpp
class Solution {
public:
    vector<string> generateParenthesis(int n) {
        vector<string> res;
        string cur;
        dfs(n, 0, 0, cur, res);
        return res;
    }
private:
    void dfs(int n, int open, int close, string& cur, vector<string>& res) {
        if ((int)cur.size() == 2 * n) { res.push_back(cur); return; }
        if (open < n) { cur.push_back('('); dfs(n, open + 1, close, cur, res); cur.pop_back(); }
        if (close < open) { cur.push_back(')'); dfs(n, open, close + 1, cur, res); cur.pop_back(); }
    }
};
```

### Dry run — n = 2
| path | open | close | can add |
|------|------|-------|---------|
| "" | 0 | 0 | ( |
| "(" | 1 | 0 | ( or ) |
| "((" | 2 | 0 | ) |
| "(()" | 2 | 1 | ) → **"(())"** |
| "()" | 1 | 1 | ( |
| "()(" | 2 | 1 | ) → **"()()"** |

### Complexity
- **Time:** O(n · Cₙ) where Cₙ ≈ 4ⁿ / (n√n) is the n-th Catalan number.
- **Space:** O(n) besides the output

## Explain
Give Approach 2: the two rules (`open < n`, `close < open`) are the definition of a valid prefix, so the search never visits a dead end. Mention the output size is the Catalan number. A DP alternative builds each answer as `"(" + A + ")" + B` from smaller answers.
