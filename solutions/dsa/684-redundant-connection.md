# 684. Redundant Connection
note: Union-Find: add edges one by one; the first edge whose two ends already share a root closes a cycle.

## Problem
A tree with n nodes (labelled 1..n) had one extra edge added, creating exactly one cycle. Return an edge you can remove to get a tree again — if several work, the one that appears last in the input.

## Hint 1
An edge creates a cycle exactly when its two endpoints are already connected.

## Hint 2
Union-Find (disjoint set union) answers "are these connected?" and "connect them" in near-constant time.

## Hint 3
Process edges in order; if find(a) == find(b), return this edge; otherwise union them. Path compression keeps the trees flat.

## Starter
```csharp
public class Solution {
    public int[] FindRedundantConnection(int[][] edges) {
        
    }
}
```

```java
class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        
    }
}
```

```python
class Solution:
    def findRedundantConnection(self, edges: List[List[int]]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> findRedundantConnection(vector<vector<int>>& edges) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int[] FindRedundantConnection(int[][] edges) {
        var parent = Enumerable.Range(0, edges.Length + 1).ToArray();
        int Find(int x) {
            while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }   // path halving
            return x;
        }
        foreach (var e in edges) {
            int a = Find(e[0]), b = Find(e[1]);
            if (a == b) return e;
            parent[a] = b;
        }
        return Array.Empty<int>();
    }
}
```

```java
class Solution {
    private int[] parent;

    public int[] findRedundantConnection(int[][] edges) {
        parent = new int[edges.length + 1];
        for (int i = 0; i < parent.length; i++) parent[i] = i;
        for (int[] e : edges) {
            int a = find(e[0]), b = find(e[1]);
            if (a == b) return e;
            parent[a] = b;
        }
        return new int[0];
    }

    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
}
```

```python
class Solution:
    def findRedundantConnection(self, edges: List[List[int]]) -> List[int]:
        parent = list(range(len(edges) + 1))
        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]  # path halving
                x = parent[x]
            return x
        for a, b in edges:
            ra, rb = find(a), find(b)
            if ra == rb:
                return [a, b]
            parent[ra] = rb
        return []
```

```cpp
class Solution {
public:
    vector<int> findRedundantConnection(vector<vector<int>>& edges) {
        parent.resize(edges.size() + 1);
        iota(parent.begin(), parent.end(), 0);
        for (auto& e : edges) {
            int a = find(e[0]), b = find(e[1]);
            if (a == b) return e;                  // already connected: this edge closes a cycle
            parent[a] = b;
        }
        return {};
    }
private:
    vector<int> parent;
    int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }   // path halving
        return x;
    }
};
```

## Explain
**Time** O(n · α(n)) ≈ O(n), **space** O(n). The first edge that closes the cycle is also the last edge of the cycle in input order.
