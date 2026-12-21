# 98. Validate Binary Search Tree
note: Pass down the open range (low, high) each node must fall in — going left tightens high, going right tightens low; use long or nullable bounds.
tags: Tree, Depth-First Search, Binary Search Tree, Binary Tree

## Problem
Given the `root` of a binary tree, return `true` if it's a valid **binary search tree**: for every node, all values in its left subtree are strictly smaller, all values in its right subtree are strictly larger, and both subtrees are BSTs themselves.

## Examples
**Example 1**
```text
Input:  root = [2,1,3]
Output: true
```

**Example 2**
```text
Input:  root = [5,1,4,null,null,3,6]
Output: false
```
The root's right child 4 is smaller than 5.

**Example 3**
```text
Input:  root = [5,4,6,null,null,3,7]
Output: false
```
Every parent–child pair looks fine, but 3 sits in 5's right subtree and is smaller than 5.

## Constraints
- 1 ≤ number of nodes ≤ 10^4
- −2^31 ≤ Node.val ≤ 2^31 − 1

## Hint 1
Comparing each node only with its own children isn't enough; see Example 3.

## Hint 2
Each node must lie in a range determined by its ancestors. The root can be anything; its left child must be below the root's value; and so on.

## Hint 3
`Valid(node, low, high)`: the node's value must satisfy `low < val < high`; recurse left with `(low, val)` and right with `(val, high)`. Alternatively, an inorder traversal must be strictly increasing.

## Starter
```csharp
public class Solution {
    public bool IsValidBST(TreeNode root) {
        
    }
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

```cpp
class Solution {
public:
    bool isValidBST(TreeNode* root) {

    }
};
```

## Tests
- `Solution().isValidBST(build_tree([2, 1, 3]))` => `True`
- `Solution().isValidBST(build_tree([5, 1, 4, None, None, 3, 6]))` => `False`
- `Solution().isValidBST(build_tree([5, 4, 6, None, None, 3, 7]))` => `False`
- `Solution().isValidBST(build_tree([1, 1]))` => `False`
- `Solution().isValidBST(build_tree([2147483647]))` => `True`

## Understanding
Two traps: the **local check** (Example 3), and **bounds overflow**. Node values can be `int.MaxValue`, so starting with `int.MaxValue` as the upper bound would wrongly reject `[2147483647]`. Use `long` bounds or nullable ones. Duplicates aren't allowed (strictly smaller and larger), so `[1, 1]` is invalid.

## Approach 1: Inorder traversal must be strictly increasing
### Intuition
A tree is a BST exactly when its inorder traversal is sorted with no repeats. Collect the inorder list and check it.

```csharp
public class Solution {
    public bool IsValidBST(TreeNode root) {
        var vals = new List<int>();
        void In(TreeNode n) { if (n == null) return; In(n.left); vals.Add(n.val); In(n.right); }
        In(root);
        for (int i = 1; i < vals.Count; i++) if (vals[i] <= vals[i - 1]) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean isValidBST(TreeNode root) {
        List<Integer> vals = new ArrayList<>();
        in(root, vals);
        for (int i = 1; i < vals.size(); i++) if (vals.get(i) <= vals.get(i - 1)) return false;
        return true;
    }
    private void in(TreeNode n, List<Integer> vals) {
        if (n == null) return;
        in(n.left, vals); vals.add(n.val); in(n.right, vals);
    }
}
```

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        vals = []
        def inorder(n):
            if n:
                inorder(n.left); vals.append(n.val); inorder(n.right)
        inorder(root)
        return all(a < b for a, b in zip(vals, vals[1:]))
```

```cpp
class Solution {
public:
    bool isValidBST(TreeNode* root) {
        vector<int> vals;
        in(root, vals);
        for (size_t i = 1; i < vals.size(); i++) if (vals[i] <= vals[i - 1]) return false;
        return true;                               // inorder must be strictly increasing
    }
private:
    void in(TreeNode* n, vector<int>& vals) {
        if (!n) return;
        in(n->left, vals); vals.push_back(n->val); in(n->right, vals);
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) for the list (keeping just the previous value brings it to O(h)).

## Approach 2: Pass down bounds
### Algorithm
1. `Valid(null, low, high) = true`.
2. If `val ≤ low` or `val ≥ high`, return false.
3. Return `Valid(left, low, val) && Valid(right, val, high)`; start with `(−∞, +∞)` as `long` values.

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
    public boolean isValidBST(TreeNode root) { return valid(root, Long.MIN_VALUE, Long.MAX_VALUE); }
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
            if not low < n.val < high:
                return False
            return valid(n.left, low, n.val) and valid(n.right, n.val, high)
        return valid(root, float('-inf'), float('inf'))
```

```cpp
class Solution {
public:
    bool isValidBST(TreeNode* root) { return valid(root, LLONG_MIN, LLONG_MAX); }
private:
    bool valid(TreeNode* n, long long low, long long high) {
        if (!n) return true;
        if (n->val <= low || n->val >= high) return false;
        return valid(n->left, low, n->val) && valid(n->right, n->val, high);
    }
};
```

### Dry run — `[5,4,6,null,null,3,7]`
| node | allowed range | ok? |
|------|---------------|-----|
| 5 | (−∞, ∞) | yes |
| 4 | (−∞, 5) | yes |
| 6 | (5, ∞) | yes |
| 3 | (5, 6) | **no** → false |

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Explain
Give Approach 2, explaining how the range tightens as you go down, and mention the `long` bounds. Approach 1 is a good alternative answer, especially the variant that only remembers the previous inorder value.
