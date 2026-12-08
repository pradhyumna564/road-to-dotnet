# 51. N-Queens
note: Place one queen per row; track used columns and both diagonals (r − c and r + c) in sets.

## Problem
Place n queens on an n×n chessboard so that no two attack each other (same row, column or diagonal). Return every valid board, drawn with 'Q' and '.'.

## Hint 1
Exactly one queen goes in each row, so recurse row by row and choose a column.

## Hint 2
A column c is safe in row r if no earlier queen uses column c, diagonal r − c, or anti-diagonal r + c.

## Hint 3
Keep three sets (or boolean arrays) for those, add when placing and remove when backtracking. When r == n, convert the placement into strings.

## Starter
```csharp
public class Solution {
    public IList<IList<string>> SolveNQueens(int n) {
        
    }
}
```

```java
class Solution {
    public List<List<String>> solveNQueens(int n) {
        
    }
}
```

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<IList<string>> SolveNQueens(int n) {
        var res = new List<IList<string>>();
        var queenCol = new int[n];
        bool[] cols = new bool[n], diag = new bool[2 * n], anti = new bool[2 * n];
        void Go(int r) {
            if (r == n) {
                res.Add(queenCol.Select(c => new string('.', c) + "Q" + new string('.', n - c - 1)).ToList());
                return;
            }
            for (int c = 0; c < n; c++) {
                if (cols[c] || diag[r - c + n] || anti[r + c]) continue;
                cols[c] = diag[r - c + n] = anti[r + c] = true;
                queenCol[r] = c;
                Go(r + 1);
                cols[c] = diag[r - c + n] = anti[r + c] = false;
            }
        }
        Go(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> res = new ArrayList<>();
        go(0, n, new int[n], new boolean[n], new boolean[2 * n], new boolean[2 * n], res);
        return res;
    }

    private void go(int r, int n, int[] queenCol, boolean[] cols, boolean[] diag, boolean[] anti, List<List<String>> res) {
        if (r == n) {
            List<String> board = new ArrayList<>();
            for (int c : queenCol) board.add(".".repeat(c) + "Q" + ".".repeat(n - c - 1));
            res.add(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (cols[c] || diag[r - c + n] || anti[r + c]) continue;
            cols[c] = diag[r - c + n] = anti[r + c] = true;
            queenCol[r] = c;
            go(r + 1, n, queenCol, cols, diag, anti, res);
            cols[c] = diag[r - c + n] = anti[r + c] = false;
        }
    }
}
```

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        res, queen_col = [], [0] * n
        cols, diag, anti = set(), set(), set()
        def go(r):
            if r == n:
                res.append(["." * c + "Q" + "." * (n - c - 1) for c in queen_col])
                return
            for c in range(n):
                if c in cols or r - c in diag or r + c in anti:
                    continue
                cols.add(c); diag.add(r - c); anti.add(r + c)
                queen_col[r] = c
                go(r + 1)
                cols.remove(c); diag.remove(r - c); anti.remove(r + c)
        go(0)
        return res
```

## Explain
**Time** O(n!) roughly, **space** O(n). The diagonal trick: cells on one "\" diagonal share r − c, cells on one "/" diagonal share r + c.
