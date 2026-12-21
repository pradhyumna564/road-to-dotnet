# 104. Maximum Depth of Binary Tree
note: depth(node) = 1 + max(depth(left), depth(right)), with depth(null) = 0 — or count BFS levels.
tags: Tree, Depth-First Search, Breadth-First Search, Binary Tree

## Problem
Given the `root` of a binary tree, return its **maximum depth**: the number of nodes on the longest path from the root down to a leaf.

## Examples
**Example 1**
```text
Input:  root = [3,9,20,null,null,15,7]
Output: 3
```
The path 3 → 20 → 15 (or 3 → 20 → 7) has 3 nodes.

**Example 2**
```text
Input:  root = [1,null,2]
Output: 2
```

**Example 3**
```text
Input:  root = []
Output: 0
```

## Constraints
- 0 ≤ number of nodes ≤ 10^4
- −100 ≤ Node.val ≤ 100

## Hint 1
If you knew the depth of the left subtree and of the right subtree, what would the depth of the whole tree be?

## Hint 2
One more than the larger of the two. The empty tree has depth 0.

## Hint 3
Without recursion: BFS level by level and count the levels.

## Starter
```csharp
public class Solution {
    public int MaxDepth(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public int maxDepth(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        pass
```

```cpp
class Solution {
public:
    int maxDepth(TreeNode* root) {

    }
};
```

## Tests
- `Solution().maxDepth(build_tree([3, 9, 20, None, None, 15, 7]))` => `3`
- `Solution().maxDepth(build_tree([1, None, 2]))` => `2`
- `Solution().maxDepth(build_tree([]))` => `0`
- `Solution().maxDepth(build_tree([1]))` => `1`
- `Solution().maxDepth(build_tree([1, 2, None, 3, None, 4]))` => `4`

## Understanding
Depth here counts **nodes**, not edges, so a single node has depth 1 and an empty tree 0. It's the textbook bottom-up DFS: each subtree reports its depth to its parent.

## Approach 1: BFS, counting levels
```csharp
public class Solution {
    public int MaxDepth(TreeNode root) {
        if (root == null) return 0;
        var q = new Queue<TreeNode>();
        q.Enqueue(root);
        int depth = 0;
        while (q.Count > 0) {
            depth++;
            for (int i = q.Count; i > 0; i--) {
                var n = q.Dequeue();
                if (n.left != null) q.Enqueue(n.left);
                if (n.right != null) q.Enqueue(n.right);
            }
        }
        return depth;
    }
}
```

```java
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        Deque<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        int depth = 0;
        while (!q.isEmpty()) {
            depth++;
            for (int i = q.size(); i > 0; i--) {
                TreeNode n = q.poll();
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
        }
        return depth;
    }
}
```

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        q, depth = deque([root] if root else []), 0
        while q:
            depth += 1
            for _ in range(len(q)):
                n = q.popleft()
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
        return depth
```

```cpp
class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (!root) return 0;
        queue<TreeNode*> q;
        q.push(root);
        int depth = 0;
        while (!q.empty()) {
            depth++;
            for (int i = q.size(); i > 0; i--) {   // one whole level
                TreeNode* n = q.front(); q.pop();
                if (n->left) q.push(n->left);
                if (n->right) q.push(n->right);
            }
        }
        return depth;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(width)

## Approach 2: Recursive DFS
### Algorithm
`depth(null) = 0`; `depth(n) = 1 + max(depth(n.left), depth(n.right))`.

```csharp
public class Solution {
    public int MaxDepth(TreeNode root) =>
        root == null ? 0 : 1 + Math.Max(MaxDepth(root.left), MaxDepth(root.right));
}
```

```java
class Solution {
    public int maxDepth(TreeNode root) {
        return root == null ? 0 : 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}
```

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
```

```cpp
class Solution {
public:
    int maxDepth(TreeNode* root) {
        return root ? 1 + max(maxDepth(root->left), maxDepth(root->right)) : 0;
    }
};
```

### Dry run — `[3,9,20,null,null,15,7]`
| node | left depth | right depth | returns |
|------|------------|-------------|---------|
| 9 | 0 | 0 | 1 |
| 15 | 0 | 0 | 1 |
| 7 | 0 | 0 | 1 |
| 20 | 1 | 1 | 2 |
| 3 | 1 | 2 | **3** |

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Explain
Give the one-line recursion and name it: postorder / bottom-up DFS. Mention the BFS version when asked about very deep (skewed) trees. The same skeleton gives minimum depth (careful: a node with one child isn't a leaf), balanced-tree checks and the diameter.
