# 36. Valid Sudoku
note: Keep a "seen" set per row, per column and per 3×3 box; box index = (r/3)*3 + c/3.

## Problem
Check whether a partly filled 9×9 Sudoku board breaks the rules so far: no digit may repeat within a row, a column or a 3×3 box. Empty cells are '.'. You don't need to solve it.

## Hint 1
There are three kinds of groups to check: 9 rows, 9 columns and 9 boxes. Each needs its own memory of digits seen.

## Hint 2
Which box is cell (r, c) in? Integer-divide both by 3: box = (r / 3) * 3 + c / 3 gives a number 0–8.

## Hint 3
Scan every filled cell once; if its digit is already in its row, column or box set, the board is invalid.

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

## Solution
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
        Set<String> seen = new HashSet<>();
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                char d = board[r][c];
                if (d == '.') continue;
                // one set, three tagged keys per digit
                if (!seen.add(d + " in row " + r) ||
                    !seen.add(d + " in col " + c) ||
                    !seen.add(d + " in box " + (r / 3) + "-" + (c / 3))) return false;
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

## Explain
**Time** O(81) = O(1), **space** O(81). A single pass with 27 small sets (or 27 bit masks).
