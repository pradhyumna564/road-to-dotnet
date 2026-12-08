# 235. Lowest Common Ancestor of a Binary Search Tree
note: In a BST, walk down from the root: go left if both values are smaller, right if both are larger, otherwise you're at the split point.

## Problem
In a binary search tree, find the lowest node that has both given nodes p and q as descendants (a node counts as its own descendant).

## Hint 1
The BST ordering tells you which side each of p and q lives on, without searching.

## Hint 2
If both are smaller than the current node, the answer is in the left subtree; if both are larger, in the right.

## Hint 3
The first node where they split (or where the node equals p or q) is the lowest common ancestor.

## Starter
```csharp
public class Solution {
    public TreeNode LowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        
    }
}
```

```java
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        
    }
}
```

```python
class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        pass
```

## Solution
```csharp
public class Solution {
    public TreeNode LowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        var node = root;
        while (node != null) {
            if (p.val < node.val && q.val < node.val) node = node.left;
            else if (p.val > node.val && q.val > node.val) node = node.right;
            else return node;
        }
        return null;
    }
}
```

```java
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode node = root;
        while (node != null) {
            if (p.val < node.val && q.val < node.val) node = node.left;
            else if (p.val > node.val && q.val > node.val) node = node.right;
            else return node;
        }
        return null;
    }
}
```

```python
class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        node = root
        while node:
            if p.val < node.val and q.val < node.val:
                node = node.left
            elif p.val > node.val and q.val > node.val:
                node = node.right
            else:
                return node
        return None
```

## Explain
**Time** O(h), **space** O(1) with a loop. For a general binary tree (no ordering) you need a full DFS instead.
