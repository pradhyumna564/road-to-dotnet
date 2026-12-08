# 124. Binary Tree Maximum Path Sum
note: Each node returns its best single downward branch (never negative); the best path through it is node + left + right.

## Problem
A path is any sequence of connected nodes, each used at most once; it doesn't need to pass through the root. Find the largest possible sum of node values on a path (values can be negative).

## Hint 1
Like the diameter problem, every path has one top node where it bends. Consider each node as that top.

## Hint 2
The best path bending at a node = node.val + best downward gain from left + best downward gain from right, where a negative gain is replaced by 0 (just don't go that way).

## Hint 3
The DFS returns only ONE branch upward (node.val + max(leftGain, rightGain)), because a path passing through the parent can't fork.

## Starter
```csharp
public class Solution {
    public int MaxPathSum(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public int maxPathSum(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    private int best;

    public int MaxPathSum(TreeNode root) {
        best = int.MinValue;
        Gain(root);
        return best;
    }

    private int Gain(TreeNode n) {
        if (n == null) return 0;
        int l = Math.Max(0, Gain(n.left)), r = Math.Max(0, Gain(n.right));
        best = Math.Max(best, n.val + l + r);
        return n.val + Math.Max(l, r);
    }
}
```

```java
class Solution {
    private int best;

    public int maxPathSum(TreeNode root) {
        best = Integer.MIN_VALUE;
        gain(root);
        return best;
    }

    private int gain(TreeNode n) {
        if (n == null) return 0;
        int l = Math.max(0, gain(n.left)), r = Math.max(0, gain(n.right));
        best = Math.max(best, n.val + l + r);
        return n.val + Math.max(l, r);
    }
}
```

```python
class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        best = float("-inf")
        def gain(n):
            nonlocal best
            if not n:
                return 0
            l, r = max(0, gain(n.left)), max(0, gain(n.right))
            best = max(best, n.val + l + r)
            return n.val + max(l, r)
        gain(root)
        return best
```

## Explain
**Time** O(n), **space** O(h). Start the global best at the smallest value so all-negative trees work.
