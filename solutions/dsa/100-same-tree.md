# 100. Same Tree
note: Two trees are equal if the roots match and both pairs of subtrees are equal — recurse in lockstep.

## Problem
Decide whether two binary trees have exactly the same shape and the same values in the same places.

## Hint 1
Compare the two roots first. What are the cases where you can answer immediately?

## Hint 2
Both null → same. Exactly one null, or different values → not the same.

## Hint 3
Otherwise they're the same only if left matches left AND right matches right.

## Starter
```csharp
public class Solution {
    public bool IsSameTree(TreeNode p, TreeNode q) {
        
    }
}
```

```java
class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        
    }
}
```

```python
class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        pass
```

## Solution
```csharp
public class Solution {
    public bool IsSameTree(TreeNode p, TreeNode q) {
        if (p == null || q == null) return p == q;
        return p.val == q.val && IsSameTree(p.left, q.left) && IsSameTree(p.right, q.right);
    }
}
```

```java
class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null || q == null) return p == q;
        return p.val == q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}
```

```python
class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if not p or not q:
            return p is q
        return p.val == q.val and self.isSameTree(p.left, q.left) and self.isSameTree(p.right, q.right)
```

## Explain
**Time** O(n), **space** O(h).
