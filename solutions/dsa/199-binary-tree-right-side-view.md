# 199. Binary Tree Right Side View
note: The visible node on each level is its rightmost one — take the last node of every BFS level, or do a right-first DFS and keep the first node seen at each depth.
tags: Tree, Depth-First Search, Breadth-First Search, Binary Tree

## Problem
Imagine standing to the right of a binary tree. Return the values of the nodes you can see, from top to bottom; on each level, that's the rightmost node.

## Examples
**Example 1**
```text
Input:  root = [1,2,3,null,5,null,4]
Output: [1,3,4]
```

**Example 2**
```text
Input:  root = [1,2,3,4]
Output: [1,3,4]
```
On the third level, only 4 exists. It's a left descendant, but nothing to its right hides it.

**Example 3**
```text
Input:  root = []
Output: []
```

## Constraints
- 0 ≤ number of nodes ≤ 100
- −100 ≤ Node.val ≤ 100

## Hint 1
It's not "follow the right pointers": in Example 2 the visible node on level 3 is in the **left** subtree.

## Hint 2
What you see is exactly one node per level: the rightmost one. Level order traversal gives you the levels.

## Hint 3
BFS: the last node popped in each level is the answer for that level. Or DFS visiting right before left: the first node reached at each new depth is the visible one.

## Starter
```csharp
public class Solution {
    public IList<int> RightSideView(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {

    }
};
```

## Tests
- `Solution().rightSideView(build_tree([1, 2, 3, None, 5, None, 4]))` => `[1, 3, 4]`
- `Solution().rightSideView(build_tree([1, 2, 3, 4]))` => `[1, 3, 4]`
- `Solution().rightSideView(build_tree([]))` => `[]`
- `Solution().rightSideView(build_tree([1, None, 3]))` => `[1, 3]`

## Understanding
The result has one value per level, so the length equals the tree's height. Both traversals work; what matters is defining "visible" as "rightmost on its level".

## Approach 1: DFS, right child first
### Algorithm
DFS carrying the depth, visiting the right child before the left. When `depth == result.size`, this is the first node seen at that depth, which is the rightmost one, so append it.

```csharp
public class Solution {
    public IList<int> RightSideView(TreeNode root) {
        var res = new List<int>();
        void Dfs(TreeNode n, int d) {
            if (n == null) return;
            if (d == res.Count) res.Add(n.val);
            Dfs(n.right, d + 1);
            Dfs(n.left, d + 1);
        }
        Dfs(root, 0);
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, 0, res);
        return res;
    }
    private void dfs(TreeNode n, int d, List<Integer> res) {
        if (n == null) return;
        if (d == res.size()) res.add(n.val);
        dfs(n.right, d + 1, res);
        dfs(n.left, d + 1, res);
    }
}
```

```python
class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        res = []
        def dfs(n, d):
            if not n:
                return
            if d == len(res):
                res.append(n.val)
            dfs(n.right, d + 1)
            dfs(n.left, d + 1)
        dfs(root, 0)
        return res
```

```cpp
class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {
        vector<int> res;
        dfs(root, 0, res);
        return res;
    }
private:
    void dfs(TreeNode* n, int d, vector<int>& res) {
        if (!n) return;
        if (d == (int)res.size()) res.push_back(n->val);   // first node seen at this depth
        dfs(n->right, d + 1, res);                         // right first
        dfs(n->left, d + 1, res);
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Approach 2: BFS, last node of each level
### Algorithm
Level-order BFS; after processing each level, append the value of the last node taken from that level.

```csharp
public class Solution {
    public IList<int> RightSideView(TreeNode root) {
        var res = new List<int>();
        var q = new Queue<TreeNode>();
        if (root != null) q.Enqueue(root);
        while (q.Count > 0) {
            TreeNode last = null;
            for (int i = q.Count; i > 0; i--) {
                last = q.Dequeue();
                if (last.left != null) q.Enqueue(last.left);
                if (last.right != null) q.Enqueue(last.right);
            }
            res.Add(last.val);
        }
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Deque<TreeNode> q = new ArrayDeque<>();
        if (root != null) q.add(root);
        while (!q.isEmpty()) {
            TreeNode last = null;
            for (int i = q.size(); i > 0; i--) {
                last = q.poll();
                if (last.left != null) q.add(last.left);
                if (last.right != null) q.add(last.right);
            }
            res.add(last.val);
        }
        return res;
    }
}
```

```python
class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        res, q = [], deque([root] if root else [])
        while q:
            for _ in range(len(q)):
                last = q.popleft()
                if last.left: q.append(last.left)
                if last.right: q.append(last.right)
            res.append(last.val)
        return res
```

```cpp
class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {
        vector<int> res;
        queue<TreeNode*> q;
        if (root) q.push(root);
        while (!q.empty()) {
            TreeNode* last = nullptr;
            for (int i = q.size(); i > 0; i--) {
                last = q.front(); q.pop();
                if (last->left) q.push(last->left);
                if (last->right) q.push(last->right);
            }
            res.push_back(last->val);              // the level's rightmost node
        }
        return res;
    }
};
```

### Dry run — `[1,2,3,4]`
| level | nodes (left → right) | last |
|-------|----------------------|------|
| 1 | 1 | 1 |
| 2 | 2, 3 | 3 |
| 3 | 4 | 4 |

Result: **[1, 3, 4]**

### Complexity
- **Time:** O(n)
- **Space:** O(width)

## Explain
Give the BFS version as the most natural ("last of each level"), then mention the right-first DFS trick that uses O(h) memory. Point out Example 2: the answer isn't the chain of right children.
