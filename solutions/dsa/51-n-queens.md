# 51. N-Queens
note: Place one queen per row; skip any column or diagonal already attacked (columns c, diagonals r − c and r + c in sets) so every check is O(1); record the board when all rows are filled.
tags: Array, Backtracking

## Problem
Place `n` queens on an `n × n` chessboard so that no two attack each other (no two share a row, column or diagonal). Return every distinct solution, each as a list of `n` strings where `'Q'` marks a queen and `'.'` an empty square. Any order is fine.

## Examples
**Example 1**
```text
Input:  n = 4
Output: [[".Q..","...Q","Q...","..Q."],
         ["..Q.","Q...","...Q",".Q.."]]
```

**Example 2**
```text
Input:  n = 1
Output: [["Q"]]
```

## Constraints
- 1 ≤ n ≤ 9

## Hint 1
Each row has exactly one queen. So decide row by row: which column gets this row's queen?

## Hint 2
A placement at `(r, c)` is safe if no earlier queen is in column `c` or on either diagonal through `(r, c)`.

## Hint 3
All squares on one "\" diagonal share `r − c`, and all on one "/" diagonal share `r + c`. Keep three sets (columns, `r − c`, `r + c`) for O(1) checks.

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

```cpp
class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {

    }
};
```

## Tests
- `sorted(Solution().solveNQueens(4))` => `[["..Q.", "Q...", "...Q", ".Q.."], [".Q..", "...Q", "Q...", "..Q."]]`
- `Solution().solveNQueens(1)` => `[["Q"]]`
- `Solution().solveNQueens(2)` => `[]`
- `Solution().solveNQueens(3)` => `[]`
- `len(Solution().solveNQueens(6))` => `4`

## Understanding
Placing row by row already guarantees one queen per row, so only columns and diagonals need checking. Without pruning there are n^n placements; with it, the search visits only a small fraction (n = 8 has 92 solutions, found after a few thousand nodes).

## Approach 1: Row by row, scanning earlier queens
### Intuition
Keep `queenCol[r]` for each placed row. To test `(r, c)`, compare against every earlier row: same column, or `|r − r'| == |c − c'|` (same diagonal).

```csharp
public class Solution {
    public IList<IList<string>> SolveNQueens(int n) {
        var res = new List<IList<string>>();
        var col = new int[n];
        bool Safe(int r, int c) {
            for (int pr = 0; pr < r; pr++)
                if (col[pr] == c || Math.Abs(col[pr] - c) == r - pr) return false;
            return true;
        }
        void Place(int r) {
            if (r == n) {
                res.Add(col.Select(c => new string('.', c) + "Q" + new string('.', n - c - 1)).ToList());
                return;
            }
            for (int c = 0; c < n; c++) {
                if (!Safe(r, c)) continue;
                col[r] = c;
                Place(r + 1);
            }
        }
        Place(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> res = new ArrayList<>();
        place(0, n, new int[n], res);
        return res;
    }
    private void place(int r, int n, int[] col, List<List<String>> res) {
        if (r == n) {
            List<String> board = new ArrayList<>();
            for (int c : col) board.add(".".repeat(c) + "Q" + ".".repeat(n - c - 1));
            res.add(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            boolean safe = true;
            for (int pr = 0; pr < r && safe; pr++)
                if (col[pr] == c || Math.abs(col[pr] - c) == r - pr) safe = false;
            if (!safe) continue;
            col[r] = c;
            place(r + 1, n, col, res);
        }
    }
}
```

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        res, col = [], [0] * n

        def safe(r, c):
            return all(col[pr] != c and abs(col[pr] - c) != r - pr for pr in range(r))

        def place(r):
            if r == n:
                res.append(["." * c + "Q" + "." * (n - c - 1) for c in col])
                return
            for c in range(n):
                if safe(r, c):
                    col[r] = c
                    place(r + 1)

        place(0)
        return res
```

```cpp
class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> res;
        vector<int> col(n);
        place(0, n, col, res);
        return res;
    }
