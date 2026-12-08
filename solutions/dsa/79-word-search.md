# 79. Word Search
note: DFS from every cell; mark the cell as used while exploring its neighbours, then restore it.

## Problem
Decide whether a word can be traced in a grid of letters by moving between horizontally or vertically adjacent cells, never reusing a cell.

## Hint 1
Try every cell as a possible starting point for the first letter.

## Hint 2
From a matching cell, recursively try to match the next letter in each of the four directions.

## Hint 3
Temporarily overwrite the current cell (e.g. with '#') so the path can't reuse it, and put the letter back when you return (that's the backtrack).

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

## Solution
```csharp
public class Solution {
    public bool Exist(char[][] board, string word) {
        int rows = board.Length, cols = board[0].Length;
        bool Dfs(int r, int c, int i) {
            if (i == word.Length) return true;
            if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] != word[i]) return false;
            char saved = board[r][c];
            board[r][c] = '#';                                   // mark as used
            bool found = Dfs(r + 1, c, i + 1) || Dfs(r - 1, c, i + 1) || Dfs(r, c + 1, i + 1) || Dfs(r, c - 1, i + 1);
            board[r][c] = saved;                                 // backtrack
            return found;
        }
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (Dfs(r, c, 0)) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }

    private boolean dfs(char[][] b, String word, int r, int c, int i) {
        if (i == word.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != word.charAt(i)) return false;
        char saved = b[r][c];
        b[r][c] = '#';
        boolean found = dfs(b, word, r + 1, c, i + 1) || dfs(b, word, r - 1, c, i + 1)
                     || dfs(b, word, r, c + 1, i + 1) || dfs(b, word, r, c - 1, i + 1);
        b[r][c] = saved;
        return found;
    }
}
```

```python
class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        rows, cols = len(board), len(board[0])
        def dfs(r, c, i):
            if i == len(word):
                return True
            if r < 0 or c < 0 or r >= rows or c >= cols or board[r][c] != word[i]:
                return False
            saved, board[r][c] = board[r][c], "#"  # mark as used
            found = dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
            board[r][c] = saved  # backtrack
            return found
        return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))
```

## Explain
**Time** O(R · C · 3^L) for word length L (each step has at most 3 new directions), **space** O(L) recursion.
