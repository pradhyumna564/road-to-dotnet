## Tree traversals: pre, in, post, level
```csharp
public class TreeNode(int val = 0, TreeNode? left = null, TreeNode? right = null)
{ public int val = val; public TreeNode? left = left, right = right; }

void InOrder(TreeNode? n, List<int> res) { if (n == null) return; InOrder(n.left, res); res.Add(n.val); InOrder(n.right, res); }
```
Pre-order = node, left, right. In-order = left, node, right (sorted for a BST). Post-order = left, right, node.

> **In real projects:** Rendering nested menus, serialising a DOM, or deleting a folder tree (post-order).

## Recursive DFS
Most tree problems: answer for a node = combine answers from left and right.

```csharp
int MaxDepth(TreeNode? n) => n == null ? 0 : 1 + Math.Max(MaxDepth(n.left), MaxDepth(n.right));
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

> **In real projects:** Showing an org chart level by level, or the shortest number of clicks between pages.

## BST properties
Left subtree < node < right subtree, for every node. Validate by passing down (min, max) bounds, not just comparing with children.

> **In real projects:** SortedDictionary and database indexes keep keys ordered for range queries.

## Height and diameter
Diameter = longest path between any two nodes = max over nodes of `height(left) + height(right)`. Compute heights in one DFS and update a global best.

> **In real projects:** Deep trees mean slow lookups — the reason databases use balanced B-trees.
