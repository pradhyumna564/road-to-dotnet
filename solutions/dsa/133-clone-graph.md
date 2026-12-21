# 133. Clone Graph
note: DFS with a map from original node → clone; the map doubles as the visited set and handles cycles.

## Problem
Make a deep copy of a connected undirected graph, given a reference to one of its nodes. Each node has a value and a list of neighbours.

## Hint 1
Graphs can have cycles, so a naive recursive copy would loop forever.

## Hint 2
Keep a dictionary original → copy. Before cloning a node, check if it's already in the dictionary.

## Hint 3
Create the copy, store it in the map FIRST, then clone each neighbour recursively and add it to the copy's neighbour list.

## Starter
```csharp
public class Solution {
    public Node CloneGraph(Node node) {
        
    }
}
```

```java
class Solution {
    public Node cloneGraph(Node node) {
        
    }
}
```

```python
class Solution:
    def cloneGraph(self, node: 'Optional[Node]') -> 'Optional[Node]':
        pass
```

```cpp
class Solution {
public:
    Node* cloneGraph(Node* node) {

    }
};
```

## Solution
```csharp
public class Solution {
    private readonly Dictionary<Node, Node> copies = new();

    public Node CloneGraph(Node node) {
        if (node == null) return null;
        if (copies.TryGetValue(node, out var done)) return done;
        var copy = new Node(node.val);
        copies[node] = copy;                      // register before recursing (cycles)
        foreach (var nb in node.neighbors) copy.neighbors.Add(CloneGraph(nb));
        return copy;
    }
}
```

```java
class Solution {
    private final Map<Node, Node> copies = new HashMap<>();

    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (copies.containsKey(node)) return copies.get(node);
        Node copy = new Node(node.val);
        copies.put(node, copy);
        for (Node nb : node.neighbors) copy.neighbors.add(cloneGraph(nb));
        return copy;
    }
}
```

```python
class Solution:
    def cloneGraph(self, node: 'Optional[Node]') -> 'Optional[Node]':
        copies = {}
        def clone(n):
            if n in copies:
                return copies[n]
            copy = Node(n.val)
            copies[n] = copy  # register before recursing (cycles)
            copy.neighbors = [clone(nb) for nb in n.neighbors]
            return copy
        return clone(node) if node else None
```

```cpp
class Solution {
public:
    Node* cloneGraph(Node* node) {
        if (!node) return nullptr;
        auto it = copies.find(node);
        if (it != copies.end()) return it->second;   // already copied (handles cycles)
        Node* copy = new Node(node->val);
        copies[node] = copy;                         // record before visiting neighbours
        for (Node* nb : node->neighbors) copy->neighbors.push_back(cloneGraph(nb));
        return copy;
    }
private:
    unordered_map<Node*, Node*> copies;
};
```

## Explain
**Time** O(V + E), **space** O(V).
