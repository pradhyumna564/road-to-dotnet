# 230. Kth Smallest Element in a BST
note: Inorder traversal of a BST visits values in increasing order — walk it iteratively with a stack and stop at the k-th node.
tags: Tree, Depth-First Search, Binary Search Tree, Binary Tree

## Problem
Given the `root` of a binary search tree and an integer `k`, return the **k-th smallest** value in the tree (1-indexed).

## Examples
**Example 1**
```text
Input:  root = [3,1,4,null,2], k = 1
Output: 1
```

**Example 2**
```text
Input:  root = [5,3,6,2,4,null,null,1], k = 3
Output: 3
```
In sorted order the values are 1, 2, 3, 4, 5, 6; the third is 3.

**Example 3**
```text
Input:  root = [2,1,3], k = 3
Output: 3
```

## Constraints
- 1 ≤ k ≤ n ≤ 10^4
- 0 ≤ Node.val ≤ 10^4

## Follow-up
If the BST is modified often (inserts and deletes) and you need the k-th smallest often, how would you speed it up?

## Hint 1
Which traversal of a BST produces its values in sorted order?

## Hint 2
Inorder (left, node, right). The k-th value it visits is the answer.

## Hint 3
You don't need the whole list: do the inorder walk with an explicit stack and stop as soon as you've popped k nodes.

## Starter
```csharp
public class Solution {
    public int KthSmallest(TreeNode root, int k) {
        
    }
}
```

```java
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        
    }
}
```

```python
class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {

    }
};
```

## Tests
- `Solution().kthSmallest(build_tree([3, 1, 4, None, 2]), 1)` => `1`
- `Solution().kthSmallest(build_tree([5, 3, 6, 2, 4, None, None, 1]), 3)` => `3`
- `Solution().kthSmallest(build_tree([2, 1, 3]), 3)` => `3`
- `Solution().kthSmallest(build_tree([1]), 1)` => `1`

## Understanding
The BST property gives you sorted order for free through inorder traversal. The improvement over "collect everything" is stopping early, which takes O(h + k) instead of O(n).

## Approach 1: Collect the inorder list
```csharp
public class Solution {
    public int KthSmallest(TreeNode root, int k) {
        var vals = new List<int>();
        void In(TreeNode n) { if (n == null) return; In(n.left); vals.Add(n.val); In(n.right); }
        In(root);
        return vals[k - 1];
    }
}
```

```java
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        List<Integer> vals = new ArrayList<>();
        in(root, vals);
        return vals.get(k - 1);
    }
    private void in(TreeNode n, List<Integer> vals) {
        if (n == null) return;
        in(n.left, vals); vals.add(n.val); in(n.right, vals);
    }
}
```

```python
class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        vals = []
        def inorder(n):
            if n:
                inorder(n.left); vals.append(n.val); inorder(n.right)
        inorder(root)
        return vals[k - 1]
```

```cpp
class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        vector<int> vals;
        in(root, vals);
        return vals[k - 1];
    }
private:
    void in(TreeNode* n, vector<int>& vals) {
        if (!n) return;
        in(n->left, vals); vals.push_back(n->val); in(n->right, vals);
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 2: Iterative inorder, stop at k
### Algorithm
1. `cur = root`, empty stack.
2. Loop: push `cur` and go left until null. Pop a node; `k--`; if `k == 0` return its value. Then `cur = node.right`.

```csharp
public class Solution {
    public int KthSmallest(TreeNode root, int k) {
        var st = new Stack<TreeNode>();
        var cur = root;
        while (true) {
            while (cur != null) { st.Push(cur); cur = cur.left; }
            var n = st.Pop();
            if (--k == 0) return n.val;
            cur = n.right;
        }
    }
}
```

```java
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;
        while (true) {
            while (cur != null) { st.push(cur); cur = cur.left; }
            TreeNode n = st.pop();
            if (--k == 0) return n.val;
            cur = n.right;
        }
    }
}
```

```python
class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        st, cur = [], root
        while True:
            while cur:
                st.append(cur)
                cur = cur.left
            n = st.pop()
            k -= 1
            if k == 0:
                return n.val
            cur = n.right
```

```cpp
class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        stack<TreeNode*> st;
        TreeNode* cur = root;
        while (true) {                             // iterative inorder, stop at the k-th
            while (cur) { st.push(cur); cur = cur->left; }
            TreeNode* n = st.top(); st.pop();
            if (--k == 0) return n->val;
            cur = n->right;
        }
    }
};
```

### Dry run — `[5,3,6,2,4,null,null,1]`, `k = 3`
| action | stack | popped | k |
|--------|-------|--------|---|
| go left from 5 | 5 3 2 1 | | 3 |
| pop | 5 3 2 | 1 | 2 |
| pop | 5 3 | 2 | 1 |
| pop | 5 | **3** | 0 → return 3 |

### Complexity
- **Time:** O(h + k)
- **Space:** O(h)

## Explain
Give Approach 2 and explain the early stop. For the follow-up, store each node's **subtree size**; then you can walk down choosing left or right by comparing k with the left subtree's size, in O(h) per query, and keep the sizes updated on insert and delete. That's an *order-statistic tree*.
