# 1584. Min Cost to Connect All Points
note: Prim's MST on the complete graph: grow the tree by always adding the closest outside point (O(n²) with a distance array).

## Problem
Connect all points on a grid so every point can reach every other, where linking two points costs their Manhattan distance |x1 − x2| + |y1 − y2|. Return the minimum total cost.

## Hint 1
This is a minimum spanning tree problem on a complete graph (every pair of points can be linked).

## Hint 2
With every pair being an edge, Kruskal must sort ~n² edges. Prim's algorithm with a simple array is O(n²) and needs no heap.

## Hint 3
Keep minDist[i] = cheapest link from point i to the tree. Repeatedly pick the unvisited point with the smallest minDist, add its cost, and update the others' minDist using it.

## Starter
```csharp
public class Solution {
    public int MinCostConnectPoints(int[][] points) {
        
    }
}
```

```java
class Solution {
    public int minCostConnectPoints(int[][] points) {
        
    }
}
```

```python
class Solution:
    def minCostConnectPoints(self, points: List[List[int]]) -> int:
        pass
```

```cpp
class Solution {
public:
    int minCostConnectPoints(vector<vector<int>>& points) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MinCostConnectPoints(int[][] points) {
        int n = points.Length, total = 0;
        var minDist = Enumerable.Repeat(int.MaxValue, n).ToArray();
        var inTree = new bool[n];
        minDist[0] = 0;
        for (int added = 0; added < n; added++) {
            int u = -1;
            for (int i = 0; i < n; i++)
                if (!inTree[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
            inTree[u] = true;
            total += minDist[u];
            for (int v = 0; v < n; v++) {
                if (inTree[v]) continue;
                int d = Math.Abs(points[u][0] - points[v][0]) + Math.Abs(points[u][1] - points[v][1]);
                minDist[v] = Math.Min(minDist[v], d);
            }
        }
        return total;
    }
}
```

```java
class Solution {
    public int minCostConnectPoints(int[][] points) {
        int n = points.length, total = 0;
        int[] minDist = new int[n];
        Arrays.fill(minDist, Integer.MAX_VALUE);
        boolean[] inTree = new boolean[n];
        minDist[0] = 0;
        for (int added = 0; added < n; added++) {
            int u = -1;
            for (int i = 0; i < n; i++)
                if (!inTree[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
            inTree[u] = true;
            total += minDist[u];
            for (int v = 0; v < n; v++) {
                if (inTree[v]) continue;
                int d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]);
                minDist[v] = Math.min(minDist[v], d);
            }
        }
        return total;
    }
}
```

```python
class Solution:
    def minCostConnectPoints(self, points: List[List[int]]) -> int:
        n = len(points)
        min_dist = [float("inf")] * n
        min_dist[0] = 0
        in_tree = [False] * n
        total = 0
        for _ in range(n):
            u = min((i for i in range(n) if not in_tree[i]), key=lambda i: min_dist[i])
            in_tree[u] = True
            total += min_dist[u]
            ux, uy = points[u]
            for v in range(n):
                if not in_tree[v]:
                    d = abs(ux - points[v][0]) + abs(uy - points[v][1])
                    if d < min_dist[v]:
                        min_dist[v] = d
        return total
```

```cpp
class Solution {
public:
    int minCostConnectPoints(vector<vector<int>>& points) {
        int n = points.size(), total = 0;
        vector<int> minDist(n, INT_MAX);              // cheapest edge into the tree so far
        vector<bool> inTree(n, false);
        minDist[0] = 0;
        for (int added = 0; added < n; added++) {     // Prim's, O(n²) for a dense graph
            int u = -1;
            for (int i = 0; i < n; i++)
                if (!inTree[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
            inTree[u] = true;
            total += minDist[u];
            for (int v = 0; v < n; v++) {
                if (inTree[v]) continue;
                int d = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1]);
                minDist[v] = min(minDist[v], d);
            }
        }
        return total;
    }
};
```

## Explain
**Time** O(n²), **space** O(n). For a dense graph this beats heap-based approaches.
