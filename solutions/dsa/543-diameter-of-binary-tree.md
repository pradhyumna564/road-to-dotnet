# 543. Diameter of Binary Tree
note: At every node, the longest path through it is leftHeight + rightHeight; return height upward, track the best path on the side.

## Problem
Find the length (in edges) of the longest path between any two nodes of a binary tree. The path doesn't have to go through the root.

## Hint 1
Any path has a single highest node, where it turns from the left subtree to the right subtree.

## Hint 2
The longest path turning at a node has length height(left) + height(right).

## Hint 3
Write a height function that also updates a "best" variable with left + right at each node. Return 1 + max(left, right) upward.

## Starter
```csharp
public class Solution {
    public int DiameterOfBinaryTree(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public int diameterOfBinaryTree(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    private int best;

    public int DiameterOfBinaryTree(TreeNode root) {
        best = 0;
        Height(root);
        return best;
    }

    private int Height(TreeNode n) {
        if (n == null) return 0;
        int l = Height(n.left), r = Height(n.right);
        best = Math.Max(best, l + r);
        return 1 + Math.Max(l, r);
    }
}
```

```java
class Solution {
    private int best;

    public int diameterOfBinaryTree(TreeNode root) {
        best = 0;
        height(root);
        return best;
    }

    private int height(TreeNode n) {
        if (n == null) return 0;
        int l = height(n.left), r = height(n.right);
        best = Math.max(best, l + r);
        return 1 + Math.max(l, r);
    }
}
```

```python
class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        best = 0
        def height(n):
            nonlocal best
            if not n:
                return 0
            l, r = height(n.left), height(n.right)
            best = max(best, l + r)
            return 1 + max(l, r)
        height(root)
        return best
```

## Explain
**Time** O(n), **space** O(h). One DFS computes heights and diameters together.
