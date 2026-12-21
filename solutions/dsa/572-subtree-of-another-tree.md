# 572. Subtree of Another Tree
note: At every node of root, check "is the tree starting here the same as subRoot?" with Same Tree — or serialize both with null markers and search for one string in the other.
tags: Tree, Depth-First Search, String Matching, Binary Tree, Hash Function

## Problem
Given the roots of two binary trees, `root` and `subRoot`, return `true` if some node of `root` is the top of a subtree that's **identical** to `subRoot`: that node plus **all** of its descendants. Otherwise return `false`. A tree counts as a subtree of itself.

## Examples
**Example 1**
```text
Input:  root = [3,4,5,1,2], subRoot = [4,1,2]
Output: true
```

**Example 2**
```text
Input:  root = [3,4,5,1,2,null,null,null,null,0], subRoot = [4,1,2]
Output: false
```
The node 4 in root has an extra descendant (0), so its full subtree differs.

**Example 3**
```text
Input:  root = [1,1], subRoot = [1]
Output: true
```
The leaf 1 matches, even though the root 1 doesn't.

## Constraints
- 1 ≤ nodes in root ≤ 2000, 1 ≤ nodes in subRoot ≤ 1000
- −10^4 ≤ Node.val ≤ 10^4

## Hint 1
You already know how to check whether two trees are identical (*Same Tree*).

## Hint 2
Try every node of `root` as the possible top of the match.

## Hint 3
`isSubtree(root, sub) = same(root, sub) || isSubtree(root.left, sub) || isSubtree(root.right, sub)`, with `isSubtree(null, sub) = false`.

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

```cpp
class Solution {
public:
    bool isSubtree(TreeNode* root, TreeNode* subRoot) {

    }
};
```

## Tests
- `Solution().isSubtree(build_tree([3, 4, 5, 1, 2]), build_tree([4, 1, 2]))` => `True`
- `Solution().isSubtree(build_tree([3, 4, 5, 1, 2, None, None, None, None, 0]), build_tree([4, 1, 2]))` => `False`
- `Solution().isSubtree(build_tree([1, 1]), build_tree([1]))` => `True`
- `Solution().isSubtree(build_tree([12]), build_tree([2]))` => `False`
- `Solution().isSubtree(build_tree([1, 2, 3]), build_tree([1, 2, 3]))` => `True`

## Understanding
"Subtree" means a node **and everything below it**, not just a connected piece that looks the same. The last test is a trap for the string approach: without a separator before each value, `"12"` contains `"2"`.

## Approach 1: Serialize and search
### Intuition
Serialize both trees in preorder with null markers, putting a separator **before** every value (`,12,#,#`). Then `subRoot` is a subtree exactly when its string appears inside `root`'s string.

```csharp
public class Solution {
    public bool IsSubtree(TreeNode root, TreeNode subRoot) =>
        Ser(root).Contains(Ser(subRoot), StringComparison.Ordinal);
    private string Ser(TreeNode n) => n == null ? ",#" : $",{n.val}{Ser(n.left)}{Ser(n.right)}";
}
```

```java
class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) { return ser(root).contains(ser(subRoot)); }
    private String ser(TreeNode n) { return n == null ? ",#" : "," + n.val + ser(n.left) + ser(n.right); }
}
```

```python
class Solution:
    def isSubtree(self, root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
        def ser(n):
            return ",#" if not n else f",{n.val}{ser(n.left)}{ser(n.right)}"
        return ser(subRoot) in ser(root)
```

```cpp
class Solution {
public:
    bool isSubtree(TreeNode* root, TreeNode* subRoot) { return ser(root).find(ser(subRoot)) != string::npos; }
private:
    string ser(TreeNode* n) { return n ? "," + to_string(n->val) + ser(n->left) + ser(n->right) : ",#"; }
};
```

### Complexity
- **Time:** O(m + n) to build the strings; the search is O(m + n) with KMP, and usually fast with the library search.
- **Space:** O(m + n)

## Approach 2: Same Tree at every node
### Algorithm
1. If `root` is null, return false.
2. If `Same(root, subRoot)`, return true.
3. Return `IsSubtree(root.left, subRoot) || IsSubtree(root.right, subRoot)`.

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

```cpp
class Solution {
public:
    bool isSubtree(TreeNode* root, TreeNode* subRoot) {
        if (!root) return false;
        return same(root, subRoot) || isSubtree(root->left, subRoot) || isSubtree(root->right, subRoot);
    }
private:
    bool same(TreeNode* a, TreeNode* b) {
        if (!a || !b) return a == b;
        return a->val == b->val && same(a->left, b->left) && same(a->right, b->right);
    }
};
```

### Dry run — `root = [1,1]`, `subRoot = [1]`
| node of root | Same? | why |
|--------------|-------|-----|
| 1 (root) | no | root has a left child, subRoot doesn't |
| 1 (left leaf) | **yes** | both are single nodes with value 1 |

### Complexity
- **Time:** O(m · n) worst case, but `Same` usually stops at the first mismatch.
- **Space:** O(h)

## Explain
Give Approach 2 first; it reuses *Same Tree* and is what interviewers expect. If asked to do better, describe serialization with null markers and separators, followed by a linear-time string search (KMP) or tree hashing (Merkle-style hashes of each subtree).
