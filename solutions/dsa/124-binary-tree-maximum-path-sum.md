# 124. Binary Tree Maximum Path Sum
note: DFS returns the best downward "gain" from each node (negative gains clipped to 0); at every node, val + leftGain + rightGain is a candidate path — keep the max.
tags: Dynamic Programming, Tree, Depth-First Search, Binary Tree

## Problem
A **path** in a binary tree is a sequence of nodes where each adjacent pair is connected by an edge, with no node used twice. It doesn't have to pass through the root, and it has at least one node. Return the largest possible sum of node values along any path.

## Examples
**Example 1**
```text
Input:  root = [1,2,3]
Output: 6
```
The path 2 → 1 → 3.

**Example 2**
```text
Input:  root = [-10,9,20,null,null,15,7]
Output: 42
```
The path 15 → 20 → 7. Including −10 would only lower the sum.

**Example 3**
```text
Input:  root = [-3]
Output: -3
```
A path must contain at least one node, even if every value is negative.

## Constraints
- 1 ≤ number of nodes ≤ 3 × 10^4
- −1000 ≤ Node.val ≤ 1000

## Hint 1
Every path has one highest node where it "bends". If that node is `n`, the path is `n` plus a downward path into the left subtree (maybe empty) plus one into the right subtree (maybe empty).

## Hint 2
Define `gain(n)` = the best sum of a path that **starts at n and goes down one side**. Then `gain(n) = n.val + max(0, gain(left), gain(right))`.

## Hint 3
In the same DFS, the best path bending at `n` is `n.val + max(0, gain(left)) + max(0, gain(right))`. Update a global best with it, but return only the one-sided gain to the parent.

## Starter
```csharp
public class Solution {
    public int MaxPathSum(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public int maxPathSum(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        pass
```

```cpp
class Solution {
public:
    int maxPathSum(TreeNode* root) {

    }
};
```

## Tests
- `Solution().maxPathSum(build_tree([1, 2, 3]))` => `6`
- `Solution().maxPathSum(build_tree([-10, 9, 20, None, None, 15, 7]))` => `42`
- `Solution().maxPathSum(build_tree([-3]))` => `-3`
- `Solution().maxPathSum(build_tree([2, -1]))` => `2`
- `Solution().maxPathSum(build_tree([-2, -1]))` => `-1`
- `Solution().maxPathSum(build_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1]))` => `48`

## Understanding
It's *Diameter of Binary Tree* with weights. The parent can only extend a path that goes down **one** side of the child (a path can't fork), so the return value is one-sided, while the candidate answer at each node uses both sides. Negative gains are dropped (clipped to 0), because skipping a branch is always allowed. Start `best` at the smallest possible value, not 0, so all-negative trees work.

## Approach 1: Recompute gains at every node
### Intuition
For each node, compute its best path through it using a separate `Gain` function, then take the maximum over all nodes. Gains are recomputed for every ancestor.

```csharp
public class Solution {
    public int MaxPathSum(TreeNode root) {
        if (root == null) return int.MinValue;
        int through = root.val + Math.Max(0, Gain(root.left)) + Math.Max(0, Gain(root.right));
        return Math.Max(through, Math.Max(MaxPathSum(root.left), MaxPathSum(root.right)));
    }
    private int Gain(TreeNode n) =>
        n == null ? 0 : n.val + Math.Max(0, Math.Max(Gain(n.left), Gain(n.right)));
}
```

```java
class Solution {
    public int maxPathSum(TreeNode root) {
        if (root == null) return Integer.MIN_VALUE;
        int through = root.val + Math.max(0, gain(root.left)) + Math.max(0, gain(root.right));
        return Math.max(through, Math.max(maxPathSum(root.left), maxPathSum(root.right)));
    }
    private int gain(TreeNode n) {
        return n == null ? 0 : n.val + Math.max(0, Math.max(gain(n.left), gain(n.right)));
    }
}
```

```python
class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        def gain(n):
            return 0 if not n else n.val + max(0, gain(n.left), gain(n.right))
        if not root:
            return float('-inf')
        through = root.val + max(0, gain(root.left)) + max(0, gain(root.right))
        return max(through, self.maxPathSum(root.left), self.maxPathSum(root.right))
```

```cpp
class Solution {
public:
    int maxPathSum(TreeNode* root) {
        if (!root) return INT_MIN;
        int through = root->val + max(0, gain(root->left)) + max(0, gain(root->right));
        return max(through, max(maxPathSum(root->left), maxPathSum(root->right)));
    }
private:
    int gain(TreeNode* n) {
        return n ? n->val + max(0, max(gain(n->left), gain(n->right))) : 0;
    }
};
```

### Complexity
- **Time:** O(n²) worst case
- **Space:** O(h)

## Approach 2: One DFS — return the gain, record the best path
### Algorithm
1. `best = −∞`.
2. `Gain(null) = 0`. `l = max(0, Gain(left))`, `r = max(0, Gain(right))`.
3. `best = max(best, val + l + r)`; return `val + max(l, r)`.
4. Return `best`.

```csharp
public class Solution {
    private int best;
    public int MaxPathSum(TreeNode root) {
        best = int.MinValue;
        Gain(root);
        return best;
    }
    private int Gain(TreeNode n) {
        if (n == null) return 0;
        int l = Math.Max(0, Gain(n.left));
        int r = Math.Max(0, Gain(n.right));
        best = Math.Max(best, n.val + l + r);
        return n.val + Math.Max(l, r);
    }
}
```

```java
class Solution {
    private int best;
    public int maxPathSum(TreeNode root) {
        best = Integer.MIN_VALUE;
        gain(root);
        return best;
    }
    private int gain(TreeNode n) {
        if (n == null) return 0;
        int l = Math.max(0, gain(n.left));
        int r = Math.max(0, gain(n.right));
        best = Math.max(best, n.val + l + r);
        return n.val + Math.max(l, r);
    }
}
```

```python
class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        best = float('-inf')
        def gain(n):
            nonlocal best
            if not n:
                return 0
            l = max(0, gain(n.left))
            r = max(0, gain(n.right))
            best = max(best, n.val + l + r)
            return n.val + max(l, r)
        gain(root)
        return best
```

```cpp
class Solution {
public:
    int maxPathSum(TreeNode* root) {
        best = INT_MIN;
        gain(root);
        return best;
    }
private:
    int best = INT_MIN;
    int gain(TreeNode* n) {
        if (!n) return 0;
        int l = max(0, gain(n->left));             // drop a negative branch
        int r = max(0, gain(n->right));
        best = max(best, n->val + l + r);          // path that bends at n
        return n->val + max(l, r);                 // path the parent can extend
    }
};
```

### Dry run — `[-10,9,20,null,null,15,7]`
| node | l | r | candidate (val + l + r) | returns |
|------|---|---|-------------------------|---------|
| 9 | 0 | 0 | 9 | 9 |
| 15 | 0 | 0 | 15 | 15 |
| 7 | 0 | 0 | 7 | 7 |
| 20 | 15 | 7 | **42** | 35 |
| −10 | 9 | 35 | 34 | 25 |

Best: **42**

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Explain
Give Approach 2 and clearly separate the two quantities: the **returned** one-sided gain (what a parent can extend) and the **recorded** two-sided path (the answer candidate). Mention clipping negative gains to 0 and initialising `best` to −∞.
