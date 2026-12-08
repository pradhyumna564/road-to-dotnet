# 105. Construct Binary Tree from Preorder and Inorder Traversal
note: The first preorder value is the root; its position in inorder splits the left and right subtrees.

## Problem
Rebuild a binary tree (with unique values) from its preorder and inorder traversal lists.

## Hint 1
Preorder always lists the root first. Where is the root in the inorder list, and what's on each side of it?

## Hint 2
Everything left of the root in inorder is the left subtree; everything right is the right subtree. The sizes tell you how to split preorder too.

## Hint 3
Store value → inorder index in a hash map, and recurse with index ranges while a shared pointer walks through preorder.

## Starter
```csharp
public class Solution {
    public TreeNode BuildTree(int[] preorder, int[] inorder) {
        
    }
}
```

```java
class Solution {
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        
    }
}
```

```python
class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        pass
```

## Solution
```csharp
public class Solution {
    private int next;
    private Dictionary<int, int> pos;

    public TreeNode BuildTree(int[] preorder, int[] inorder) {
        next = 0;
        pos = new Dictionary<int, int>();
        for (int i = 0; i < inorder.Length; i++) pos[inorder[i]] = i;
        return Build(preorder, 0, inorder.Length - 1);
    }

    private TreeNode Build(int[] preorder, int lo, int hi) {
        if (lo > hi) return null;
        var root = new TreeNode(preorder[next++]);
        int mid = pos[root.val];
        root.left = Build(preorder, lo, mid - 1);
        root.right = Build(preorder, mid + 1, hi);
        return root;
    }
}
```

```java
class Solution {
    private int next;
    private Map<Integer, Integer> pos;

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        next = 0;
        pos = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
        return build(preorder, 0, inorder.length - 1);
    }

    private TreeNode build(int[] preorder, int lo, int hi) {
        if (lo > hi) return null;
        TreeNode root = new TreeNode(preorder[next++]);
        int mid = pos.get(root.val);
        root.left = build(preorder, lo, mid - 1);
        root.right = build(preorder, mid + 1, hi);
        return root;
    }
}
```

```python
class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        pos = {v: i for i, v in enumerate(inorder)}
        it = iter(preorder)
        def build(lo, hi):
            if lo > hi:
                return None
            root = TreeNode(next(it))
            mid = pos[root.val]
            root.left = build(lo, mid - 1)
            root.right = build(mid + 1, hi)
            return root
        return build(0, len(inorder) - 1)
```

## Explain
**Time** O(n) with the index map, **space** O(n).
