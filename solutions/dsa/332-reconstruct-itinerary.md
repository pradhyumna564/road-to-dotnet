# 332. Reconstruct Itinerary
note: Hierholzer's algorithm: DFS always taking the alphabetically smallest unused ticket, and add airports to the route on the way back out; reverse at the end.

## Problem
Given airline tickets [from, to], rebuild the itinerary that starts at "JFK" and uses every ticket exactly once. If several work, return the one that is alphabetically smallest when read as a sequence.

## Hint 1
Using every edge exactly once is an Eulerian path. Greedily picking the smallest destination can strand you at a dead end.

## Hint 2
Hierholzer's fix: DFS, always taking the smallest remaining ticket, but only append an airport to the answer after all of its outgoing tickets are used up.

## Hint 3
That builds the route backwards — reverse it at the end. Keep each airport's destinations in a min-heap (or a sorted list you pop from the front).

## Starter
```csharp
public class Solution {
    public IList<string> FindItinerary(IList<IList<string>> tickets) {
        
    }
}
```

```java
class Solution {
    public List<String> findItinerary(List<List<String>> tickets) {
        
    }
}
```

```python
class Solution:
    def findItinerary(self, tickets: List[List[str]]) -> List[str]:
        pass
```

```cpp
class Solution {
public:
    vector<string> findItinerary(vector<vector<string>>& tickets) {

    }
};
```

## Solution
```csharp
public class Solution {
    public IList<string> FindItinerary(IList<IList<string>> tickets) {
        var adj = new Dictionary<string, PriorityQueue<string, string>>();
        foreach (var t in tickets) {
            if (!adj.TryGetValue(t[0], out var pq)) adj[t[0]] = pq = new PriorityQueue<string, string>(StringComparer.Ordinal);
            pq.Enqueue(t[1], t[1]);
        }
        var route = new List<string>();
        void Visit(string airport) {
            while (adj.TryGetValue(airport, out var pq) && pq.Count > 0) Visit(pq.Dequeue());
            route.Add(airport);                         // post-order
        }
        Visit("JFK");
        route.Reverse();
        return route;
    }
}
```

```java
class Solution {
    private final Map<String, PriorityQueue<String>> adj = new HashMap<>();
    private final LinkedList<String> route = new LinkedList<>();

    public List<String> findItinerary(List<List<String>> tickets) {
        for (List<String> t : tickets) adj.computeIfAbsent(t.get(0), k -> new PriorityQueue<>()).add(t.get(1));
        visit("JFK");
        return route;
    }

    private void visit(String airport) {
        PriorityQueue<String> pq = adj.get(airport);
        while (pq != null && !pq.isEmpty()) visit(pq.poll());
        route.addFirst(airport);   // post-order, built in reverse
    }
}
```

```python
class Solution:
    def findItinerary(self, tickets: List[List[str]]) -> List[str]:
        adj = defaultdict(list)
        for a, b in sorted(tickets, reverse=True):
            adj[a].append(b)  # reverse-sorted so pop() gives the smallest
        route = []
        def visit(airport):
            while adj[airport]:
                visit(adj[airport].pop())
            route.append(airport)  # post-order
        visit("JFK")
        return route[::-1]
```

```cpp
class Solution {
public:
    vector<string> findItinerary(vector<vector<string>>& tickets) {
        for (auto& t : tickets) adj[t[0]].insert(t[1]);
        visit("JFK");
        reverse(route.begin(), route.end());          // post-order built it backwards
        return route;
    }
private:
    unordered_map<string, multiset<string>> adj;      // multiset: sorted, keeps duplicates
    vector<string> route;
    void visit(const string& airport) {
        auto& dests = adj[airport];
        while (!dests.empty()) {
            string next = *dests.begin();             // smallest name first
            dests.erase(dests.begin());
            visit(next);
        }
        route.push_back(airport);
    }
};
```

## Explain
**Time** O(E log E), **space** O(E). Dead ends get appended first, which is exactly why the post-order + reverse trick produces a valid route.
