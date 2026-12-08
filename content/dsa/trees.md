## Tree traversals: pre, in, post, level
```csharp
public class TreeNode(int val = 0, TreeNode? left = null, TreeNode? right = null)
{ public int val = val; public TreeNode? left = left, right = right; }

void InOrder(TreeNode? n, List<int> res) { if (n == null) return; InOrder(n.left, res); res.Add(n.val); InOrder(n.right, res); }
```

```java
class TreeNode { int val; TreeNode left, right; TreeNode(int val) { this.val = val; } }

void inOrder(TreeNode n, List<Integer> res) { if (n == null) return; inOrder(n.left, res); res.add(n.val); inOrder(n.right, res); }
```

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def in_order(n, res):
    if n:
        in_order(n.left, res); res.append(n.val); in_order(n.right, res)
```
Pre-order = node, left, right. In-order = left, node, right (sorted for a BST). Post-order = left, right, node.

> **In real projects:** Rendering nested menus, serialising a DOM, or deleting a folder tree (post-order).

## Recursive DFS
Most tree problems: answer for a node = combine answers from left and right.

```csharp
int MaxDepth(TreeNode? n) => n == null ? 0 : 1 + Math.Max(MaxDepth(n.left), MaxDepth(n.right));
```

```java
int maxDepth(TreeNode n) { return n == null ? 0 : 1 + Math.max(maxDepth(n.left), maxDepth(n.right)); }
```

```python
def max_depth(n):
    return 0 if not n else 1 + max(max_depth(n.left), max_depth(n.right))
```

> **In real projects:** Computing the total price of a product bundle that contains sub-bundles.

## BFS with a queue
```csharp
IList<IList<int>> LevelOrder(TreeNode? root)
{
    var res = new List<IList<int>>(); if (root == null) return res;
    var q = new Queue<TreeNode>(); q.Enqueue(root);
    while (q.Count > 0)
    {
        var level = new List<int>();
        for (int i = q.Count; i > 0; i--)
        {
            var n = q.Dequeue(); level.Add(n.val);
            if (n.left != null) q.Enqueue(n.left);
            if (n.right != null) q.Enqueue(n.right);
        }
        res.Add(level);
    }
    return res;
}
```

```java
List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>(); if (root == null) return res;
    Queue<TreeNode> q = new ArrayDeque<>(); q.add(root);
    while (!q.isEmpty()) {
        List<Integer> level = new ArrayList<>();
        for (int i = q.size(); i > 0; i--) {
            TreeNode n = q.poll(); level.add(n.val);
            if (n.left != null) q.add(n.left);
            if (n.right != null) q.add(n.right);
        }
        res.add(level);
    }
    return res;
}
```

```python
def level_order(root):
    res, q = [], deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):
            n = q.popleft(); level.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        res.append(level)
    return res
```

> **In real projects:** Showing an org chart level by level, or the shortest number of clicks between pages.

## BST properties
Left subtree < node < right subtree, for every node. Validate by passing down (min, max) bounds, not just comparing with children.

> **In real projects:** SortedDictionary and database indexes keep keys ordered for range queries.

## Height and diameter
Diameter = longest path between any two nodes = max over nodes of `height(left) + height(right)`. Compute heights in one DFS and update a global best.

> **In real projects:** Deep trees mean slow lookups — the reason databases use balanced B-trees.
