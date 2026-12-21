# 235. Lowest Common Ancestor of a Binary Search Tree
note: Walk down from the root: if both values are smaller go left, if both are larger go right; otherwise the current node is where they split — the LCA.
tags: Tree, Depth-First Search, Binary Search Tree, Binary Tree

## Problem
Given a binary search tree and two of its nodes `p` and `q`, return their **lowest common ancestor**: the deepest node that has both `p` and `q` as descendants. A node counts as a descendant of itself.

## Examples
**Example 1**
```text
Input:  root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8
Output: 6
```

**Example 2**
```text
Input:  root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4
Output: 2
```
2 is an ancestor of 4, and of itself.

**Example 3**
```text
Input:  root = [2,1], p = 2, q = 1
Output: 2
```

## Constraints
- 2 ≤ number of nodes ≤ 10^5
- All values are unique; p ≠ q, and both exist in the tree.

## Hint 1
Start at the root. When are both nodes in the left subtree? When are both in the right subtree?

## Hint 2
Both values smaller than the current node → both are on the left. Both larger → both are on the right.

## Hint 3
Otherwise they're on different sides (or one of them is the current node), so the current node is the lowest common ancestor.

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

```cpp
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {

    }
};
```

## Tests
- `(lambda r: Solution().lowestCommonAncestor(r, find_node(r, 2), find_node(r, 8)).val)(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]))` => `6`
- `(lambda r: Solution().lowestCommonAncestor(r, find_node(r, 2), find_node(r, 4)).val)(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]))` => `2`
- `(lambda r: Solution().lowestCommonAncestor(r, find_node(r, 2), find_node(r, 1)).val)(build_tree([2, 1]))` => `2`
- `(lambda r: Solution().lowestCommonAncestor(r, find_node(r, 3), find_node(r, 5)).val)(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]))` => `4`

## Understanding
The tests pass real nodes from the tree (`find_node`) and check the returned node's value. In a general binary tree, LCA needs a full search. In a BST the values tell you which way to go, so you only walk one path from the root.

## Approach 1: General binary-tree LCA (ignores BST order)
### Intuition
Search both subtrees. If `p` is found on one side and `q` on the other, the current node is the LCA. If both are on one side, the answer comes from that side. A node equal to `p` or `q` returns itself.

```csharp
public class Solution {
    public TreeNode LowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        var l = LowestCommonAncestor(root.left, p, q);
        var r = LowestCommonAncestor(root.right, p, q);
        if (l != null && r != null) return root;
        return l ?? r;
    }
}
```

```java
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode l = lowestCommonAncestor(root.left, p, q);
        TreeNode r = lowestCommonAncestor(root.right, p, q);
        if (l != null && r != null) return root;
        return l != null ? l : r;
    }
}
```

```python
class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        if not root or root is p or root is q:
            return root
        l = self.lowestCommonAncestor(root.left, p, q)
        r = self.lowestCommonAncestor(root.right, p, q)
        if l and r:
            return root
        return l or r
```

```cpp
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if (!root || root == p || root == q) return root;
        TreeNode* l = lowestCommonAncestor(root->left, p, q);
        TreeNode* r = lowestCommonAncestor(root->right, p, q);
        if (l && r) return root;                   // p and q on different sides
        return l ? l : r;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Approach 2: Walk down using BST order
### Algorithm
1. `cur = root`.
2. If `p.val < cur.val` and `q.val < cur.val`: `cur = cur.left`.
3. Else if both are greater: `cur = cur.right`.
4. Else return `cur`.

```csharp
public class Solution {
    public TreeNode LowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        var cur = root;
        while (cur != null) {
            if (p.val < cur.val && q.val < cur.val) cur = cur.left;
            else if (p.val > cur.val && q.val > cur.val) cur = cur.right;
            else return cur;
        }
        return null;
    }
}
```

```java
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode cur = root;
        while (cur != null) {
            if (p.val < cur.val && q.val < cur.val) cur = cur.left;
            else if (p.val > cur.val && q.val > cur.val) cur = cur.right;
            else return cur;
        }
        return null;
    }
}
```

```python
class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        cur = root
        while cur:
            if p.val < cur.val and q.val < cur.val:
                cur = cur.left
            elif p.val > cur.val and q.val > cur.val:
                cur = cur.right
            else:
                return cur
        return None
```

```cpp
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        TreeNode* cur = root;
        while (cur) {
            if (p->val < cur->val && q->val < cur->val) cur = cur->left;
            else if (p->val > cur->val && q->val > cur->val) cur = cur->right;
            else return cur;                       // they split here (or one is cur)
        }
        return nullptr;
    }
};
```

### Dry run — p = 3, q = 5
| cur | 3 and 5 vs cur | move |
|-----|----------------|------|
| 6 | both smaller | left |
| 2 | both larger | right |
| 4 | 3 < 4 < 5 → split | return **4** |

### Complexity
- **Time:** O(h)
- **Space:** O(1)

## Explain
Give Approach 2 and explain the split point: the first node whose value lies between p and q (inclusive) is their LCA. Mention Approach 1 as the general-tree version (*LCA of a Binary Tree*, 236), which is a very common follow-up question.
