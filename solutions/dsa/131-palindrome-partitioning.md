# 131. Palindrome Partitioning
note: Choose where the next piece ends — only if s[start..end] is a palindrome — then recurse from end + 1; precompute an isPal[i][j] table so each check is O(1).
tags: String, Dynamic Programming, Backtracking

## Problem
Given a string `s`, split it into pieces so that **every piece is a palindrome**, and return all possible such splits. Any order is fine.

## Examples
**Example 1**
```text
Input:  s = "aab"
Output: [["a","a","b"],["aa","b"]]
```

**Example 2**
```text
Input:  s = "a"
Output: [["a"]]
```

## Constraints
- 1 ≤ s.length ≤ 16
- `s` has only lowercase English letters.

## Hint 1
The first piece is `s[0..end]` for some `end`. Once it's chosen, the rest is the same problem on a shorter string.

## Hint 2
Only continue with an `end` where `s[start..end]` is a palindrome: that's the pruning.

## Hint 3
The same substrings get checked again and again. Precompute `isPal[i][j]`: it's true when `s[i] == s[j]` and `isPal[i+1][j−1]` is true (or the substring has length ≤ 2).

## Starter
```csharp
public class Solution {
    public IList<IList<string>> Partition(string s) {
        
    }
}
```

```java
class Solution {
    public List<List<String>> partition(String s) {
        
    }
}
```

```python
class Solution:
    def partition(self, s: str) -> List[List[str]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<string>> partition(string s) {

    }
};
```

## Tests
- `sorted(Solution().partition("aab"))` => `[["a", "a", "b"], ["aa", "b"]]`
- `Solution().partition("a")` => `[["a"]]`
- `sorted(Solution().partition("aba"))` => `[["a", "b", "a"], ["aba"]]`
- `len(Solution().partition("aaaa"))` => `8`

## Understanding
A string of length n has n − 1 gaps, each cut or not, so up to 2^(n−1) partitions (all of them valid for `"aaaa…"`). The answer is exponential in the worst case; the goal is to avoid re-checking palindromes and to prune non-palindromic pieces early.

## Approach 1: Backtracking with a direct palindrome check
```csharp
public class Solution {
    public IList<IList<string>> Partition(string s) {
        var res = new List<IList<string>>();
        var path = new List<string>();
        bool IsPal(int i, int j) { while (i < j) if (s[i++] != s[j--]) return false; return true; }
        void Dfs(int start) {
            if (start == s.Length) { res.Add(new List<string>(path)); return; }
            for (int end = start; end < s.Length; end++) {
                if (!IsPal(start, end)) continue;
                path.Add(s.Substring(start, end - start + 1));
                Dfs(end + 1);
                path.RemoveAt(path.Count - 1);
            }
        }
        Dfs(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<String>> partition(String s) {
        List<List<String>> res = new ArrayList<>();
        dfs(s, 0, new ArrayList<>(), res);
        return res;
    }
    private void dfs(String s, int start, List<String> path, List<List<String>> res) {
        if (start == s.length()) { res.add(new ArrayList<>(path)); return; }
        for (int end = start; end < s.length(); end++) {
            if (!isPal(s, start, end)) continue;
            path.add(s.substring(start, end + 1));
            dfs(s, end + 1, path, res);
            path.remove(path.size() - 1);
        }
    }
    private boolean isPal(String s, int i, int j) {
        while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
        return true;
    }
}
```

```python
class Solution:
    def partition(self, s: str) -> List[List[str]]:
        res, path = [], []

        def dfs(start):
            if start == len(s):
                res.append(list(path))
                return
            for end in range(start, len(s)):
                piece = s[start:end + 1]
                if piece != piece[::-1]:
                    continue
                path.append(piece)
                dfs(end + 1)
                path.pop()

        dfs(0)
        return res
```

```cpp
class Solution {
public:
    vector<vector<string>> partition(string s) {
        vector<vector<string>> res;
        vector<string> path;
        dfs(s, 0, path, res);
        return res;
    }
private:
    void dfs(const string& s, size_t start, vector<string>& path, vector<vector<string>>& res) {
        if (start == s.size()) { res.push_back(path); return; }
        for (size_t end = start; end < s.size(); end++) {
            if (!isPal(s, start, end)) continue;
            path.push_back(s.substr(start, end - start + 1));
            dfs(s, end + 1, path, res);
            path.pop_back();
        }
    }
    bool isPal(const string& s, int i, int j) {
        while (i < j) if (s[i++] != s[j--]) return false;
        return true;
    }
};
```

