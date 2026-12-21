# 743. Network Delay Time
note: Dijkstra from k; the answer is the largest shortest-distance, or −1 if some node is unreachable.

## Problem
A signal starts at node k of a directed network with travel times on its edges. Return how long until every node has received it, or −1 if some node never does.

## Hint 1
Each node receives the signal at its shortest travel time from k. The answer is the maximum of those.

## Hint 2
Weights are non-negative, so Dijkstra's algorithm finds all shortest distances.

## Hint 3
Use a min-heap of (distance, node). Pop the closest; skip it if already settled; otherwise relax its outgoing edges.

## Starter
```csharp
public class Solution {
    public int NetworkDelayTime(int[][] times, int n, int k) {
        
    }
}
```

```java
class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        
    }
}
```

```python
class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int NetworkDelayTime(int[][] times, int n, int k) {
        var adj = new List<(int to, int w)>[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new();
        foreach (var t in times) adj[t[0]].Add((t[1], t[2]));
        var dist = new Dictionary<int, int>();
        var pq = new PriorityQueue<int, int>();
        pq.Enqueue(k, 0);
        while (pq.TryDequeue(out int u, out int d)) {
            if (dist.ContainsKey(u)) continue;          // already settled
            dist[u] = d;
            foreach (var (v, w) in adj[u])
                if (!dist.ContainsKey(v)) pq.Enqueue(v, d + w);
        }
        return dist.Count == n ? dist.Values.Max() : -1;
    }
}
```

```java
class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] t : times) adj.get(t[0]).add(new int[] { t[1], t[2] });
        Map<Integer, Integer> dist = new HashMap<>();
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);   // {distance, node}
        pq.add(new int[] { 0, k });
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int d = top[0], u = top[1];
            if (dist.containsKey(u)) continue;
            dist.put(u, d);
            for (int[] e : adj.get(u))
                if (!dist.containsKey(e[0])) pq.add(new int[] { d + e[1], e[0] });
        }
        if (dist.size() < n) return -1;
        return Collections.max(dist.values());
    }
}
```

```python
class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        adj = defaultdict(list)
        for u, v, w in times:
            adj[u].append((v, w))
        dist = {}
        heap = [(0, k)]
        while heap:
            d, u = heapq.heappop(heap)
            if u in dist:
                continue  # already settled
            dist[u] = d
            for v, w in adj[u]:
                if v not in dist:
                    heapq.heappush(heap, (d + w, v))
        return max(dist.values()) if len(dist) == n else -1
```

```cpp
class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int, int>>> adj(n + 1);   // node -> {neighbour, time}
        for (auto& t : times) adj[t[0]].push_back({t[1], t[2]});
        vector<int> dist(n + 1, -1);                  // -1 = not settled yet
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;   // {distance, node}
        pq.push({0, k});
        int settled = 0, latest = 0;
        while (!pq.empty()) {                         // Dijkstra
            auto [d, u] = pq.top(); pq.pop();
            if (dist[u] != -1) continue;              // a shorter path already won
            dist[u] = d;
            settled++;
            latest = max(latest, d);
            for (auto [v, w] : adj[u])
                if (dist[v] == -1) pq.push({d + w, v});
        }
        return settled < n ? -1 : latest;
    }
};
```

## Explain
**Time** O(E log V), **space** O(V + E).
