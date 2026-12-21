# 994. Rotting Oranges
note: Multi-source BFS: start from every rotten orange at once; each BFS layer is one minute.

## Problem
In a grid, 2 is a rotten orange, 1 a fresh one, 0 empty. Each minute, rotten oranges rot their fresh neighbours (up/down/left/right). Return the minutes until no fresh orange remains, or −1 if that never happens.

## Hint 1
Rot spreads outward from all rotten oranges at the same time — that's BFS, but with many starting points.

## Hint 2
Put every rotten orange in the queue at the start, and count the fresh ones.

## Hint 3
Process the queue level by level; each level is one minute. Rot fresh neighbours and decrement the fresh count. At the end, fresh > 0 means −1.

## Starter
```csharp
public class Solution {
    public int OrangesRotting(int[][] grid) {
        
    }
}
```

```java
class Solution {
    public int orangesRotting(int[][] grid) {
        
    }
}
```

```python
class Solution:
    def orangesRotting(self, grid: List[List[int]]) -> int:
        pass
```

```cpp
class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int OrangesRotting(int[][] grid) {
        int rows = grid.Length, cols = grid[0].Length, fresh = 0, minutes = 0;
        var q = new Queue<(int r, int c)>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) q.Enqueue((r, c));
                else if (grid[r][c] == 1) fresh++;
            }
        int[] dr = { 1, -1, 0, 0 }, dc = { 0, 0, 1, -1 };
        while (q.Count > 0 && fresh > 0) {
            minutes++;
            for (int size = q.Count; size > 0; size--) {
                var (r, c) = q.Dequeue();
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] != 1) continue;
                    grid[nr][nc] = 2; fresh--;
                    q.Enqueue((nr, nc));
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
}
```

```java
class Solution {
    public int orangesRotting(int[][] grid) {
        int rows = grid.length, cols = grid[0].length, fresh = 0, minutes = 0;
        Queue<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) q.add(new int[] { r, c });
                else if (grid[r][c] == 1) fresh++;
            }
        int[][] dirs = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };
        while (!q.isEmpty() && fresh > 0) {
            minutes++;
            for (int size = q.size(); size > 0; size--) {
                int[] cell = q.poll();
                for (int[] d : dirs) {
                    int nr = cell[0] + d[0], nc = cell[1] + d[1];
                    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] != 1) continue;
                    grid[nr][nc] = 2; fresh--;
                    q.add(new int[] { nr, nc });
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
}
```

```python
class Solution:
    def orangesRotting(self, grid: List[List[int]]) -> int:
        rows, cols = len(grid), len(grid[0])
        q = deque((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 2)
        fresh = sum(row.count(1) for row in grid)
        minutes = 0
        while q and fresh:
            minutes += 1
            for _ in range(len(q)):
                r, c = q.popleft()
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                        grid[nr][nc] = 2
                        fresh -= 1
                        q.append((nr, nc))
        return minutes if fresh == 0 else -1
```

```cpp
class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int rows = grid.size(), cols = grid[0].size(), fresh = 0, minutes = 0;
        queue<pair<int, int>> q;
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) q.push({r, c});   // every rotten orange starts at once
                else if (grid[r][c] == 1) fresh++;
            }
        int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!q.empty() && fresh > 0) {
            minutes++;
            for (int size = q.size(); size > 0; size--) {   // one minute = one BFS level
                auto [r, c] = q.front(); q.pop();
                for (auto& d : dirs) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] != 1) continue;
                    grid[nr][nc] = 2; fresh--;
                    q.push({nr, nc});
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
};
```

## Explain
**Time** O(R · C), **space** O(R · C).