### Complexity
- **Time:** O(n · 2ⁿ) — each palindrome check is O(n).
- **Space:** O(n) besides the output

## Approach 2: Precomputed palindrome table + backtracking
### Algorithm
1. Fill `isPal[i][j]` for `i` from n − 1 down to 0 and `j` from `i` up: `s[i] == s[j] && (j − i < 2 || isPal[i+1][j−1])`.
2. `dfs(start)`: if `start == n`, record. For each `end ≥ start` with `isPal[start][end]`: append the piece, `dfs(end + 1)`, pop.

```csharp
public class Solution {
    public IList<IList<string>> Partition(string s) {
        int n = s.Length;
        var isPal = new bool[n, n];
        for (int i = n - 1; i >= 0; i--)
            for (int j = i; j < n; j++)
                isPal[i, j] = s[i] == s[j] && (j - i < 2 || isPal[i + 1, j - 1]);
        var res = new List<IList<string>>();
        var path = new List<string>();
        void Dfs(int start) {
            if (start == n) { res.Add(new List<string>(path)); return; }
            for (int end = start; end < n; end++) {
                if (!isPal[start, end]) continue;
                path.Add(s.Substring(start, end - start + 1));
                Dfs(end + 1);
                path.RemoveAt(path.Count - 1);
            }
        }
        Dfs(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<String>> partition(String s) {
        int n = s.length();
        boolean[][] isPal = new boolean[n][n];
        for (int i = n - 1; i >= 0; i--)
            for (int j = i; j < n; j++)
                isPal[i][j] = s.charAt(i) == s.charAt(j) && (j - i < 2 || isPal[i + 1][j - 1]);
        List<List<String>> res = new ArrayList<>();
        dfs(s, isPal, 0, new ArrayList<>(), res);
        return res;
    }
    private void dfs(String s, boolean[][] isPal, int start, List<String> path, List<List<String>> res) {
        if (start == s.length()) { res.add(new ArrayList<>(path)); return; }
        for (int end = start; end < s.length(); end++) {
            if (!isPal[start][end]) continue;
            path.add(s.substring(start, end + 1));
            dfs(s, isPal, end + 1, path, res);
            path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def partition(self, s: str) -> List[List[str]]:
        n = len(s)
        is_pal = [[False] * n for _ in range(n)]
        for i in range(n - 1, -1, -1):
            for j in range(i, n):
                is_pal[i][j] = s[i] == s[j] and (j - i < 2 or is_pal[i + 1][j - 1])
        res, path = [], []

        def dfs(start):
            if start == n:
                res.append(list(path))
                return
            for end in range(start, n):
                if is_pal[start][end]:
                    path.append(s[start:end + 1])
                    dfs(end + 1)
                    path.pop()

        dfs(0)
        return res
```

```cpp
class Solution {
public:
    vector<vector<string>> partition(string s) {
        int n = s.size();
        vector<vector<bool>> isPal(n, vector<bool>(n, false));
        for (int i = n - 1; i >= 0; i--)
            for (int j = i; j < n; j++)
                isPal[i][j] = s[i] == s[j] && (j - i < 2 || isPal[i + 1][j - 1]);
        vector<vector<string>> res;
        vector<string> path;
        dfs(s, isPal, 0, path, res);
        return res;
    }
private:
    void dfs(const string& s, const vector<vector<bool>>& isPal, int start, vector<string>& path, vector<vector<string>>& res) {
        if (start == (int)s.size()) { res.push_back(path); return; }
        for (int end = start; end < (int)s.size(); end++) {
            if (!isPal[start][end]) continue;      // O(1) lookup
            path.push_back(s.substr(start, end - start + 1));
            dfs(s, isPal, end + 1, path, res);
            path.pop_back();
        }
    }
};
```

### Dry run — `"aab"`
| start | palindromic pieces from here | path after choosing |
|-------|------------------------------|---------------------|
| 0 | "a", "aa" ("aab" ✗) | ["a"] / ["aa"] |
| 1 (after "a") | "a" ("ab" ✗) | ["a","a"] |
| 2 | "b" | ["a","a","b"] → **record** |
| 2 (after "aa") | "b" | ["aa","b"] → **record** |

### Complexity
- **Time:** O(n²) for the table + O(n · 2ⁿ) for building the output.
- **Space:** O(n²) for the table

## Explain
Give Approach 2: the backtracking chooses the end of the next piece, and the DP table makes each palindrome check O(1). If only the **minimum number of cuts** were asked (*Palindrome Partitioning II*), drop the backtracking and use DP on the same table.
