# 226. Invert Binary Tree
note: Swap every node's left and right children — recursively (swap, then invert both subtrees) or with a queue.
tags: Tree, Depth-First Search, Breadth-First Search, Binary Tree

## Problem
Given the `root` of a binary tree, **mirror** it: every node's left and right children trade places, all the way down. Return the root.

## Examples
**Example 1**
```text
Input:  root = [4,2,7,1,3,6,9]
Output: [4,7,2,9,6,3,1]
```
```text
     4              4
   /   \          /   \
  2     7   →    7     2
 / \   / \      / \   / \
1   3 6   9    9   6 3   1
```

**Example 2**
```text
Input:  root = [2,1,3]
Output: [2,3,1]
```

**Example 3**
```text
Input:  root = []
Output: []
```

## Constraints
- 0 ≤ number of nodes ≤ 100
- −100 ≤ Node.val ≤ 100

## Hint 1
What does the mirror of an empty tree look like? And of a single node?

## Hint 2
The mirror of a tree is: the same root, with the mirrored **right** subtree on the left and the mirrored **left** subtree on the right.

## Hint 3
At each node, swap `left` and `right`, then invert both children (in either order). Return the node.

## Starter
```csharp
public class Solution {
    public TreeNode InvertTree(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public TreeNode invertTree(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        pass
```

```cpp
class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {

    }
};
```

## Tests
- `tree_to_list(Solution().invertTree(build_tree([4, 2, 7, 1, 3, 6, 9])))` => `[4, 7, 2, 9, 6, 3, 1]`
- `tree_to_list(Solution().invertTree(build_tree([2, 1, 3])))` => `[2, 3, 1]`
- `tree_to_list(Solution().invertTree(build_tree([])))` => `[]`
- `tree_to_list(Solution().invertTree(build_tree([1, 2])))` => `[1, None, 2]`

## Understanding
The tests build a tree from a level-order list and read your result back the same way (`tree_to_list`). Every node must be visited once, and the only work per node is one swap. It's the simplest "do something at every node" problem.

## Approach 1: Recursion
```csharp
public class Solution {
    public TreeNode InvertTree(TreeNode root) {
        if (root == null) return null;
        (root.left, root.right) = (root.right, root.left);
        InvertTree(root.left);
        InvertTree(root.right);
        return root;
    }
}
```

```java
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode t = root.left; root.left = root.right; root.right = t;
        invertTree(root.left);
        invertTree(root.right);
        return root;
    }
}
```

```python
class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root:
            return None
        root.left, root.right = root.right, root.left
        self.invertTree(root.left)
        self.invertTree(root.right)
        return root
```

```cpp
class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (!root) return nullptr;
        swap(root->left, root->right);
        invertTree(root->left);
        invertTree(root->right);
        return root;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(h) call stack

## Approach 2: Iterative with a queue
### Algorithm
1. Put the root in a queue (if it exists).
2. Pop a node, swap its children, push the non-null children.
3. Return the root.

```csharp
public class Solution {
    public TreeNode InvertTree(TreeNode root) {
        var q = new Queue<TreeNode>();
        if (root != null) q.Enqueue(root);
        while (q.Count > 0) {
            var n = q.Dequeue();
            (n.left, n.right) = (n.right, n.left);
            if (n.left != null) q.Enqueue(n.left);
            if (n.right != null) q.Enqueue(n.right);
        }
        return root;
    }
}
```

```java
class Solution {
    public TreeNode invertTree(TreeNode root) {
        Deque<TreeNode> q = new ArrayDeque<>();
        if (root != null) q.add(root);
        while (!q.isEmpty()) {
            TreeNode n = q.poll();
            TreeNode t = n.left; n.left = n.right; n.right = t;
            if (n.left != null) q.add(n.left);
            if (n.right != null) q.add(n.right);
        }
        return root;
    }
}
```

```python
class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        q = deque([root] if root else [])
        while q:
            n = q.popleft()
            n.left, n.right = n.right, n.left
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        return root
```

```cpp
class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        queue<TreeNode*> q;
        if (root) q.push(root);
        while (!q.empty()) {
            TreeNode* n = q.front(); q.pop();
            swap(n->left, n->right);
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
        return root;
    }
};
```

### Dry run — `[2,1,3]`
| pop | swap | queue after |
|-----|------|-------------|
| 2 | children become 3, 1 | 3, 1 |
| 3 | leaf (nothing to swap) | 1 |
| 1 | leaf | — |

Result: **[2, 3, 1]**

### Complexity
- **Time:** O(n)
- **Space:** O(width) for the queue

## Explain
Give the recursion; it's three lines and reads like the definition. Offer the queue version if asked to avoid recursion (very deep trees). Any traversal order works because each node's swap is independent of the others.
