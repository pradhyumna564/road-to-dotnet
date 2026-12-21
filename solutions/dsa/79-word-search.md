# 79. Word Search
note: DFS from every cell matching word[0]; at each step move to a neighbour matching the next letter, mark the cell as used while it's on the path, and unmark it when backtracking.
tags: Array, String, Backtracking, Depth-First Search, Matrix

## Problem
Given an `m × n` grid of letters `board` and a string `word`, return `true` if the word can be spelled by a path of **adjacent** cells (up, down, left, right), using each cell **at most once** in the path.

## Examples
**Example 1**
```text
Input:  board = [["A","B","C","E"],
                 ["S","F","C","S"],
                 ["A","D","E","E"]], word = "ABCCED"
Output: true
```

**Example 2**
```text
Input:  same board, word = "SEE"
Output: true
```

**Example 3**
```text
Input:  same board, word = "ABCB"
Output: false
```
The path would need to reuse the B.

## Constraints
- 1 ≤ m, n ≤ 6
- 1 ≤ word.length ≤ 15
- Letters are upper- and lower-case English.

## Follow-up
Can you prune the search so it's fast on a large board?

## Hint 1
Try every cell as a start. From a cell matching `word[i]`, the next cell must be a neighbour matching `word[i+1]`.

## Hint 2
A cell can't be reused in one path, but it **can** be used by a different path. So mark it while it's on the current path and unmark it when you return.

## Hint 3
Prune: if the board has fewer copies of some letter than the word needs, return false immediately. Also, if the last letter of the word is rarer on the board than the first, search for the reversed word.

## Starter
```csharp
public class Solution {
    public bool Exist(char[][] board, string word) {
        
    }
}
```

```java
class Solution {
    public boolean exist(char[][] board, String word) {
        
    }
}
```

```python
class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {

    }
};
```

## Tests
- `Solution().exist([["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "ABCCED")` => `True`
- `Solution().exist([["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "SEE")` => `True`
- `Solution().exist([["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "ABCB")` => `False`
- `Solution().exist([["a"]], "a")` => `True`
- `Solution().exist([["a","a"]], "aaa")` => `False`
- `Solution().exist([["C","A","A"],["A","A","A"],["B","C","D"]], "AAB")` => `True`

## Understanding
It's DFS on a grid, but unlike flood fill the "visited" mark is **per path**: you must unmark on the way back, or a failed path would block a successful one through the same cell. Each step has at most 3 new directions (you came from the fourth), giving O(m·n·3^L).

## Approach 1: DFS with a separate visited grid
```csharp
public class Solution {
    public bool Exist(char[][] board, string word) {
        int m = board.Length, n = board[0].Length;
        var seen = new bool[m, n];
        bool Dfs(int r, int c, int i) {
            if (i == word.Length) return true;
            if (r < 0 || c < 0 || r >= m || c >= n || seen[r, c] || board[r][c] != word[i]) return false;
            seen[r, c] = true;
            bool ok = Dfs(r + 1, c, i + 1) || Dfs(r - 1, c, i + 1) || Dfs(r, c + 1, i + 1) || Dfs(r, c - 1, i + 1);
            seen[r, c] = false;
            return ok;
        }
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (Dfs(r, c, 0)) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean exist(char[][] board, String word) {
        boolean[][] seen = new boolean[board.length][board[0].length];
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, seen, r, c, 0)) return true;
        return false;
    }
    private boolean dfs(char[][] b, String w, boolean[][] seen, int r, int c, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || seen[r][c] || b[r][c] != w.charAt(i)) return false;
        seen[r][c] = true;
        boolean ok = dfs(b, w, seen, r + 1, c, i + 1) || dfs(b, w, seen, r - 1, c, i + 1)
                  || dfs(b, w, seen, r, c + 1, i + 1) || dfs(b, w, seen, r, c - 1, i + 1);
        seen[r][c] = false;
        return ok;
    }
}
```

```python
class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        m, n = len(board), len(board[0])
        seen = set()

        def dfs(r, c, i):
            if i == len(word):
                return True
            if not (0 <= r < m and 0 <= c < n) or (r, c) in seen or board[r][c] != word[i]:
                return False
            seen.add((r, c))
            ok = dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
            seen.remove((r, c))
            return ok

        return any(dfs(r, c, 0) for r in range(m) for c in range(n))
```

