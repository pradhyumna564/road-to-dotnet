# 100. Same Tree
note: Two trees are the same if both are null, or both roots have equal values and their left subtrees and right subtrees are the same.
tags: Tree, Depth-First Search, Breadth-First Search, Binary Tree

## Problem
Given the roots `p` and `q` of two binary trees, return `true` if they're identical: the same shape, with equal values in matching positions.

## Examples
**Example 1**
```text
Input:  p = [1,2,3], q = [1,2,3]
Output: true
```

**Example 2**
```text
Input:  p = [1,2], q = [1,null,2]
Output: false
```
Same values, but 2 is a left child in one and a right child in the other.

**Example 3**
```text
Input:  p = [1,2,1], q = [1,1,2]
Output: false
```

## Constraints
- 0 ≤ nodes in each tree ≤ 100
- −10^4 ≤ Node.val ≤ 10^4

## Hint 1
Walk both trees at the same time. What has to be true at the current pair of nodes?

## Hint 2
Cases: both null → same; exactly one null → different; values differ → different.

## Hint 3
Otherwise, the answer is "left subtrees are the same AND right subtrees are the same".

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

```cpp
class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) {

    }
};
```

## Tests
- `Solution().isSameTree(build_tree([1, 2, 3]), build_tree([1, 2, 3]))` => `True`
- `Solution().isSameTree(build_tree([1, 2]), build_tree([1, None, 2]))` => `False`
- `Solution().isSameTree(build_tree([1, 2, 1]), build_tree([1, 1, 2]))` => `False`
- `Solution().isSameTree(build_tree([]), build_tree([]))` => `True`
- `Solution().isSameTree(build_tree([]), build_tree([0]))` => `False`

## Understanding
Comparing traversals **without** null markers isn't enough: `[1,2]` and `[1,null,2]` have the same preorder `1, 2`. Either include nulls in the comparison or compare structurally, node by node.

## Approach 1: Compare serializations
### Intuition
Write each tree as a preorder list **with a marker for every null**. That string determines the tree exactly, so two trees are the same exactly when their strings are equal.

```csharp
public class Solution {
    public bool IsSameTree(TreeNode p, TreeNode q) => Ser(p) == Ser(q);
    private string Ser(TreeNode n) => n == null ? "#" : $"{n.val},{Ser(n.left)},{Ser(n.right)}";
}
```

```java
class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) { return ser(p).equals(ser(q)); }
    private String ser(TreeNode n) { return n == null ? "#" : n.val + "," + ser(n.left) + "," + ser(n.right); }
}
```

```python
class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        def ser(n):
            return "#" if not n else f"{n.val},{ser(n.left)},{ser(n.right)}"
        return ser(p) == ser(q)
```

```cpp
class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) { return ser(p) == ser(q); }
private:
    string ser(TreeNode* n) { return n ? to_string(n->val) + "," + ser(n->left) + "," + ser(n->right) : "#"; }
};
```

### Complexity
- **Time:** O(n + m) nodes, though string building adds overhead.
- **Space:** O(n + m)

## Approach 2: Recursive comparison
### Algorithm
1. Both null → true. One null, or `p.val != q.val` → false.
2. Return `same(p.left, q.left) && same(p.right, q.right)`.

```csharp
public class Solution {
    public bool IsSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null || p.val != q.val) return false;
        return IsSameTree(p.left, q.left) && IsSameTree(p.right, q.right);
    }
}
```

```java
class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null || p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}
```

```python
class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if not p and not q:
            return True
        if not p or not q or p.val != q.val:
            return False
        return self.isSameTree(p.left, q.left) and self.isSameTree(p.right, q.right)
```

```cpp
class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) {
        if (!p && !q) return true;
        if (!p || !q || p->val != q->val) return false;
        return isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
    }
};
```

### Dry run — `p = [1,2]`, `q = [1,null,2]`
| pair | check | result |
|------|-------|--------|
| (1, 1) | equal values → recurse | |
| (2, null) | one is null | **false** |

### Complexity
- **Time:** O(min(n, m)) — it stops at the first difference.
- **Space:** O(h)

## Explain
Give Approach 2, listing the three base cases in order. It's a building block: *Subtree of Another Tree* calls it at every node, and *Symmetric Tree* is the same function comparing `left` with `right`.
