# 230. Kth Smallest Element in a BST
note: In-order traversal of a BST visits values in sorted order — stop at the k-th visit.

## Problem
Return the k-th smallest value (1-indexed) stored in a binary search tree.

## Hint 1
Which traversal of a BST produces the values in increasing order?

## Hint 2
In-order: left subtree, node, right subtree. The k-th node visited is the answer.

## Hint 3
Do it iteratively with an explicit stack so you can stop as soon as you've popped k nodes.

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

## Solution
```csharp
public class Solution {
    public int KthSmallest(TreeNode root, int k) {
        var st = new Stack<TreeNode>();
        var node = root;
        while (true) {
            while (node != null) { st.Push(node); node = node.left; }
            node = st.Pop();
            if (--k == 0) return node.val;
            node = node.right;
        }
    }
}
```

```java
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode node = root;
        while (true) {
            while (node != null) { st.push(node); node = node.left; }
            node = st.pop();
            if (--k == 0) return node.val;
            node = node.right;
        }
    }
}
```

```python
class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        st, node = [], root
        while True:
            while node:
                st.append(node)
                node = node.left
            node = st.pop()
            k -= 1
            if k == 0:
                return node.val
            node = node.right
```

## Explain
**Time** O(h + k), **space** O(h). If the tree changes often, storing subtree sizes in each node makes each query O(h).
