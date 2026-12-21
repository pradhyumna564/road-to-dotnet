## Dijkstra
Shortest paths from one source with **non-negative** weights. Always expand the closest unvisited node, using a min-heap. O(E log V).

```csharp
int[] Dijkstra(List<(int to, int w)>[] g, int src)
{
    var dist = Enumerable.Repeat(int.MaxValue, g.Length).ToArray(); dist[src] = 0;
    var pq = new PriorityQueue<int, int>(); pq.Enqueue(src, 0);
    while (pq.TryDequeue(out var u, out var d))
    {
        if (d > dist[u]) continue;
        foreach (var (v, w) in g[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.Enqueue(v, dist[v]); }
    }
    return dist;
}
```

```java
int[] dijkstra(List<int[]>[] g, int src) {          // g[u] = list of {to, weight}
    int[] dist = new int[g.length];
    Arrays.fill(dist, Integer.MAX_VALUE); dist[src] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]);   // {node, dist}
    pq.add(new int[] { src, 0 });
    while (!pq.isEmpty()) {
        int[] top = pq.poll(); int u = top[0], d = top[1];
        if (d > dist[u]) continue;
        for (int[] e : g[u])
            if (d + e[1] < dist[e[0]]) { dist[e[0]] = d + e[1]; pq.add(new int[] { e[0], dist[e[0]] }); }
    }
    return dist;
}
```

```python
def dijkstra(g, src):                  # g[u] = list of (to, weight)
    dist = [float("inf")] * len(g); dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in g[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist
```

```cpp
vector<int> dijkstra(const vector<vector<pair<int, int>>>& g, int src) {   // g[u] = list of {to, weight}
    vector<int> dist(g.size(), INT_MAX);
    dist[src] = 0;
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;    // {dist, node}: min-heap
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [to, w] : g[u])
            if (d + w < dist[to]) { dist[to] = d + w; pq.push({dist[to], to}); }
    }
    return dist;
}
```

> **In real projects:** Google Maps-style routing, cheapest flight search and network packet routing all find lowest-cost paths.

## Bellman-Ford
Relax every edge V−1 times. Handles negative weights and detects negative cycles. O(V·E). Limiting to k rounds solves *Cheapest Flights Within K Stops*.

> **In real projects:** Currency-exchange arbitrage detection, where negative cycles mean free money.

## Prim and Kruskal
Minimum spanning tree (connect all nodes with the least total weight). Kruskal: sort edges, add if Union-Find says they join different components. Prim: grow from a node with a min-heap.

> **In real projects:** Laying the cheapest fibre/cable network that still connects every office.

## Eulerian paths
A path that uses every edge exactly once (*Reconstruct Itinerary*) — Hierholzer's algorithm: DFS, add nodes on the way back, then reverse.

> **In real projects:** Route planning that must use every road once — garbage trucks, street sweepers, postal rounds.
