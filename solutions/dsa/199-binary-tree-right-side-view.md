# 199. Binary Tree Right Side View
note: Level-order traversal, keeping only the last node of each level.

## Problem
Imagine standing to the right of a binary tree. Return the values you can see from top to bottom.

## Hint 1
From the right you see exactly one node per level.

## Hint 2
Which one? The rightmost node of each level.

## Hint 3
Run BFS level by level and record the last node popped in each round. (Or DFS visiting right first and record the first node seen at each new depth.)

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

## Solution
```csharp
public class Solution {
    public IList<int> RightSideView(TreeNode root) {
        var res = new List<int>();
        if (root == null) return res;
        var q = new Queue<TreeNode>();
        q.Enqueue(root);
        while (q.Count > 0) {
            for (int size = q.Count; size > 0; size--) {
                var n = q.Dequeue();
                if (size == 1) res.Add(n.val);            // last node of this level
                if (n.left != null) q.Enqueue(n.left);
                if (n.right != null) q.Enqueue(n.right);
            }
        }
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            for (int size = q.size(); size > 0; size--) {
                TreeNode n = q.poll();
                if (size == 1) res.add(n.val);
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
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
            for i in range(len(q)):
                n = q.popleft()
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
            res.append(n.val)  # n is the last node of this level
        return res
```

## Explain
**Time** O(n), **space** O(w).
