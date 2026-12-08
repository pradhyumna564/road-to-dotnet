# 226. Invert Binary Tree
note: Swap the left and right child of every node — recursion visits each node once.

## Problem
Mirror a binary tree: every node's left and right subtrees trade places. Return the root.

## Hint 1
Inverting the whole tree = swap the root's two children, then invert each child's subtree.

## Hint 2
The base case is an empty tree: nothing to do, return null.

## Hint 3
Recurse on both children, then assign them back crossed over. A BFS queue that swaps children works too.

## Starter
```csharp
public class Solution {
    public TreeNode InvertTree(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public TreeNode invertTree(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        pass
```

## Solution
```csharp
public class Solution {
    public TreeNode InvertTree(TreeNode root) {
        if (root == null) return null;
        (root.left, root.right) = (InvertTree(root.right), InvertTree(root.left));
        return root;
    }
}
```

```java
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode left = invertTree(root.left);
        root.left = invertTree(root.right);
        root.right = left;
        return root;
    }
}
```

```python
class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root:
            return None
        root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root
```

## Explain
**Time** O(n), **space** O(h) for recursion, where h is the tree height.
