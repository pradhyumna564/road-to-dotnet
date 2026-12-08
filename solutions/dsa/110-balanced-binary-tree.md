# 110. Balanced Binary Tree
note: Return the height bottom-up, or −1 as soon as any subtree is unbalanced.

## Problem
A tree is height-balanced if, at every node, the heights of the left and right subtrees differ by at most one. Check whether a given tree is.

## Hint 1
Checking the height at every node separately repeats work — O(n²) on a long chain.

## Hint 2
Compute heights bottom-up in one DFS. Each call can tell its parent both its height and whether it's balanced.

## Hint 3
Use −1 as a "not balanced" signal: if either child returns −1, or their heights differ by more than 1, return −1 straight away.

## Starter
```csharp
public class Solution {
}
```

```java
class Solution {
    public boolean isBalanced(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        pass
```

## Solution
```csharp
public class Solution {
    public bool IsBalanced(TreeNode root) => Height(root) != -1;

    private int Height(TreeNode n) {
        if (n == null) return 0;
        int l = Height(n.left);
        if (l == -1) return -1;
        int r = Height(n.right);
        if (r == -1 || Math.Abs(l - r) > 1) return -1;
        return 1 + Math.Max(l, r);
    }
}
```

```java
class Solution {
    public boolean isBalanced(TreeNode root) {
        return height(root) != -1;
    }

    private int height(TreeNode n) {
        if (n == null) return 0;
        int l = height(n.left);
        if (l == -1) return -1;
        int r = height(n.right);
        if (r == -1 || Math.abs(l - r) > 1) return -1;
        return 1 + Math.max(l, r);
    }
}
```

```python
class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        def height(n):
            if not n:
                return 0
            l = height(n.left)
            if l < 0:
                return -1
            r = height(n.right)
            if r < 0 or abs(l - r) > 1:
                return -1
            return 1 + max(l, r)
        return height(root) >= 0
```

## Explain
**Time** O(n), **space** O(h).
