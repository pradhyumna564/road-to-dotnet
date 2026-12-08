# 131. Palindrome Partitioning
note: Backtrack over cut positions: take any palindromic prefix, then partition the rest.

## Problem
Split a string into pieces so that every piece is a palindrome, and return every possible way of doing so.

## Hint 1
Decide where the first piece ends. It's only allowed if that prefix is a palindrome.

## Hint 2
After choosing a palindromic prefix, the remainder is the same problem on a shorter string — recurse.

## Hint 3
When the start index reaches the end of the string, the current list of pieces is one complete answer. (Precomputing an isPal[i][j] table speeds up the checks.)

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

## Solution
```csharp
public class Solution {
    public IList<IList<string>> Partition(string s) {
        var res = new List<IList<string>>();
        var cur = new List<string>();
        bool IsPal(int l, int r) { while (l < r) if (s[l++] != s[r--]) return false; return true; }
        void Go(int start) {
            if (start == s.Length) { res.Add(new List<string>(cur)); return; }
            for (int end = start; end < s.Length; end++) {
                if (!IsPal(start, end)) continue;
                cur.Add(s.Substring(start, end - start + 1));
                Go(end + 1);
                cur.RemoveAt(cur.Count - 1);
            }
        }
        Go(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<String>> partition(String s) {
        List<List<String>> res = new ArrayList<>();
        go(s, 0, new ArrayList<>(), res);
        return res;
    }

    private void go(String s, int start, List<String> cur, List<List<String>> res) {
        if (start == s.length()) { res.add(new ArrayList<>(cur)); return; }
        for (int end = start; end < s.length(); end++) {
            if (!isPal(s, start, end)) continue;
            cur.add(s.substring(start, end + 1));
            go(s, end + 1, cur, res);
            cur.remove(cur.size() - 1);
        }
    }

    private boolean isPal(String s, int l, int r) {
        while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
        return true;
    }
}
```

```python
class Solution:
    def partition(self, s: str) -> List[List[str]]:
        res, cur = [], []
        def go(start):
            if start == len(s):
                res.append(cur[:])
                return
            for end in range(start + 1, len(s) + 1):
                piece = s[start:end]
                if piece == piece[::-1]:
                    cur.append(piece)
                    go(end)
                    cur.pop()
        go(0)
        return res
```

## Explain
**Time** O(n · 2ⁿ) worst case (e.g. "aaaa…"), **space** O(n) recursion.
