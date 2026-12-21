# 417. Pacific Atlantic Water Flow
note: Work backwards: flood "uphill" from each ocean's border cells; answer = cells reached from both oceans.

## Problem
Rain on a height grid flows to neighbouring cells of equal or lower height. The Pacific touches the top and left edges, the Atlantic the bottom and right edges. List the cells from which water can reach both oceans.

## Hint 1
Simulating from every cell is slow. Reverse the question: which cells can each ocean be reached FROM?

## Hint 2
Start from the ocean's border cells and move to neighbours that are the same height or higher (water could flow down from them to you).

## Hint 3
Run that flood once for the Pacific and once for the Atlantic, each with its own visited grid. Return the cells marked in both.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> PacificAtlantic(int[][] heights) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        
    }
}
```

```python
class Solution:
    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {

    }
};
```

## Solution
```csharp
public class Solution {
    public IList<IList<int>> PacificAtlantic(int[][] heights) {
        int rows = heights.Length, cols = heights[0].Length;
        var pac = new bool[rows, cols]; var atl = new bool[rows, cols];
        void Flow(int r, int c, bool[,] seen, int prev) {
            if (r < 0 || c < 0 || r >= rows || c >= cols || seen[r, c] || heights[r][c] < prev) return;
            seen[r, c] = true;
            int h = heights[r][c];
            Flow(r + 1, c, seen, h); Flow(r - 1, c, seen, h); Flow(r, c + 1, seen, h); Flow(r, c - 1, seen, h);
        }
        for (int r = 0; r < rows; r++) { Flow(r, 0, pac, 0); Flow(r, cols - 1, atl, 0); }
        for (int c = 0; c < cols; c++) { Flow(0, c, pac, 0); Flow(rows - 1, c, atl, 0); }
        var res = new List<IList<int>>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (pac[r, c] && atl[r, c]) res.Add(new List<int> { r, c });
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        int rows = heights.length, cols = heights[0].length;
        boolean[][] pac = new boolean[rows][cols], atl = new boolean[rows][cols];
        for (int r = 0; r < rows; r++) { flow(heights, r, 0, pac, 0); flow(heights, r, cols - 1, atl, 0); }
        for (int c = 0; c < cols; c++) { flow(heights, 0, c, pac, 0); flow(heights, rows - 1, c, atl, 0); }
        List<List<Integer>> res = new ArrayList<>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (pac[r][c] && atl[r][c]) res.add(List.of(r, c));
        return res;
    }

    private void flow(int[][] h, int r, int c, boolean[][] seen, int prev) {
        if (r < 0 || c < 0 || r >= h.length || c >= h[0].length || seen[r][c] || h[r][c] < prev) return;
        seen[r][c] = true;
        flow(h, r + 1, c, seen, h[r][c]); flow(h, r - 1, c, seen, h[r][c]);
        flow(h, r, c + 1, seen, h[r][c]); flow(h, r, c - 1, seen, h[r][c]);
    }
}
```

```python
class Solution:
    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:
        rows, cols = len(heights), len(heights[0])
        def flow(starts):
            seen, stack = set(starts), list(starts)
            while stack:
                r, c = stack.pop()
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and (nr, nc) not in seen and heights[nr][nc] >= heights[r][c]:
                        seen.add((nr, nc))
                        stack.append((nr, nc))
            return seen
        pac = flow([(r, 0) for r in range(rows)] + [(0, c) for c in range(cols)])
        atl = flow([(r, cols - 1) for r in range(rows)] + [(rows - 1, c) for c in range(cols)])
        return [list(cell) for cell in pac & atl]
```

```cpp
class Solution {
public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        int rows = heights.size(), cols = heights[0].size();
        vector<vector<bool>> pac(rows, vector<bool>(cols)), atl(rows, vector<bool>(cols));
        // walk uphill from each ocean's edge
        for (int r = 0; r < rows; r++) { flow(heights, r, 0, pac, 0); flow(heights, r, cols - 1, atl, 0); }
        for (int c = 0; c < cols; c++) { flow(heights, 0, c, pac, 0); flow(heights, rows - 1, c, atl, 0); }
        vector<vector<int>> res;
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (pac[r][c] && atl[r][c]) res.push_back({r, c});
        return res;
    }
private:
    void flow(const vector<vector<int>>& h, int r, int c, vector<vector<bool>>& seen, int prev) {
        if (r < 0 || c < 0 || r >= (int)h.size() || c >= (int)h[0].size() || seen[r][c] || h[r][c] < prev) return;
        seen[r][c] = true;
        flow(h, r + 1, c, seen, h[r][c]); flow(h, r - 1, c, seen, h[r][c]);
        flow(h, r, c + 1, seen, h[r][c]); flow(h, r, c - 1, seen, h[r][c]);
    }
};
```

## Explain
**Time** O(R · C), **space** O(R · C). Each cell is visited at most once per ocean.
