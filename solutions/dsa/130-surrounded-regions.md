# 130. Surrounded Regions
note: 'O's connected to the border can't be captured — mark them from the edges first, then flip everything else.

## Problem
In a board of 'X' and 'O', capture every region of 'O's that is completely surrounded by 'X' (not touching the border) by turning it into 'X'. Modify the board in place.

## Hint 1
It's hard to tell directly whether a region is surrounded. It's easy to tell which 'O's are NOT: those connected to the border.

## Hint 2
DFS from every 'O' on the border and temporarily mark those cells (e.g. 'S' for safe).

## Hint 3
Finally sweep the board: remaining 'O' → 'X' (captured), 'S' → 'O' (restored).

## Starter
```csharp
public class Solution {
    public void Solve(char[][] board) {
        
    }
}
```

```java
class Solution {
    public void solve(char[][] board) {
        
    }
}
```

```python
class Solution:
    def solve(self, board: List[List[str]]) -> None:
        pass
```

```cpp
class Solution {
public:
    void solve(vector<vector<char>>& board) {

    }
};
```

## Solution
```csharp
public class Solution {
    public void Solve(char[][] board) {
        int rows = board.Length, cols = board[0].Length;
        void Mark(int r, int c) {
            if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] != 'O') return;
            board[r][c] = 'S';
            Mark(r + 1, c); Mark(r - 1, c); Mark(r, c + 1); Mark(r, c - 1);
        }
        for (int r = 0; r < rows; r++) { Mark(r, 0); Mark(r, cols - 1); }
        for (int c = 0; c < cols; c++) { Mark(0, c); Mark(rows - 1, c); }
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                board[r][c] = board[r][c] == 'S' ? 'O' : 'X';
    }
}
```

```java
class Solution {
    public void solve(char[][] board) {
        int rows = board.length, cols = board[0].length;
        for (int r = 0; r < rows; r++) { mark(board, r, 0); mark(board, r, cols - 1); }
        for (int c = 0; c < cols; c++) { mark(board, 0, c); mark(board, rows - 1, c); }
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                board[r][c] = board[r][c] == 'S' ? 'O' : 'X';
    }

    private void mark(char[][] b, int r, int c) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != 'O') return;
        b[r][c] = 'S';
        mark(b, r + 1, c); mark(b, r - 1, c); mark(b, r, c + 1); mark(b, r, c - 1);
    }
}
```

```python
class Solution:
    def solve(self, board: List[List[str]]) -> None:
        rows, cols = len(board), len(board[0])
        def mark(r, c):
            if r < 0 or c < 0 or r >= rows or c >= cols or board[r][c] != "O":
                return
            board[r][c] = "S"  # safe: connected to the border
            mark(r + 1, c); mark(r - 1, c); mark(r, c + 1); mark(r, c - 1)
        for r in range(rows):
            mark(r, 0); mark(r, cols - 1)
        for c in range(cols):
            mark(0, c); mark(rows - 1, c)
        for r in range(rows):
            for c in range(cols):
                board[r][c] = "O" if board[r][c] == "S" else "X"
```

```cpp
class Solution {
public:
    void solve(vector<vector<char>>& board) {
        int rows = board.size(), cols = board[0].size();
        // 'O's touching the border are safe: mark them 'S'
        for (int r = 0; r < rows; r++) { mark(board, r, 0); mark(board, r, cols - 1); }
        for (int c = 0; c < cols; c++) { mark(board, 0, c); mark(board, rows - 1, c); }
        for (auto& row : board)
            for (char& ch : row) ch = ch == 'S' ? 'O' : 'X';
    }
private:
    void mark(vector<vector<char>>& b, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || b[r][c] != 'O') return;
        b[r][c] = 'S';
        mark(b, r + 1, c); mark(b, r - 1, c); mark(b, r, c + 1); mark(b, r, c - 1);
    }
};
```

## Explain
**Time** O(R · C), **space** O(R · C) recursion worst case.
