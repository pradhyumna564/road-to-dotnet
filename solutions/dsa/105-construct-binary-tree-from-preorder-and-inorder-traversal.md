# 105. Construct Binary Tree from Preorder and Inorder Traversal
note: Preorder's next value is the root; its index in inorder splits the rest into left and right subtrees — recurse with a value→index map and a moving preorder pointer.
tags: Array, Hash Table, Divide and Conquer, Tree, Binary Tree

## Problem
You're given the **preorder** and **inorder** traversals of a binary tree whose values are all distinct. Rebuild the tree and return its root.

## Examples
**Example 1**
```text
Input:  preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]
Output: [3,9,20,null,null,15,7]
```

**Example 2**
```text
Input:  preorder = [-1], inorder = [-1]
Output: [-1]
```

**Example 3**
```text
Input:  preorder = [1,2,3], inorder = [3,2,1]
Output: [1,2,null,3]
```
Every node is a left child: a chain going down-left.

## Constraints
- 1 ≤ n ≤ 3000
- −3000 ≤ values ≤ 3000, all distinct
- Both arrays describe the same valid tree.

## Hint 1
In preorder, which value is the root?

## Hint 2
The first one. Find it in inorder: everything to its left is the left subtree, everything to its right is the right subtree.

## Hint 3
Recurse on those ranges. Preorder lists the root, then the entire left subtree, then the right subtree, so a single pointer moving through preorder gives the next root every time (build left before right). A hash map from value to inorder index makes each lookup O(1).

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

```cpp
class Solution {
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {

    }
};
```

## Tests
- `tree_to_list(Solution().buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7]))` => `[3, 9, 20, None, None, 15, 7]`
- `tree_to_list(Solution().buildTree([-1], [-1]))` => `[-1]`
- `tree_to_list(Solution().buildTree([1, 2, 3], [3, 2, 1]))` => `[1, 2, None, 3]`
- `tree_to_list(Solution().buildTree([1, 2, 3], [1, 2, 3]))` => `[1, None, 2, None, 3]`

## Understanding
Preorder alone can't tell you where the left subtree ends; inorder alone can't tell you the root. Together they can: the root comes from preorder, and its inorder position gives the size of the left subtree. Values must be distinct for the lookup to be unambiguous.

## Approach 1: Recursion with slicing and linear search
```csharp
public class Solution {
    public TreeNode BuildTree(int[] preorder, int[] inorder) {
        if (preorder.Length == 0) return null;
        var root = new TreeNode(preorder[0]);
        int mid = Array.IndexOf(inorder, preorder[0]);
        root.left = BuildTree(preorder[1..(mid + 1)], inorder[..mid]);
        root.right = BuildTree(preorder[(mid + 1)..], inorder[(mid + 1)..]);
        return root;
    }
}
```

```java
class Solution {
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        if (preorder.length == 0) return null;
        TreeNode root = new TreeNode(preorder[0]);
        int mid = 0;
        while (inorder[mid] != preorder[0]) mid++;
        root.left = buildTree(Arrays.copyOfRange(preorder, 1, mid + 1), Arrays.copyOfRange(inorder, 0, mid));
        root.right = buildTree(Arrays.copyOfRange(preorder, mid + 1, preorder.length),
                               Arrays.copyOfRange(inorder, mid + 1, inorder.length));
        return root;
    }
}
```

```python
class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        if not preorder:
            return None
        root = TreeNode(preorder[0])
        mid = inorder.index(preorder[0])
        root.left = self.buildTree(preorder[1:mid + 1], inorder[:mid])
        root.right = self.buildTree(preorder[mid + 1:], inorder[mid + 1:])
        return root
```

```cpp
class Solution {
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        if (preorder.empty()) return nullptr;
        TreeNode* root = new TreeNode(preorder[0]);
        int mid = find(inorder.begin(), inorder.end(), preorder[0]) - inorder.begin();
        vector<int> preL(preorder.begin() + 1, preorder.begin() + mid + 1), inL(inorder.begin(), inorder.begin() + mid);
        vector<int> preR(preorder.begin() + mid + 1, preorder.end()), inR(inorder.begin() + mid + 1, inorder.end());
        root->left = buildTree(preL, inL);
        root->right = buildTree(preR, inR);
        return root;
    }
};
```

