# 543. Diameter of Binary Tree
note: One DFS returns each node's height; at every node, left height + right height is a candidate path length — keep the best.
tags: Tree, Depth-First Search, Binary Tree

## Problem
Given the `root` of a binary tree, return its **diameter**: the number of **edges** on the longest path between any two nodes. The path doesn't have to pass through the root.

## Examples
**Example 1**
```text
Input:  root = [1,2,3,4,5]
Output: 3
```
The path 4 → 2 → 1 → 3 (or 5 → 2 → 1 → 3) has 3 edges.

**Example 2**
```text
Input:  root = [1,2]
Output: 1
```

**Example 3**
```text
Input:  root = [1,null,2,3,null,4]
Output: 3
```
The tree is a single chain 1 → 2 → 3 → 4.

## Constraints
- 1 ≤ number of nodes ≤ 10^4
- −100 ≤ Node.val ≤ 100

## Hint 1
Every path has a single highest node. If that node is `n`, how long can the path be?

## Hint 2
It goes down into the left subtree as far as possible and down into the right subtree as far as possible: `height(left) + height(right)` edges.

## Hint 3
Compute heights bottom-up in one DFS. At each node, update a global best with `left + right`, and return `1 + max(left, right)` to the parent.

## Starter
```csharp
public class Solution {
    public int DiameterOfBinaryTree(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public int diameterOfBinaryTree(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        pass
```

```cpp
class Solution {
public:
    int diameterOfBinaryTree(TreeNode* root) {

    }
};
```

## Tests
- `Solution().diameterOfBinaryTree(build_tree([1, 2, 3, 4, 5]))` => `3`
- `Solution().diameterOfBinaryTree(build_tree([1, 2]))` => `1`
- `Solution().diameterOfBinaryTree(build_tree([1, None, 2, 3, None, 4]))` => `3`
- `Solution().diameterOfBinaryTree(build_tree([1]))` => `0`
- `Solution().diameterOfBinaryTree(build_tree([1, 2, None, 3, 4, 5, None, None, 6]))` => `4`

## Understanding
The trap is assuming the longest path goes through the root. In the last test, the root's right side is empty and the longest path (5 → 3 → 2 → 4 → 6) bends at node 2. So you must consider **every** node as the bend, which is easy if each node already knows its children's heights.

## Approach 1: Height recomputed at every node
### Intuition
For each node, compute `height(left) + height(right)` with a separate height function, and take the maximum over all nodes. Heights get recomputed many times.

```csharp
public class Solution {
    public int DiameterOfBinaryTree(TreeNode root) {
        if (root == null) return 0;
        int through = Height(root.left) + Height(root.right);
        return Math.Max(through, Math.Max(DiameterOfBinaryTree(root.left), DiameterOfBinaryTree(root.right)));
    }
    private int Height(TreeNode n) => n == null ? 0 : 1 + Math.Max(Height(n.left), Height(n.right));
}
```

```java
class Solution {
    public int diameterOfBinaryTree(TreeNode root) {
        if (root == null) return 0;
        int through = height(root.left) + height(root.right);
        return Math.max(through, Math.max(diameterOfBinaryTree(root.left), diameterOfBinaryTree(root.right)));
    }
    private int height(TreeNode n) { return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right)); }
}
```

```python
class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        def height(n):
            return 0 if not n else 1 + max(height(n.left), height(n.right))
        if not root:
            return 0
        through = height(root.left) + height(root.right)
        return max(through, self.diameterOfBinaryTree(root.left), self.diameterOfBinaryTree(root.right))
```

```cpp
class Solution {
public:
    int diameterOfBinaryTree(TreeNode* root) {
        if (!root) return 0;
        int through = height(root->left) + height(root->right);
        return max(through, max(diameterOfBinaryTree(root->left), diameterOfBinaryTree(root->right)));
    }
private:
    int height(TreeNode* n) { return n ? 1 + max(height(n->left), height(n->right)) : 0; }
};
```

### Complexity
- **Time:** O(n²) for a skewed tree (O(n log n) if balanced).
- **Space:** O(h)

## Approach 2: One DFS — return height, record diameter
### Algorithm
1. `best = 0`.
2. `Height(n)`: null → 0. `l = Height(n.left)`, `r = Height(n.right)`; `best = max(best, l + r)`; return `1 + max(l, r)`.
3. Call `Height(root)` and return `best`.

```csharp
public class Solution {
    private int best;
    public int DiameterOfBinaryTree(TreeNode root) {
        best = 0;
        Height(root);
        return best;
    }
    private int Height(TreeNode n) {
        if (n == null) return 0;
        int l = Height(n.left), r = Height(n.right);
        best = Math.Max(best, l + r);
        return 1 + Math.Max(l, r);
    }
}
```

```java
class Solution {
    private int best;
    public int diameterOfBinaryTree(TreeNode root) {
        best = 0;
        height(root);
        return best;
    }
    private int height(TreeNode n) {
        if (n == null) return 0;
        int l = height(n.left), r = height(n.right);
        best = Math.max(best, l + r);
        return 1 + Math.max(l, r);
    }
}
```

```python
class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        best = 0
        def height(n):
            nonlocal best
            if not n:
                return 0
            l, r = height(n.left), height(n.right)
            best = max(best, l + r)
            return 1 + max(l, r)
        height(root)
        return best
```

```cpp
class Solution {
public:
    int diameterOfBinaryTree(TreeNode* root) {
        best = 0;
        height(root);
        return best;
    }
private:
    int best = 0;
    int height(TreeNode* n) {
        if (!n) return 0;
        int l = height(n->left), r = height(n->right);
        best = max(best, l + r);                   // longest path bending at n
        return 1 + max(l, r);
    }
};
```

### Dry run — `[1,2,3,4,5]`
| node | l | r | l + r (candidate) | returns |
|------|---|---|-------------------|---------|
| 4 | 0 | 0 | 0 | 1 |
| 5 | 0 | 0 | 0 | 1 |
| 2 | 1 | 1 | 2 | 2 |
| 3 | 0 | 0 | 0 | 1 |
| 1 | 2 | 1 | **3** | 3 |

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Explain
Give Approach 2 and name the pattern: "return one thing (height), record another (best path)". Point out that `l + r` counts **edges**, because each height counts the nodes below `n` on one side. The exact same shape solves *Binary Tree Maximum Path Sum* with sums instead of heights.
