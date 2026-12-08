# 98. Validate Binary Search Tree
note: Pass down an allowed (low, high) range; every node must fit strictly inside its range.

## Problem
Check whether a binary tree is a valid binary search tree: every node's left subtree holds only smaller values, its right subtree only larger values, and both subtrees are BSTs too.

## Hint 1
Comparing a node only with its direct children isn't enough — a deep node can break the rule with an ancestor.

## Hint 2
Each node has a range it must fall into, set by its ancestors. The root's range is (−∞, +∞).

## Hint 3
Going left, the upper bound becomes the parent's value; going right, the lower bound does. Use 64-bit bounds (or null) so extreme int values work.

## Starter
```csharp
public class Solution {
}
```

```java
class Solution {
    public boolean isValidBST(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        pass
```

## Solution
```csharp
public class Solution {
    public bool IsValidBST(TreeNode root) => Valid(root, long.MinValue, long.MaxValue);

    private bool Valid(TreeNode n, long low, long high) {
        if (n == null) return true;
        if (n.val <= low || n.val >= high) return false;
        return Valid(n.left, low, n.val) && Valid(n.right, n.val, high);
    }
}
```

```java
class Solution {
    public boolean isValidBST(TreeNode root) {
        return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean valid(TreeNode n, long low, long high) {
        if (n == null) return true;
        if (n.val <= low || n.val >= high) return false;
        return valid(n.left, low, n.val) && valid(n.right, n.val, high);
    }
}
```

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def valid(n, low, high):
            if not n:
                return True
            if not (low < n.val < high):
                return False
            return valid(n.left, low, n.val) and valid(n.right, n.val, high)
        return valid(root, float("-inf"), float("inf"))
```

## Explain
**Time** O(n), **space** O(h). Alternative: an in-order traversal of a valid BST is strictly increasing.
