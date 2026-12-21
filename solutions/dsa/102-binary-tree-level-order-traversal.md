# 102. Binary Tree Level Order Traversal
note: BFS with a queue; at the start of each round the queue holds exactly one level — take that many nodes, collect their values, enqueue their children.
tags: Tree, Breadth-First Search, Binary Tree

## Problem
Given the `root` of a binary tree, return its values **level by level**, from top to bottom and left to right within each level, as a list of lists.

## Examples
**Example 1**
```text
Input:  root = [3,9,20,null,null,15,7]
Output: [[3],[9,20],[15,7]]
```

**Example 2**
```text
Input:  root = [1]
Output: [[1]]
```

**Example 3**
```text
Input:  root = []
Output: []
```

## Constraints
- 0 ≤ number of nodes ≤ 2000
- −1000 ≤ Node.val ≤ 1000

## Hint 1
Nodes of one level should be processed before any node of the next level. Which data structure gives "first in, first out"?

## Hint 2
A queue. Start with the root; each node you take out adds its children to the back.

## Hint 3
To split the output by levels, record `count = queue.size` before processing a level, and take exactly `count` nodes.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> LevelOrder(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {

    }
};
```

## Tests
- `Solution().levelOrder(build_tree([3, 9, 20, None, None, 15, 7]))` => `[[3], [9, 20], [15, 7]]`
- `Solution().levelOrder(build_tree([1]))` => `[[1]]`
- `Solution().levelOrder(build_tree([]))` => `[]`
- `Solution().levelOrder(build_tree([1, 2, 3, 4, None, None, 5]))` => `[[1], [2, 3], [4, 5]]`

## Understanding
This is the template for every "per level" tree question (right side view, level averages, zigzag order, minimum depth). The only subtle part is knowing where one level ends, which the size snapshot solves.

## Approach 1: DFS with a depth index
### Intuition
Do a preorder DFS that carries the depth. The first time you reach depth `d`, add an empty list; then append the node's value to `res[d]`. Preorder visits left before right, so each level comes out in left-to-right order.

```csharp
public class Solution {
    public IList<IList<int>> LevelOrder(TreeNode root) {
        var res = new List<IList<int>>();
        void Dfs(TreeNode n, int d) {
            if (n == null) return;
            if (d == res.Count) res.Add(new List<int>());
            res[d].Add(n.val);
            Dfs(n.left, d + 1);
            Dfs(n.right, d + 1);
        }
        Dfs(root, 0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(root, 0, res);
        return res;
    }
    private void dfs(TreeNode n, int d, List<List<Integer>> res) {
        if (n == null) return;
        if (d == res.size()) res.add(new ArrayList<>());
        res.get(d).add(n.val);
        dfs(n.left, d + 1, res);
        dfs(n.right, d + 1, res);
    }
}
```

```python
class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        res = []
        def dfs(n, d):
            if not n:
                return
            if d == len(res):
                res.append([])
            res[d].append(n.val)
            dfs(n.left, d + 1)
            dfs(n.right, d + 1)
        dfs(root, 0)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> res;
        dfs(root, 0, res);
        return res;
    }
private:
    void dfs(TreeNode* n, int d, vector<vector<int>>& res) {
        if (!n) return;
        if (d == (int)res.size()) res.push_back({});
        res[d].push_back(n->val);
        dfs(n->left, d + 1, res);
        dfs(n->right, d + 1, res);
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(h) recursion, plus the output.

## Approach 2: BFS with a level-size snapshot
### Algorithm
1. Queue with the root (if any).
2. While the queue isn't empty: `count = size`; pop `count` nodes, appending their values to `level` and enqueueing their children; add `level` to the result.

```csharp
public class Solution {
    public IList<IList<int>> LevelOrder(TreeNode root) {
        var res = new List<IList<int>>();
        var q = new Queue<TreeNode>();
        if (root != null) q.Enqueue(root);
        while (q.Count > 0) {
            var level = new List<int>();
            for (int i = q.Count; i > 0; i--) {
                var n = q.Dequeue();
                level.Add(n.val);
                if (n.left != null) q.Enqueue(n.left);
                if (n.right != null) q.Enqueue(n.right);
            }
            res.Add(level);
        }
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        Deque<TreeNode> q = new ArrayDeque<>();
        if (root != null) q.add(root);
        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int i = q.size(); i > 0; i--) {
                TreeNode n = q.poll();
                level.add(n.val);
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
            res.add(level);
        }
        return res;
    }
}
```

```python
class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        res, q = [], deque([root] if root else [])
        while q:
            level = []
            for _ in range(len(q)):
                n = q.popleft()
                level.append(n.val)
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
            res.append(level)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> res;
        queue<TreeNode*> q;
        if (root) q.push(root);
        while (!q.empty()) {
            vector<int> level;
            for (int i = q.size(); i > 0; i--) {
                TreeNode* n = q.front(); q.pop();
                level.push_back(n->val);
                if (n->left) q.push(n->left);
                if (n->right) q.push(n->right);
            }
            res.push_back(level);
        }
        return res;
    }
};
```

### Dry run — `[3,9,20,null,null,15,7]`
| round | queue at start | level | queue after |
|-------|----------------|-------|-------------|
| 1 | 3 | [3] | 9, 20 |
| 2 | 9, 20 | [9, 20] | 15, 7 |
| 3 | 15, 7 | [15, 7] | — |

### Complexity
- **Time:** O(n)
- **Space:** O(width), up to about n/2.

## Explain
Give Approach 2, the BFS template, and point out the size snapshot. Mention that the DFS version gives the same output. Variants: zigzag (reverse every other level), averages per level, and bottom-up order (reverse the result).
