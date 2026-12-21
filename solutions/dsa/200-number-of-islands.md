# 200. Number of Islands
note: Scan the grid; every unvisited '1' starts a new island — flood-fill it (DFS/BFS) so it's counted once.

## Problem
In a grid of '1' (land) and '0' (water), count the islands: groups of land cells connected up, down, left or right.

## Hint 1
Each island should be counted exactly once. What could you do to an island once you've counted it?

## Hint 2
When you find a '1', increment the count and "sink" the whole island by visiting all connected land cells.

## Hint 3
The visit is a DFS or BFS that turns '1' into '0' (or marks a visited set) and spreads in the 4 directions.

## Starter
```csharp
public class Solution {
    public int NumIslands(char[][] grid) {
        
    }
}
```

```java
class Solution {
    public int numIslands(char[][] grid) {
        
    }
}
```

```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        pass
```

```cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int NumIslands(char[][] grid) {
        int rows = grid.Length, cols = grid[0].Length, count = 0;
        void Sink(int r, int c) {
            if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] != '1') return;
            grid[r][c] = '0';
            Sink(r + 1, c); Sink(r - 1, c); Sink(r, c + 1); Sink(r, c - 1);
        }
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (grid[r][c] == '1') { count++; Sink(r, c); }
        return count;
    }
}
```

```java
class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == '1') { count++; sink(grid, r, c); }
        return count;
    }

    private void sink(char[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
        g[r][c] = '0';
        sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
    }
}
```

```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        rows, cols = len(grid), len(grid[0])
        def sink(r, c):
            if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] != "1":
                return
            grid[r][c] = "0"
            sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)
        count = 0
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == "1":
                    count += 1
                    sink(r, c)
        return count
```

```cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int count = 0;
        for (int r = 0; r < (int)grid.size(); r++)
            for (int c = 0; c < (int)grid[0].size(); c++)
                if (grid[r][c] == '1') { count++; sink(grid, r, c); }   // new island: erase it
        return count;
    }
private:
    void sink(vector<vector<char>>& g, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
        g[r][c] = '0';
        sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
    }
};
```

## Explain
**Time** O(R · C), **space** O(R · C) worst-case recursion depth. Union-Find is another approach.
