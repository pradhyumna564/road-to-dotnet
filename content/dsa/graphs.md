## Adjacency list vs matrix
```csharp
var graph = new Dictionary<int, List<int>>();   // adjacency list: O(V + E) space — usual choice
foreach (var (a, b) in edges)
{
    if (!graph.ContainsKey(a)) graph[a] = new List<int>();
    graph[a].Add(b);
}
```

```java
Map<Integer, List<Integer>> graph = new HashMap<>();   // adjacency list: O(V + E) space — usual choice
for (int[] e : edges) graph.computeIfAbsent(e[0], k -> new ArrayList<>()).add(e[1]);
```

```python
graph = defaultdict(list)            # adjacency list: O(V + E) space — usual choice
for a, b in edges:
    graph[a].append(b)
```

```cpp
unordered_map<int, vector<int>> graph;               // adjacency list: O(V + E) space — usual choice
for (auto& e : edges) graph[e[0]].push_back(e[1]);
```
A matrix `bool[V,V]` gives O(1) edge checks but O(V²) space.

> **In real projects:** Social networks store "follows" as adjacency lists because most people follow few others.

## DFS and BFS
DFS goes deep (recursion/stack); BFS goes level by level (queue) and finds **shortest paths in unweighted graphs**.

> **In real projects:** "People you may know" (friends of friends) is a BFS two levels deep.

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

```java
int numIslands(char[][] g) {
    int count = 0;
    for (int r = 0; r < g.length; r++)
        for (int c = 0; c < g[0].length; c++)
            if (g[r][c] == '1') { count++; sink(g, r, c); }
    return count;
}
void sink(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}
```

```python
def num_islands(g):
    def sink(r, c):
        if r < 0 or c < 0 or r >= len(g) or c >= len(g[0]) or g[r][c] != "1":
            return
        g[r][c] = "0"
        sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)
    count = 0
    for r in range(len(g)):
        for c in range(len(g[0])):
            if g[r][c] == "1":
                count += 1
                sink(r, c)
    return count
```

```cpp
void sink(vector<vector<char>>& g, int r, int c) {   // C++: define (or declare) before use
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}
int numIslands(vector<vector<char>>& g) {
    int count = 0;
    for (int r = 0; r < (int)g.size(); r++)
        for (int c = 0; c < (int)g[0].size(); c++)
            if (g[r][c] == '1') { count++; sink(g, r, c); }
    return count;
}
```

> **In real projects:** Flood fill in paint tools, finding connected regions in images or maps.

## Topological sort (Kahn)
Order tasks so every prerequisite comes first. Count in-degrees; start a queue with zero in-degree nodes; when a node is removed, decrement its neighbours. If not all nodes are processed, there's a cycle (*Course Schedule*).

> **In real projects:** Build systems and package managers (NuGet, MSBuild) order projects so dependencies build first.

## Union-Find
Tracks connected components with near-O(1) `Find` and `Union` (path compression + union by rank). Detects a redundant edge when both ends are already connected.

> **In real projects:** Merging duplicate customer accounts that share an email or phone into one group.
