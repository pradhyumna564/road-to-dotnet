# 104. Maximum Depth of Binary Tree
note: depth(node) = 1 + max(depth(left), depth(right)); an empty tree has depth 0.

## Problem
Return the number of nodes on the longest path from the root down to a leaf.

## Hint 1
If you knew the depth of the left and right subtrees, how would you get the depth of the whole tree?

## Hint 2
It's 1 (for the root) + the larger of the two subtree depths.

## Hint 3
The base case is null → 0. A level-by-level BFS that counts levels gives the same answer iteratively.

## Starter
```csharp
public class Solution {
    public int MaxDepth(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public int maxDepth(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int MaxDepth(TreeNode root) {
        return root == null ? 0 : 1 + Math.Max(MaxDepth(root.left), MaxDepth(root.right));
    }
}
```

```java
class Solution {
    public int maxDepth(TreeNode root) {
        return root == null ? 0 : 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}
```

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
```

## Explain
**Time** O(n), **space** O(h).
