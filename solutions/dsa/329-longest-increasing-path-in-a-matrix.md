# 329. Longest Increasing Path in a Matrix
note: DFS from each cell with memoisation: longest(cell) = 1 + max longest(neighbour) over strictly larger neighbours.

## Problem
In an integer matrix, find the length of the longest path that moves up/down/left/right and visits strictly increasing values.

## Hint 1
Because values must strictly increase, a path can never loop back — the moves form a DAG.

## Hint 2
The longest path starting at a cell is 1 + the longest path starting at any larger neighbour.

## Hint 3
Cache each cell's result so every cell is computed once. Try every cell as a start and keep the max.

## Starter
```csharp
public class Solution {
    public int LongestIncreasingPath(int[][] matrix) {
        
    }
}
```

```java
class Solution {
    public int longestIncreasingPath(int[][] matrix) {
        
    }
}
```

```python
class Solution:
    def longestIncreasingPath(self, matrix: List[List[int]]) -> int:
        pass
```

```cpp
class Solution {
public:
    int longestIncreasingPath(vector<vector<int>>& matrix) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int LongestIncreasingPath(int[][] matrix) {
        int rows = matrix.Length, cols = matrix[0].Length, best = 0;
        var memo = new int[rows, cols];
        int[] dr = { 1, -1, 0, 0 }, dc = { 0, 0, 1, -1 };
        int Dfs(int r, int c) {
            if (memo[r, c] != 0) return memo[r, c];
            int len = 1;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && matrix[nr][nc] > matrix[r][c])
                    len = Math.Max(len, 1 + Dfs(nr, nc));
            }
            return memo[r, c] = len;
        }
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) best = Math.Max(best, Dfs(r, c));
        return best;
    }
}
```

```java
class Solution {
    private int[][] memo;
    private static final int[][] DIRS = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };

    public int longestIncreasingPath(int[][] matrix) {
        memo = new int[matrix.length][matrix[0].length];
        int best = 0;
        for (int r = 0; r < matrix.length; r++)
            for (int c = 0; c < matrix[0].length; c++) best = Math.max(best, dfs(matrix, r, c));
        return best;
    }

    private int dfs(int[][] m, int r, int c) {
        if (memo[r][c] != 0) return memo[r][c];
        int len = 1;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nc >= 0 && nr < m.length && nc < m[0].length && m[nr][nc] > m[r][c])
                len = Math.max(len, 1 + dfs(m, nr, nc));
        }
        return memo[r][c] = len;
    }
}
```

```python
class Solution:
    def longestIncreasingPath(self, matrix: List[List[int]]) -> int:
        rows, cols = len(matrix), len(matrix[0])
        @lru_cache(maxsize=None)
        def dfs(r, c):
            best = 1
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and matrix[nr][nc] > matrix[r][c]:
                    best = max(best, 1 + dfs(nr, nc))
            return best
        return max(dfs(r, c) for r in range(rows) for c in range(cols))
```

```cpp
class Solution {
public:
    int longestIncreasingPath(vector<vector<int>>& matrix) {
        memo.assign(matrix.size(), vector<int>(matrix[0].size(), 0));
        int best = 0;
        for (int r = 0; r < (int)matrix.size(); r++)
            for (int c = 0; c < (int)matrix[0].size(); c++) best = max(best, dfs(matrix, r, c));
        return best;
    }
private:
    vector<vector<int>> memo;                      // 0 = not computed yet
    int dfs(const vector<vector<int>>& m, int r, int c) {
        if (memo[r][c] != 0) return memo[r][c];
        static const int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int len = 1;
        for (auto& d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nc >= 0 && nr < (int)m.size() && nc < (int)m[0].size() && m[nr][nc] > m[r][c])
                len = max(len, 1 + dfs(m, nr, nc));
        }
        return memo[r][c] = len;
    }
};
```

## Explain
**Time** O(R · C), **space** O(R · C) for the memo (and recursion).
