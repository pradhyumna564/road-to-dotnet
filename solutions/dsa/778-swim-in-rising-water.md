# 778. Swim in Rising Water
note: Dijkstra where a path's cost is its highest cell; always expand the lowest-elevation frontier cell.

## Problem
In an n×n grid of distinct elevations, at time t you can swim between adjacent cells whose elevations are both ≤ t. Find the earliest time you can get from the top-left to the bottom-right cell.

## Hint 1
The time needed for a path is the highest elevation on it. You want the path whose maximum is as small as possible.

## Hint 2
That's a shortest-path problem where the "length" is a max instead of a sum — Dijkstra still works.

## Hint 3
Use a min-heap of (maxSoFar, r, c). Pop the smallest, and push neighbours with max(maxSoFar, grid[nr][nc]). The first time you pop the target, that's the answer.

## Starter
```csharp
public class Solution {
    public int SwimInWater(int[][] grid) {
        
    }
}
```

```java
class Solution {
    public int swimInWater(int[][] grid) {
        
    }
}
```

```python
class Solution:
    def swimInWater(self, grid: List[List[int]]) -> int:
        pass
```

```cpp
class Solution {
public:
    int swimInWater(vector<vector<int>>& grid) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int SwimInWater(int[][] grid) {
        int n = grid.Length;
        var seen = new bool[n, n];
        var pq = new PriorityQueue<(int r, int c), int>();
        pq.Enqueue((0, 0), grid[0][0]);
        seen[0, 0] = true;
        int[] dr = { 1, -1, 0, 0 }, dc = { 0, 0, 1, -1 };
        while (pq.TryDequeue(out var cell, out int t)) {
            if (cell.r == n - 1 && cell.c == n - 1) return t;
            for (int d = 0; d < 4; d++) {
                int nr = cell.r + dr[d], nc = cell.c + dc[d];
                if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr, nc]) continue;
                seen[nr, nc] = true;
                pq.Enqueue((nr, nc), Math.Max(t, grid[nr][nc]));
            }
        }
        return -1;
    }
}
```

```java
class Solution {
    public int swimInWater(int[][] grid) {
        int n = grid.length;
        boolean[][] seen = new boolean[n][n];
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);   // {time, r, c}
        pq.add(new int[] { grid[0][0], 0, 0 });
        seen[0][0] = true;
        int[][] dirs = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            if (cur[1] == n - 1 && cur[2] == n - 1) return cur[0];
            for (int[] d : dirs) {
                int nr = cur[1] + d[0], nc = cur[2] + d[1];
                if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc]) continue;
                seen[nr][nc] = true;
                pq.add(new int[] { Math.max(cur[0], grid[nr][nc]), nr, nc });
            }
        }
        return -1;
    }
}
```

```python
class Solution:
    def swimInWater(self, grid: List[List[int]]) -> int:
        n = len(grid)
        heap, seen = [(grid[0][0], 0, 0)], {(0, 0)}
        while heap:
            t, r, c = heapq.heappop(heap)
            if r == c == n - 1:
                return t
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in seen:
                    seen.add((nr, nc))
                    heapq.heappush(heap, (max(t, grid[nr][nc]), nr, nc))
        return -1
```

```cpp
class Solution {
public:
    int swimInWater(vector<vector<int>>& grid) {
        int n = grid.size();
        vector<vector<bool>> seen(n, vector<bool>(n, false));
        priority_queue<array<int, 3>, vector<array<int, 3>>, greater<>> pq;   // {time, r, c}
        pq.push({grid[0][0], 0, 0});
        seen[0][0] = true;
        int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!pq.empty()) {
            auto [t, r, c] = pq.top(); pq.pop();
            if (r == n - 1 && c == n - 1) return t;
            for (auto& d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc]) continue;
                seen[nr][nc] = true;
                pq.push({max(t, grid[nr][nc]), nr, nc});   // the path costs its highest cell
            }
        }
        return -1;
    }
};
```

## Explain
**Time** O(n² log n), **space** O(n²). Binary searching on t with a BFS check also works.
