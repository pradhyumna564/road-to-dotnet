# 1448. Count Good Nodes in Binary Tree
note: Top-down DFS carrying the largest value seen on the path from the root; a node is good when its value is at least that maximum.
tags: Tree, Depth-First Search, Breadth-First Search, Binary Tree

## Problem
A node X in a binary tree is **good** if no node on the path from the root down to X has a value **greater** than X. Return how many good nodes the tree has. The root is always good.

## Examples
**Example 1**
```text
Input:  root = [3,1,4,3,null,1,5]
Output: 4
```
Good: the root 3, the 3 under 1, the 4, and the 5. The 1s are not good (3 is above them).

**Example 2**
```text
Input:  root = [3,3,null,4,2]
Output: 3
```
The 2 isn't good: its path 3 → 3 → 2 contains larger values.

**Example 3**
```text
Input:  root = [1]
Output: 1
```

## Constraints
- 1 ≤ number of nodes ≤ 10^5
- −10^4 ≤ Node.val ≤ 10^4

## Hint 1
Whether a node is good depends only on the **path above it**. What single number about that path do you need?

## Hint 2
The maximum value on the path so far.

## Hint 3
DFS with a parameter `maxSoFar`. Count the node if `val ≥ maxSoFar`, then recurse into both children with `max(maxSoFar, val)`.

## Starter
```csharp
public class Solution {
    public int GoodNodes(TreeNode root) {
        
    }
}
```

```java
class Solution {
    public int goodNodes(TreeNode root) {
        
    }
}
```

```python
class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        pass
```

```cpp
class Solution {
public:
    int goodNodes(TreeNode* root) {

    }
};
```

## Tests
- `Solution().goodNodes(build_tree([3, 1, 4, 3, None, 1, 5]))` => `4`
- `Solution().goodNodes(build_tree([3, 3, None, 4, 2]))` => `3`
- `Solution().goodNodes(build_tree([1]))` => `1`
- `Solution().goodNodes(build_tree([2, None, 4, 10, 8, None, None, 4]))` => `4`

## Understanding
This is the standard **top-down** DFS: the information flows from the parent to the child as a parameter. "Good" uses `≥`, so a value equal to the maximum so far still counts.

## Approach 1: Keep the whole path
### Intuition
DFS while keeping the list of values on the current path; at each node check against the path's maximum. It's correct but re-scans the path at every node.

```csharp
public class Solution {
    public int GoodNodes(TreeNode root) {
        var path = new List<int>();
        int Dfs(TreeNode n) {
            if (n == null) return 0;
            int good = path.Count == 0 || n.val >= path.Max() ? 1 : 0;
            path.Add(n.val);
            good += Dfs(n.left) + Dfs(n.right);
            path.RemoveAt(path.Count - 1);
            return good;
        }
        return Dfs(root);
    }
}
```

```java
class Solution {
    private final List<Integer> path = new ArrayList<>();
    public int goodNodes(TreeNode root) {
        if (root == null) return 0;
        int good = 1;
        for (int v : path) if (v > root.val) { good = 0; break; }
        path.add(root.val);
        good += goodNodes(root.left) + goodNodes(root.right);
        path.remove(path.size() - 1);
        return good;
    }
}
```

```python
class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        path = []
        def dfs(n):
            if not n:
                return 0
            good = 1 if not path or n.val >= max(path) else 0
            path.append(n.val)
            good += dfs(n.left) + dfs(n.right)
            path.pop()
            return good
        return dfs(root)
```

```cpp
class Solution {
public:
    int goodNodes(TreeNode* root) {
        if (!root) return 0;
        int good = 1;
        for (int v : path) if (v > root->val) { good = 0; break; }   // scan the whole path
        path.push_back(root->val);
        good += goodNodes(root->left) + goodNodes(root->right);
        path.pop_back();
        return good;
    }
private:
    vector<int> path;
};
```

### Complexity
- **Time:** O(n · h)
- **Space:** O(h)

## Approach 2: Pass the maximum down
### Algorithm
1. `Dfs(n, maxSoFar)`: null → 0.
2. `good = n.val >= maxSoFar ? 1 : 0`; `m = max(maxSoFar, n.val)`.
3. Return `good + Dfs(n.left, m) + Dfs(n.right, m)`; start with `Dfs(root, root.val)`.

```csharp
public class Solution {
    public int GoodNodes(TreeNode root) => Dfs(root, int.MinValue);
    private int Dfs(TreeNode n, int maxSoFar) {
        if (n == null) return 0;
        int good = n.val >= maxSoFar ? 1 : 0;
        int m = Math.Max(maxSoFar, n.val);
        return good + Dfs(n.left, m) + Dfs(n.right, m);
    }
}
```

```java
class Solution {
    public int goodNodes(TreeNode root) { return dfs(root, Integer.MIN_VALUE); }
    private int dfs(TreeNode n, int maxSoFar) {
        if (n == null) return 0;
        int good = n.val >= maxSoFar ? 1 : 0;
        int m = Math.max(maxSoFar, n.val);
        return good + dfs(n.left, m) + dfs(n.right, m);
    }
}
```

```python
class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        def dfs(n, max_so_far):
            if not n:
                return 0
            good = 1 if n.val >= max_so_far else 0
            m = max(max_so_far, n.val)
            return good + dfs(n.left, m) + dfs(n.right, m)
        return dfs(root, float('-inf'))
```

```cpp
class Solution {
public:
    int goodNodes(TreeNode* root) { return dfs(root, INT_MIN); }
private:
    int dfs(TreeNode* n, int maxSoFar) {
        if (!n) return 0;
        int good = n->val >= maxSoFar ? 1 : 0;
        int m = max(maxSoFar, n->val);             // pass the path maximum down
        return good + dfs(n->left, m) + dfs(n->right, m);
    }
};
```

### Dry run — `[3,1,4,3,null,1,5]`
| node | maxSoFar | good? | passes down |
|------|----------|-------|-------------|
| 3 (root) | −∞ | yes | 3 |
| 1 | 3 | no | 3 |
| 3 (under 1) | 3 | yes (≥) | 3 |
| 4 | 3 | yes | 4 |
| 1 (under 4) | 4 | no | 4 |
| 5 | 4 | yes | 5 |

Total: **4**

### Complexity
- **Time:** O(n)
- **Space:** O(h)

## Explain
Give Approach 2 and say "information from above goes in a parameter". It pairs well with *Validate Binary Search Tree*, which passes down a (low, high) range in the same way.
