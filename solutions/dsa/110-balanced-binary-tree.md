# 110. Balanced Binary Tree
note: Bottom-up DFS returns a node's height, or −1 as soon as any subtree is unbalanced; the tree is balanced if the root's result isn't −1.
tags: Tree, Depth-First Search, Binary Tree

## Problem
Given a binary tree, return `true` if it's **height-balanced**: at **every** node, the heights of the left and right subtrees differ by at most 1.

## Examples
**Example 1**
```text
Input:  root = [3,9,20,null,null,15,7]
Output: true
```

**Example 2**
```text
Input:  root = [1,2,2,3,3,null,null,4,4]
Output: false
```
At the root, the left subtree has height 3 and the right subtree height 1.

**Example 3**
```text
Input:  root = []
Output: true
```

## Constraints
- 0 ≤ number of nodes ≤ 5000
- −10^4 ≤ Node.val ≤ 10^4

## Hint 1
The condition must hold at every node, not just the root. A direct approach: at each node compare the two heights, then check both children the same way.

## Hint 2
That recomputes heights over and over. Can a single bottom-up pass compute heights **and** check balance?

## Hint 3
Return the height when the subtree is balanced and −1 when it isn't. If either child returns −1, or the heights differ by more than 1, return −1 immediately.

## Starter
```csharp
public class Solution {
    public bool IsBalanced(TreeNode root) {
        
    }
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

```cpp
class Solution {
public:
    bool isBalanced(TreeNode* root) {

    }
};
```

## Tests
- `Solution().isBalanced(build_tree([3, 9, 20, None, None, 15, 7]))` => `True`
- `Solution().isBalanced(build_tree([1, 2, 2, 3, 3, None, None, 4, 4]))` => `False`
- `Solution().isBalanced(build_tree([]))` => `True`
- `Solution().isBalanced(build_tree([1, 2, None, 3]))` => `False`
- `Solution().isBalanced(build_tree([1, 2, 3, 4, None, None, 5]))` => `True`

## Understanding
"Balanced" is checked at **every** node. A tree can be balanced at the root and still fail lower down. The −1 sentinel lets one return value carry two pieces of information: the height, or "already failed".

## Approach 1: Top-down with a height helper
```csharp
public class Solution {
    public bool IsBalanced(TreeNode root) {
        if (root == null) return true;
        return Math.Abs(Height(root.left) - Height(root.right)) <= 1
            && IsBalanced(root.left) && IsBalanced(root.right);
    }
    private int Height(TreeNode n) => n == null ? 0 : 1 + Math.Max(Height(n.left), Height(n.right));
}
```

```java
class Solution {
    public boolean isBalanced(TreeNode root) {
        if (root == null) return true;
        return Math.abs(height(root.left) - height(root.right)) <= 1
            && isBalanced(root.left) && isBalanced(root.right);
    }
    private int height(TreeNode n) { return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right)); }
}
```

```python
class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        def height(n):
            return 0 if not n else 1 + max(height(n.left), height(n.right))
        if not root:
            return True
        return (abs(height(root.left) - height(root.right)) <= 1
                and self.isBalanced(root.left) and self.isBalanced(root.right))
```

```cpp
class Solution {
public:
    bool isBalanced(TreeNode* root) {
        if (!root) return true;
        return abs(height(root->left) - height(root->right)) <= 1
            && isBalanced(root->left) && isBalanced(root->right);
    }
private:
    int height(TreeNode* n) { return n ? 1 + max(height(n->left), height(n->right)) : 0; }
};
```

### Complexity
- **Time:** O(n²) worst case (skewed tree), O(n log n) when balanced.
- **Space:** O(h)

## Approach 2: Bottom-up with a −1 sentinel
### Algorithm
1. `Check(null) = 0`.
2. `l = Check(left)`; if `l == −1` return −1. Same for `r`.
3. If `|l − r| > 1` return −1; otherwise return `1 + max(l, r)`.
4. Balanced ⇔ `Check(root) != −1`.

```csharp
public class Solution {
    public bool IsBalanced(TreeNode root) => Check(root) != -1;
    private int Check(TreeNode n) {
        if (n == null) return 0;
        int l = Check(n.left);
        if (l == -1) return -1;
        int r = Check(n.right);
        if (r == -1 || Math.Abs(l - r) > 1) return -1;
        return 1 + Math.Max(l, r);
    }
}
```

```java
class Solution {
    public boolean isBalanced(TreeNode root) { return check(root) != -1; }
    private int check(TreeNode n) {
        if (n == null) return 0;
        int l = check(n.left);
        if (l == -1) return -1;
        int r = check(n.right);
        if (r == -1 || Math.abs(l - r) > 1) return -1;
        return 1 + Math.max(l, r);
    }
}
```

```python
class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        def check(n):
            if not n:
                return 0
            l = check(n.left)
            if l == -1:
                return -1
            r = check(n.right)
            if r == -1 or abs(l - r) > 1:
                return -1
            return 1 + max(l, r)
        return check(root) != -1
```

```cpp
class Solution {
public:
    bool isBalanced(TreeNode* root) { return check(root) != -1; }
private:
    int check(TreeNode* n) {                       // height, or -1 if unbalanced
        if (!n) return 0;
        int l = check(n->left);
        if (l == -1) return -1;
        int r = check(n->right);
        if (r == -1 || abs(l - r) > 1) return -1;
        return 1 + max(l, r);
    }
};
```

### Dry run — `[1,2,null,3]`
| node | l | r | returns |
|------|---|---|---------|
| 3 | 0 | 0 | 1 |
| 2 | 1 | 0 | 2 |
| 1 | 2 | 0 | \|2 − 0\| > 1 → **−1** → false |

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Explain
Give Approach 2. The sentinel value lets the function both return a height and short-circuit as soon as an imbalance is found. Mention that self-balancing trees (AVL, red-black) maintain exactly this kind of invariant on every insert.
