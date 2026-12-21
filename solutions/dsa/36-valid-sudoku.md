# 36. Valid Sudoku
note: One pass over the 81 cells with a "seen" set per row, per column and per 3×3 box; box index = (r / 3) * 3 + c / 3.
tags: Array, Hash Table, Matrix

## Problem
You are given a partly filled 9 × 9 Sudoku board as a grid of characters: digits `'1'`–`'9'`, and `'.'` for an empty cell. Decide whether the **filled cells so far** break any Sudoku rule:

1. no digit appears twice in a row,
2. no digit appears twice in a column,
3. no digit appears twice in any of the nine 3 × 3 boxes.

You don't need to check whether the puzzle can actually be solved, only whether the current digits are consistent.

## Examples
**Example 1**
```text
Input:  a board whose filled cells follow all three rules (see the first test)
Output: true
```

**Example 2**
```text
Input:  the same board, but the top-left cell is changed from '5' to '8'
Output: false
```
There is already an `8` lower down in the first column (and in the top-left box), so now column 0 contains two 8s.

## Constraints
- `board` is 9 × 9.
- Each cell is a digit `'1'`–`'9'` or `'.'`.

## Hint 1
Check each of the three rules on its own first. How would you check one row for repeats?

## Hint 2
You can check all 27 units (9 rows, 9 columns, 9 boxes) in a **single** pass if you keep 27 seen-sets and update the right three for each cell.

## Hint 3
Cell `(r, c)` belongs to row `r`, column `c` and box `(r / 3) * 3 + c / 3`, using integer division.

## Starter
```csharp
public class Solution {
    public bool IsValidSudoku(char[][] board) {
        
    }
}
```

```java
class Solution {
    public boolean isValidSudoku(char[][] board) {
        
    }
}
```

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {

    }
};
```

## Tests
- `Solution().isValidSudoku([list("53..7...."), list("6..195..."), list(".98....6."), list("8...6...3"), list("4..8.3..1"), list("7...2...6"), list(".6....28."), list("...419..5"), list("....8..79")])` => `True`
- `Solution().isValidSudoku([list("83..7...."), list("6..195..."), list(".98....6."), list("8...6...3"), list("4..8.3..1"), list("7...2...6"), list(".6....28."), list("...419..5"), list("....8..79")])` => `False`
- `Solution().isValidSudoku([list("........."), list("........."), list("........."), list("........."), list("........."), list("........."), list("........."), list("........."), list(".........")])` => `True`
- `Solution().isValidSudoku([list("1........"), list("........."), list("..1......"), list("........."), list("........."), list("........."), list("........."), list("........."), list(".........")])` => `False`

## Understanding
The board is fixed at 9 × 9, so every approach is technically O(1). What the interviewer is really testing is **clean indexing**, especially the box formula, and whether you can do the three checks in one tidy pass. The last test has two 1s that share a box but not a row or column, so it catches solutions that forget the boxes.

## Approach 1: Three separate scans
### Intuition
Check every row, then every column, then every box, each with a fresh seen-set.

```csharp
public class Solution {
    public bool IsValidSudoku(char[][] board) {
        for (int i = 0; i < 9; i++) {
            var row = new HashSet<char>(); var col = new HashSet<char>(); var box = new HashSet<char>();
            for (int j = 0; j < 9; j++) {
                char a = board[i][j], b = board[j][i];
                char c = board[(i / 3) * 3 + j / 3][(i % 3) * 3 + j % 3];
                if (a != '.' && !row.Add(a)) return false;
                if (b != '.' && !col.Add(b)) return false;
                if (c != '.' && !box.Add(c)) return false;
            }
        }
        return true;
    }
}
```

```java
class Solution {
    public boolean isValidSudoku(char[][] board) {
        for (int i = 0; i < 9; i++) {
            Set<Character> row = new HashSet<>(), col = new HashSet<>(), box = new HashSet<>();
            for (int j = 0; j < 9; j++) {
                char a = board[i][j], b = board[j][i];
                char c = board[(i / 3) * 3 + j / 3][(i % 3) * 3 + j % 3];
                if (a != '.' && !row.add(a)) return false;
                if (b != '.' && !col.add(b)) return false;
                if (c != '.' && !box.add(c)) return false;
            }
        }
        return true;
    }
}
```

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        def ok(cells):
            digits = [x for x in cells if x != "."]
            return len(digits) == len(set(digits))
        for i in range(9):
            row = board[i]
            col = [board[r][i] for r in range(9)]
            box = [board[(i // 3) * 3 + j // 3][(i % 3) * 3 + j % 3] for j in range(9)]
            if not (ok(row) and ok(col) and ok(box)):
                return False
        return True
```