### Complexity
- **Time:** O(n²) — the search and the slices copy O(n) at each level of a skewed tree.
- **Space:** O(n²) worst case for the copies.

## Approach 2: Index map + moving preorder pointer
### Algorithm
1. `pos[value] = index in inorder`; `pre = 0`.
2. `Build(lo, hi)` builds the subtree whose inorder range is `[lo, hi]`: if `lo > hi`, return null. `val = preorder[pre++]`; `m = pos[val]`; `node.left = Build(lo, m − 1)`; `node.right = Build(m + 1, hi)`.
3. Return `Build(0, n − 1)`.

```csharp
public class Solution {
    private int pre;
    private int[] preorder;
    private Dictionary<int, int> pos;
    public TreeNode BuildTree(int[] preorder, int[] inorder) {
        this.preorder = preorder; pre = 0;
        pos = new Dictionary<int, int>();
        for (int i = 0; i < inorder.Length; i++) pos[inorder[i]] = i;
        return Build(0, inorder.Length - 1);
    }
    private TreeNode Build(int lo, int hi) {
        if (lo > hi) return null;
        var node = new TreeNode(preorder[pre++]);
        int m = pos[node.val];
        node.left = Build(lo, m - 1);
        node.right = Build(m + 1, hi);
        return node;
    }
}
```

```java
class Solution {
    private int pre;
    private int[] preorder;
    private Map<Integer, Integer> pos;
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        this.preorder = preorder; pre = 0;
        pos = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
        return build(0, inorder.length - 1);
    }
    private TreeNode build(int lo, int hi) {
        if (lo > hi) return null;
        TreeNode node = new TreeNode(preorder[pre++]);
        int m = pos.get(node.val);
        node.left = build(lo, m - 1);
        node.right = build(m + 1, hi);
        return node;
    }
}
```

```python
class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        pos = {v: i for i, v in enumerate(inorder)}
        pre = 0
        def build(lo, hi):
            nonlocal pre
            if lo > hi:
                return None
            node = TreeNode(preorder[pre])
            pre += 1
            m = pos[node.val]
            node.left = build(lo, m - 1)
            node.right = build(m + 1, hi)
            return node
        return build(0, len(inorder) - 1)
```

```cpp
class Solution {
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        pre = 0;
        this->preorder = &preorder;
        pos.clear();
        for (int i = 0; i < (int)inorder.size(); i++) pos[inorder[i]] = i;
        return build(0, (int)inorder.size() - 1);
    }
private:
    int pre = 0;
    vector<int>* preorder = nullptr;
    unordered_map<int, int> pos;                   // value -> index in inorder
    TreeNode* build(int lo, int hi) {
        if (lo > hi) return nullptr;
        TreeNode* node = new TreeNode((*preorder)[pre++]);
        int m = pos[node->val];
        node->left = build(lo, m - 1);
        node->right = build(m + 1, hi);
        return node;
    }
};
```

### Dry run — preorder `[3,9,20,15,7]`, inorder `[9,3,15,20,7]`
| call (inorder range) | root (preorder) | split at | left range | right range |
|----------------------|-----------------|----------|------------|-------------|
| [0, 4] | 3 | 1 | [0, 0] | [2, 4] |
| [0, 0] | 9 | 0 | empty | empty |
| [2, 4] | 20 | 3 | [2, 2] | [4, 4] |
| [2, 2] | 15 | 2 | — | — |
| [4, 4] | 7 | 4 | — | — |

### Complexity
- **Time:** O(n)
- **Space:** O(n) for the map, plus O(h) recursion.

## Explain
Give Approach 2 and explain why one preorder pointer suffices: preorder lists a whole left subtree before the right one, and you build left first, so the pointer is always at the next subtree's root. The same idea works for postorder + inorder (take roots from the end, build right first).
