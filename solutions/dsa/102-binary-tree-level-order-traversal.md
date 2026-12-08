# 102. Binary Tree Level Order Traversal
note: BFS with a queue; process exactly queue.size() nodes per round to keep levels separate.

## Problem
Return the values of a binary tree level by level, left to right — one list per depth.

## Hint 1
Visiting nodes in order of distance from the root is breadth-first search, which uses a queue.

## Hint 2
How do you know where one level ends? At the start of a round, the queue holds exactly one full level.

## Hint 3
Read size = queue.Count, pop that many nodes into the current level's list, and enqueue their children for the next round.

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

## Solution
```csharp
public class Solution {
    public IList<IList<int>> LevelOrder(TreeNode root) {
        var res = new List<IList<int>>();
        if (root == null) return res;
        var q = new Queue<TreeNode>();
        q.Enqueue(root);
        while (q.Count > 0) {
            var level = new List<int>();
            for (int size = q.Count; size > 0; size--) {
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
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int size = q.size(); size > 0; size--) {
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

## Explain
**Time** O(n), **space** O(w) where w is the widest level.