```cpp
class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {
        for (int i = 0; i < 9; i++) {
            unordered_set<char> row, col, box;
            for (int j = 0; j < 9; j++) {
                char a = board[i][j], b = board[j][i];
                char c = board[(i / 3) * 3 + j / 3][(i % 3) * 3 + j % 3];
                if (a != '.' && !row.insert(a).second) return false;
                if (b != '.' && !col.insert(b).second) return false;
                if (c != '.' && !box.insert(c).second) return false;
            }
        }
        return true;
    }
};
```

Here unit `i` reads row `i`, column `i` and box `i` all at once. Box `i` starts at row `(i / 3) * 3` and column `(i % 3) * 3`, and `j` walks its 9 cells.

### Complexity
- **Time:** O(81) = O(1); for an n × n board it's O(n²).
- **Space:** O(9) sets at a time.

## Approach 2: One pass with 27 sets
### Intuition
Visit each cell once. A digit `d` at `(r, c)` must be new to `rows[r]`, `cols[c]` and `boxes[(r/3)*3 + c/3]`. If any of them has already seen it, the board is invalid.

### Algorithm
1. Create 9 row sets, 9 column sets and 9 box sets.
2. For each non-empty cell, compute `b = (r / 3) * 3 + c / 3`; if `d` is in `rows[r]`, `cols[c]` or `boxes[b]`, return `false`; otherwise add it to all three.
3. Return `true`.

```csharp
public class Solution {
    public bool IsValidSudoku(char[][] board) {
        var rows = new HashSet<char>[9]; var cols = new HashSet<char>[9]; var boxes = new HashSet<char>[9];
        for (int i = 0; i < 9; i++) { rows[i] = new(); cols[i] = new(); boxes[i] = new(); }
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                char d = board[r][c];
                if (d == '.') continue;
                int b = (r / 3) * 3 + c / 3;
                if (!rows[r].Add(d) || !cols[c].Add(d) || !boxes[b].Add(d)) return false;
            }
        return true;
    }
}
```

```java
class Solution {
    public boolean isValidSudoku(char[][] board) {
        boolean[][] rows = new boolean[9][9], cols = new boolean[9][9], boxes = new boolean[9][9];
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') continue;
                int d = board[r][c] - '1', b = (r / 3) * 3 + c / 3;
                if (rows[r][d] || cols[c][d] || boxes[b][d]) return false;
                rows[r][d] = cols[c][d] = boxes[b][d] = true;
            }
        return true;
    }
}
```

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        rows = [set() for _ in range(9)]
        cols = [set() for _ in range(9)]
        boxes = [set() for _ in range(9)]
        for r in range(9):
            for c in range(9):
                d = board[r][c]
                if d == ".":
                    continue
                b = (r // 3) * 3 + c // 3
                if d in rows[r] or d in cols[c] or d in boxes[b]:
                    return False
                rows[r].add(d); cols[c].add(d); boxes[b].add(d)
        return True
```

```cpp
class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {
        bool rows[9][9] = {}, cols[9][9] = {}, boxes[9][9] = {};
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') continue;
                int d = board[r][c] - '1', b = (r / 3) * 3 + c / 3;
                if (rows[r][d] || cols[c][d] || boxes[b][d]) return false;
                rows[r][d] = cols[c][d] = boxes[b][d] = true;
            }
        return true;
    }
};
```

The Java version uses `boolean[9][9]` grids instead of sets. Digits map to indexes 0–8, which is the "array as a hash table" trick.

### Dry run — the box formula
| cell (r, c) | r / 3 | c / 3 | box |
|-------------|-------|-------|-----|
| (0, 0) | 0 | 0 | 0 |
| (2, 2) | 0 | 0 | 0 |
| (4, 7) | 1 | 2 | 5 |
| (8, 3) | 2 | 1 | 7 |

### Complexity
- **Time:** O(1) for a fixed 9 × 9 board (81 cells).
- **Space:** O(1) — 27 small sets.

## Explain
Either approach is fine. Approach 2 reads more naturally and extends to bigger boards. You can also pack each set into a 9-bit integer bitmask (`rows[r] |= 1 << d`), which is the fastest version and comes back in the Bit manipulation lesson. The real solver, *Sudoku Solver* (LeetCode 37), uses backtracking on top of these same three checks.
