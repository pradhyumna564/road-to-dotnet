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
