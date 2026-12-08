# 1448. Count Good Nodes in Binary Tree
note: DFS carrying the largest value seen on the path so far; a node is good if it's ≥ that maximum.

## Problem
A node is "good" if no node on the path from the root down to it has a larger value. Count the good nodes.

## Hint 1
Whether a node is good depends only on the path above it — specifically on the biggest value on that path.

## Hint 2
Pass that path maximum down as a parameter while you DFS.

## Hint 3
At each node: count 1 if node.val ≥ maxSoFar, then recurse into the children with max(maxSoFar, node.val).

## Starter
```csharp
public class Solution {
}
```

```java
class Solution {
    public int goodNodes(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int GoodNodes(TreeNode root) => Count(root, int.MinValue);

    private int Count(TreeNode n, int max) {
        if (n == null) return 0;
        int good = n.val >= max ? 1 : 0;
        max = Math.Max(max, n.val);
        return good + Count(n.left, max) + Count(n.right, max);
    }
}
```

```java
class Solution {
    public int goodNodes(TreeNode root) {
        return count(root, Integer.MIN_VALUE);
    }

    private int count(TreeNode n, int max) {
        if (n == null) return 0;
        int good = n.val >= max ? 1 : 0;
        max = Math.max(max, n.val);
        return good + count(n.left, max) + count(n.right, max);
    }
}
```

```python
class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        def count(n, best):
            if not n:
                return 0
            good = 1 if n.val >= best else 0
            best = max(best, n.val)
            return good + count(n.left, best) + count(n.right, best)
        return count(root, root.val)
```

## Explain
**Time** O(n), **space** O(h).
