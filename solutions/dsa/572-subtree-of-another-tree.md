# 572. Subtree of Another Tree
note: For each node of the big tree, ask "is the tree starting here the same as subRoot?" using Same Tree.

## Problem
Decide whether some node of `root` has a subtree (that node and everything below it) identical to `subRoot`.

## Hint 1
You already know how to compare two trees for equality (Same Tree).

## Hint 2
The match, if any, must start at some node of root. Try every node as a starting point.

## Hint 3
isSubtree(root) = sameTree(root, sub) OR isSubtree(root.left) OR isSubtree(root.right); a null root can't contain a non-null tree.

## Starter
```csharp
public class Solution {
    public bool IsSubtree(TreeNode root, TreeNode subRoot) {
        
    }
}
```

```java
class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        
    }
}
```

```python
class Solution:
    def isSubtree(self, root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
        pass
```

## Solution
```csharp
public class Solution {
    public bool IsSubtree(TreeNode root, TreeNode subRoot) {
        if (root == null) return false;
        return Same(root, subRoot) || IsSubtree(root.left, subRoot) || IsSubtree(root.right, subRoot);
    }

    private bool Same(TreeNode a, TreeNode b) {
        if (a == null || b == null) return a == b;
        return a.val == b.val && Same(a.left, b.left) && Same(a.right, b.right);
    }
}
```

```java
class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        if (root == null) return false;
        return same(root, subRoot) || isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
    }

    private boolean same(TreeNode a, TreeNode b) {
        if (a == null || b == null) return a == b;
        return a.val == b.val && same(a.left, b.left) && same(a.right, b.right);
    }
}
```

```python
class Solution:
    def isSubtree(self, root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
        def same(a, b):
            if not a or not b:
                return a is b
            return a.val == b.val and same(a.left, b.left) and same(a.right, b.right)
        if not root:
            return False
        return same(root, subRoot) or self.isSubtree(root.left, subRoot) or self.isSubtree(root.right, subRoot)
```

## Explain
**Time** O(m · n) in the worst case, **space** O(h). Serialising both trees and doing a substring search (e.g. KMP) brings it to O(m + n).