private:
    void place(int r, int n, vector<int>& col, vector<vector<string>>& res) {
        if (r == n) {
            vector<string> board;
            for (int c : col) board.push_back(string(c, '.') + "Q" + string(n - c - 1, '.'));
            res.push_back(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            bool safe = true;
            for (int pr = 0; pr < r && safe; pr++)   // check every queen placed so far
                if (col[pr] == c || abs(col[pr] - c) == r - pr) safe = false;
            if (!safe) continue;
            col[r] = c;
            place(r + 1, n, col, res);
        }
    }
};
```

### Complexity
- **Time:** O(n! · n) roughly — each check costs O(n).
- **Space:** O(n) besides the output

## Approach 2: Row by row with conflict sets
### Algorithm
1. `place(r)`: if `r == n`, build the board strings and record.
2. For each column `c`: skip if `c ∈ cols`, `r − c ∈ diag` or `r + c ∈ anti`. Otherwise add all three, set `col[r] = c`, `place(r + 1)`, then remove all three.

```csharp
public class Solution {
    public IList<IList<string>> SolveNQueens(int n) {
        var res = new List<IList<string>>();
        var col = new int[n];
        var cols = new HashSet<int>(); var diag = new HashSet<int>(); var anti = new HashSet<int>();
        void Place(int r) {
            if (r == n) {
                res.Add(col.Select(c => new string('.', c) + "Q" + new string('.', n - c - 1)).ToList());
                return;
            }
            for (int c = 0; c < n; c++) {
                if (cols.Contains(c) || diag.Contains(r - c) || anti.Contains(r + c)) continue;
                cols.Add(c); diag.Add(r - c); anti.Add(r + c); col[r] = c;
                Place(r + 1);
                cols.Remove(c); diag.Remove(r - c); anti.Remove(r + c);
            }
        }
        Place(0);
        return res;
    }
}
```

```java
class Solution {
    private int n;
    private int[] col;
    private final Set<Integer> cols = new HashSet<>(), diag = new HashSet<>(), anti = new HashSet<>();
    private final List<List<String>> res = new ArrayList<>();

    public List<List<String>> solveNQueens(int n) {
        this.n = n;
        col = new int[n];
        place(0);
        return res;
    }
    private void place(int r) {
        if (r == n) {
            List<String> board = new ArrayList<>();
            for (int c : col) board.add(".".repeat(c) + "Q" + ".".repeat(n - c - 1));
            res.add(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (cols.contains(c) || diag.contains(r - c) || anti.contains(r + c)) continue;
            cols.add(c); diag.add(r - c); anti.add(r + c); col[r] = c;
            place(r + 1);
            cols.remove(c); diag.remove(r - c); anti.remove(r + c);
        }
    }
}
```

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        res, col = [], [0] * n
        cols, diag, anti = set(), set(), set()

        def place(r):
            if r == n:
                res.append(["." * c + "Q" + "." * (n - c - 1) for c in col])
                return
            for c in range(n):
                if c in cols or r - c in diag or r + c in anti:
                    continue
                cols.add(c); diag.add(r - c); anti.add(r + c); col[r] = c
                place(r + 1)
                cols.remove(c); diag.remove(r - c); anti.remove(r + c)

        place(0)
        return res
```

```cpp
class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        this->n = n;
        col.assign(n, 0);
        cols.clear(); diag.clear(); anti.clear(); res.clear();
        place(0);
        return res;
    }
private:
    int n = 0;
    vector<int> col;
    unordered_set<int> cols, diag, anti;           // used columns, r-c and r+c diagonals
    vector<vector<string>> res;
    void place(int r) {
        if (r == n) {
            vector<string> board;
            for (int c : col) board.push_back(string(c, '.') + "Q" + string(n - c - 1, '.'));
            res.push_back(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (cols.count(c) || diag.count(r - c) || anti.count(r + c)) continue;
            cols.insert(c); diag.insert(r - c); anti.insert(r + c); col[r] = c;
            place(r + 1);
            cols.erase(c); diag.erase(r - c); anti.erase(r + c);
        }
    }
};
```

### Dry run — n = 4 (the first solution found)
| row | columns tried | placed at | reason others fail |
|-----|---------------|-----------|--------------------|
| 0 | 0 | 0 | — (this branch later dead-ends) |
| 0 | 1 | 1 | backtracked from column 0 |
| 1 | 0, 1, 2, 3 | 3 | 0, 2 on diagonals; 1 same column |
| 2 | 0 | 0 | — |
| 3 | 0, 1, 2 | 2 | 0, 1 attacked; 2 safe → **record** `.Q.. / ...Q / Q... / ..Q.` |

### Complexity
- **Time:** O(n!) roughly (pruning keeps it far below n^n), plus O(n²) to build each board.
- **Space:** O(n) for the sets and recursion, besides the output

## Explain
Give Approach 2 and explain the diagonal keys: `r − c` is constant along "\" and `r + c` along "/". Placing one queen per row removes the row check entirely. For *N-Queens II* (count only), the same search without building boards; bitmasks for the three sets make it very fast.
