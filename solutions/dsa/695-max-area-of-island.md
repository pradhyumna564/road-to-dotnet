# 695. Max Area of Island
note: Flood-fill each island and return its size from the DFS; keep the maximum.

## Problem
In a grid of 1s (land) and 0s (water), return the area (cell count) of the biggest island, where land connects up/down/left/right. Return 0 if there's no land.

## Hint 1
This is Number of Islands, but instead of counting islands you measure each one.

## Hint 2
Make the DFS return how many cells it visited: 1 for the current cell plus the results of its four neighbours.

## Hint 3
Mark cells as visited (set to 0) so they're not counted twice, and track the largest result.

## Starter
```csharp
public class Solution {
    public int MaxAreaOfIsland(int[][] grid) {
        
    }
}
```

```java
class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        
    }
}
```

```python
class Solution:
    def maxAreaOfIsland(self, grid: List[List[int]]) -> int:
        pass
```

```cpp
class Solution {
public:
    int maxAreaOfIsland(vector<vector<int>>& grid) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MaxAreaOfIsland(int[][] grid) {
        int rows = grid.Length, cols = grid[0].Length, best = 0;
        int Area(int r, int c) {
            if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] != 1) return 0;
            grid[r][c] = 0;
            return 1 + Area(r + 1, c) + Area(r - 1, c) + Area(r, c + 1) + Area(r, c - 1);
        }
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) best = Math.Max(best, Area(r, c));
        return best;
    }
}
```

```java
class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        int best = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++) best = Math.max(best, area(grid, r, c));
        return best;
    }

    private int area(int[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != 1) return 0;
        g[r][c] = 0;
        return 1 + area(g, r + 1, c) + area(g, r - 1, c) + area(g, r, c + 1) + area(g, r, c - 1);
    }
}
```

```python
class Solution:
    def maxAreaOfIsland(self, grid: List[List[int]]) -> int:
        rows, cols = len(grid), len(grid[0])
        def area(r, c):
            if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] != 1:
                return 0
            grid[r][c] = 0
            return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)
        return max(area(r, c) for r in range(rows) for c in range(cols))
```

```cpp
class Solution {
public:
    int maxAreaOfIsland(vector<vector<int>>& grid) {
        int best = 0;
        for (int r = 0; r < (int)grid.size(); r++)
            for (int c = 0; c < (int)grid[0].size(); c++) best = max(best, area(grid, r, c));
        return best;
    }
private:
    int area(vector<vector<int>>& g, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != 1) return 0;
        g[r][c] = 0;                               // count each cell once
        return 1 + area(g, r + 1, c) + area(g, r - 1, c) + area(g, r, c + 1) + area(g, r, c - 1);
    }
};
```

## Explain
**Time** O(R · C), **space** O(R · C) recursion in the worst case.