```cpp
class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        vector<vector<bool>> seen(board.size(), vector<bool>(board[0].size(), false));
        for (int r = 0; r < (int)board.size(); r++)
            for (int c = 0; c < (int)board[0].size(); c++)
                if (dfs(board, word, seen, r, c, 0)) return true;
        return false;
    }
private:
    bool dfs(vector<vector<char>>& b, const string& w, vector<vector<bool>>& seen, int r, int c, size_t i) {
        if (i == w.size()) return true;
        if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || seen[r][c] || b[r][c] != w[i]) return false;
        seen[r][c] = true;
        bool ok = dfs(b, w, seen, r + 1, c, i + 1) || dfs(b, w, seen, r - 1, c, i + 1)
               || dfs(b, w, seen, r, c + 1, i + 1) || dfs(b, w, seen, r, c - 1, i + 1);
        seen[r][c] = false;
        return ok;
    }
};
```

### Complexity
- **Time:** O(m · n · 3^L), where L = word length.
- **Space:** O(m · n) for the visited grid, O(L) recursion.

## Approach 2: In-place marking + letter-count pruning
### Algorithm
1. Count letters on the board; if any letter of the word is needed more times than it appears, return false.
2. If the word's last letter is rarer on the board than its first, reverse the word (fewer starting points).
3. DFS from each cell: on a match, temporarily overwrite the cell with `'#'`, explore the 4 neighbours, then restore it.

```csharp
public class Solution {
    public bool Exist(char[][] board, string word) {
        int m = board.Length, n = board[0].Length;
        var count = new Dictionary<char, int>();
        foreach (var row in board) foreach (char ch in row) count[ch] = count.GetValueOrDefault(ch) + 1;
        foreach (var g in word.GroupBy(ch => ch))
            if (count.GetValueOrDefault(g.Key) < g.Count()) return false;
        if (count[word[^1]] < count[word[0]]) word = new string(word.Reverse().ToArray());
        bool Dfs(int r, int c, int i) {
            if (i == word.Length) return true;
            if (r < 0 || c < 0 || r >= m || c >= n || board[r][c] != word[i]) return false;
            char saved = board[r][c];
            board[r][c] = '#';
            bool ok = Dfs(r + 1, c, i + 1) || Dfs(r - 1, c, i + 1) || Dfs(r, c + 1, i + 1) || Dfs(r, c - 1, i + 1);
            board[r][c] = saved;
            return ok;
        }
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (Dfs(r, c, 0)) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean exist(char[][] board, String word) {
        int[] count = new int[128], need = new int[128];
        for (char[] row : board) for (char ch : row) count[ch]++;
        for (char ch : word.toCharArray()) if (++need[ch] > count[ch]) return false;
        if (count[word.charAt(word.length() - 1)] < count[word.charAt(0)])
            word = new StringBuilder(word).reverse().toString();
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }
    private boolean dfs(char[][] b, String w, int r, int c, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(i)) return false;
        char saved = b[r][c];
        b[r][c] = '#';
        boolean ok = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)
                  || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = saved;
        return ok;
    }
}
```

```python
class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        m, n = len(board), len(board[0])
        count = Counter(ch for row in board for ch in row)
        if any(count[ch] < k for ch, k in Counter(word).items()):
            return False
        if count[word[-1]] < count[word[0]]:
            word = word[::-1]

        def dfs(r, c, i):
            if i == len(word):
                return True
            if not (0 <= r < m and 0 <= c < n) or board[r][c] != word[i]:
                return False
            saved, board[r][c] = board[r][c], "#"     # mark as on the path
            ok = dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
            board[r][c] = saved                       # unmark
            return ok

        return any(dfs(r, c, 0) for r in range(m) for c in range(n))
```

```cpp
class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        int count[128] = {}, need[128] = {};
        for (auto& row : board) for (char ch : row) count[(int)ch]++;
        for (char ch : word) if (++need[(int)ch] > count[(int)ch]) return false;   // not enough letters
        if (count[(int)word.back()] < count[(int)word[0]])
            reverse(word.begin(), word.end());     // start from the rarer end
        for (int r = 0; r < (int)board.size(); r++)
            for (int c = 0; c < (int)board[0].size(); c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }
private:
    bool dfs(vector<vector<char>>& b, const string& w, int r, int c, size_t i) {
        if (i == w.size()) return true;
        if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || b[r][c] != w[i]) return false;
        char saved = b[r][c];
        b[r][c] = '#';                             // mark in place
        bool ok = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)
               || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = saved;
        return ok;
    }
};
```

### Dry run — `"SEE"` on the example board
| step | cell | letter | next |
|------|------|--------|------|
| start | (1,3) | S | look for E around it |
| 1 | (2,3) | E | look for E; (1,3) is `#` now |
| 2 | (2,2) | E | i == 3 → **true** |

### Complexity
- **Time:** O(m · n · 3^L) worst case; the pruning often removes it entirely.
- **Space:** O(L) recursion, no visited grid.

## Explain
Give Approach 2. Stress the "unmark on return" step: the mark means "on the current path", not "visited forever". The letter-count check and reversing towards the rarer end are the standard answers to the follow-up. For many words on one board, use a trie (*Word Search II*).
