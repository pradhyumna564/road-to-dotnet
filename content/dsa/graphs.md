## Adjacency list vs matrix
```csharp
var graph = new Dictionary<int, List<int>>();   // adjacency list: O(V + E) space — usual choice
foreach (var (a, b) in edges)
{
    if (!graph.ContainsKey(a)) graph[a] = new List<int>();
    graph[a].Add(b);
}
```
A matrix `bool[V,V]` gives O(1) edge checks but O(V²) space.

## DFS and BFS
DFS goes deep (recursion/stack); BFS goes level by level (queue) and finds **shortest paths in unweighted graphs**.

## Grid problems
Treat each cell as a node with up to 4 neighbours.

```csharp
int NumIslands(char[][] g)
{
    int count = 0;
    void Sink(int r, int c)
    {
        if (r < 0 || c < 0 || r >= g.Length || c >= g[0].Length || g[r][c] != '1') return;
        g[r][c] = '0';
        Sink(r + 1, c); Sink(r - 1, c); Sink(r, c + 1); Sink(r, c - 1);
    }
    for (int r = 0; r < g.Length; r++)
        for (int c = 0; c < g[0].Length; c++)
            if (g[r][c] == '1') { count++; Sink(r, c); }
    return count;
}
```

## Topological sort (Kahn)
Order tasks so every prerequisite comes first. Count in-degrees; start a queue with zero in-degree nodes; when a node is removed, decrement its neighbours. If not all nodes are processed, there's a cycle (*Course Schedule*).

## Union-Find
Tracks connected components with near-O(1) `Find` and `Union` (path compression + union by rank). Detects a redundant edge when both ends are already connected.
