## What is a binary tree?
A **binary tree** is made of nodes; each node has a value and up to two children, `left` and `right`. The top node is the **root**, and nodes with no children are **leaves**. The **depth** of a node is its distance from the root, and the **height** of a tree is the number of nodes on the longest root-to-leaf path.

Almost every tree problem uses one idea: **a tree is a root plus two smaller trees**. So you solve it for the left subtree, solve it for the right subtree, and combine the answers. That's recursion (see the Recursion lesson) applied to a branching structure.

```text
        8            root = 8
      /   \          leaves = 1, 6, 14
     3     10        height = 3
    / \      \
   1   6      14
```

```csharp
public class TreeNode {
    public int val;
    public TreeNode left, right;
    public TreeNode(int val = 0, TreeNode left = null, TreeNode right = null)
    { this.val = val; this.left = left; this.right = right; }
}
```

```java
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}
```

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
```

```cpp
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(x), left(l), right(r) {}
};
```

LeetCode writes trees as a level-order list with `null` for missing children: `[8,3,10,1,6,null,14]` is the tree above. The problem pages' tests use `build_tree([...])` to create one and `tree_to_list(root)` to read one back.

> Remember: the base case is almost always `root == null`. Decide what an empty tree should return (0, true, an empty list) and the rest follows.

> **In real projects:** The DOM in a browser, the file system, JSON/XML documents, a compiler's syntax tree, nested categories and comment threads, and org charts are all trees. Database indexes are B-trees, and `SortedDictionary` is a balanced binary search tree.

## When is it a tree problem, and which tool?
| Signal | Tool |
|---|---|
| "Height / depth / balanced / diameter" | Bottom-up DFS (return a value from each subtree) |
| "Path from root", "good nodes", "max so far" | Top-down DFS (pass a value down) |
| "Level by level", "right side view", "minimum depth" | BFS with a queue |
| Binary search tree: "k-th smallest", "validate", "range" | Inorder traversal or min/max bounds |
| "Path anywhere in the tree" | DFS that returns one thing and updates a global best |
| "Build / serialize a tree" | Traversal order + recursion |

## The traversals
There are three **depth-first** orders, depending on when you handle the node relative to its children, plus one **breadth-first** order:

| Order | Sequence | Typical use |
|---|---|---|
| Preorder | node, left, right | Copy or serialize a tree; pass info down |
| Inorder | left, node, right | Sorted order in a BST |
| Postorder | left, right, node | Compute from children first (height, delete a folder tree) |
| Level order | row by row | Shortest distance, per-level questions |

```csharp
void Inorder(TreeNode n, List<int> res)
{
    if (n == null) return;
    Inorder(n.left, res);
    res.Add(n.val);                // move this line up for preorder, down for postorder
    Inorder(n.right, res);
}
```

```java
void inorder(TreeNode n, List<Integer> res) {
    if (n == null) return;
    inorder(n.left, res);
    res.add(n.val);                // move this line up for preorder, down for postorder
    inorder(n.right, res);
}
```

```python
def inorder(n, res):
    if not n:
        return
    inorder(n.left, res)
    res.append(n.val)              # move this line up for preorder, down for postorder
    inorder(n.right, res)
```

```cpp
void inorder(TreeNode* n, vector<int>& res) {
    if (!n) return;
    inorder(n->left, res);
    res.push_back(n->val);         // move this line up for preorder, down for postorder
    inorder(n->right, res);
}
```

> Remember: pre/in/post only differ in **where** you handle the node. The recursion skeleton is identical.

> **In real projects:** Deleting a directory is postorder (children before the folder). Printing a table of contents is preorder. An expression tree evaluated bottom-up is postorder.

## Pattern 1 — Bottom-up DFS (return values up)
Ask "what does each subtree need to tell its parent?" Then each call returns that, and the parent combines its children's answers. Height is the simplest case: `height(node) = 1 + max(height(left), height(right))`.

```csharp
int Height(TreeNode n) => n == null ? 0 : 1 + Math.Max(Height(n.left), Height(n.right));
```

```java
int height(TreeNode n) { return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right)); }
```

```python
def height(n):
    return 0 if not n else 1 + max(height(n.left), height(n.right))
```

```cpp
int height(TreeNode* n) { return n ? 1 + max(height(n->left), height(n->right)) : 0; }
```

Many problems need **two** things: a value to return to the parent and an overall answer. The **diameter** (the longest path between any two nodes) passes *through* some node, as left height + right height. But the parent only needs the height. So you return the height, and update a separate `best` variable on the side:

```csharp
int best = 0;
int Depth(TreeNode n)
{
    if (n == null) return 0;
    int l = Depth(n.left), r = Depth(n.right);
    best = Math.Max(best, l + r);          // path through n (in edges)
    return 1 + Math.Max(l, r);             // what the parent needs
}
```

```java
int best = 0;
int depth(TreeNode n) {
    if (n == null) return 0;
    int l = depth(n.left), r = depth(n.right);
    best = Math.max(best, l + r);          // path through n (in edges)
    return 1 + Math.max(l, r);             // what the parent needs
}
```

```python
best = 0
def depth(n):
    global best
    if not n:
        return 0
    l, r = depth(n.left), depth(n.right)
    best = max(best, l + r)                # path through n (in edges)
    return 1 + max(l, r)                   # what the parent needs
```

```cpp
int best = 0;
int depth(TreeNode* n) {
    if (!n) return 0;
    int l = depth(n->left), r = depth(n->right);
    best = max(best, l + r);               // path through n (in edges)
    return 1 + max(l, r);                  // what the parent needs
}
```

> Remember: "return one thing, record another" is the key move for diameter, balanced tree and maximum path sum.

> **In real projects:** Totalling the size of every folder (each folder returns its size to its parent), or computing the cost of a bill of materials made of sub-assemblies.

Practise with: *Maximum Depth*, *Diameter of Binary Tree*, *Balanced Binary Tree*, *Binary Tree Maximum Path Sum*.

## Pattern 2 — Top-down DFS (pass values down)
When a node's answer depends on its **ancestors**, pass that context as a parameter: the maximum value so far on the path, the allowed range in a BST, or the current depth.

```csharp
int CountGood(TreeNode n, int maxSoFar)
{
    if (n == null) return 0;
    int good = n.val >= maxSoFar ? 1 : 0;
    int m = Math.Max(maxSoFar, n.val);
    return good + CountGood(n.left, m) + CountGood(n.right, m);
}
```

```java
int countGood(TreeNode n, int maxSoFar) {
    if (n == null) return 0;
    int good = n.val >= maxSoFar ? 1 : 0;
    int m = Math.max(maxSoFar, n.val);
    return good + countGood(n.left, m) + countGood(n.right, m);
}
```

```python
def count_good(n, max_so_far):
    if not n:
        return 0
    good = 1 if n.val >= max_so_far else 0
    m = max(max_so_far, n.val)
    return good + count_good(n.left, m) + count_good(n.right, m)
```

```cpp
int countGood(TreeNode* n, int maxSoFar) {
    if (!n) return 0;
    int good = n->val >= maxSoFar ? 1 : 0;
    int m = max(maxSoFar, n->val);
    return good + countGood(n->left, m) + countGood(n->right, m);
}
```

> Remember: information from above → a parameter; information from below → a return value. Many problems use both.

> **In real projects:** Permission inheritance in a folder tree (a node is visible if no ancestor denies access) and CSS inheritance work top-down.

Practise with: *Count Good Nodes*, *Validate Binary Search Tree*, *Same Tree*, *Invert Binary Tree*.

## Pattern 3 — BFS by levels
Use a queue. At the start of each round, the queue holds exactly one level; take `count = queue.size` nodes, and add their children for the next round.

```csharp
var res = new List<IList<int>>();
var q = new Queue<TreeNode>();
if (root != null) q.Enqueue(root);
while (q.Count > 0)
{
    var level = new List<int>();
    for (int i = q.Count; i > 0; i--)                // exactly this level
    {
        var n = q.Dequeue();
        level.Add(n.val);
        if (n.left != null) q.Enqueue(n.left);
        if (n.right != null) q.Enqueue(n.right);
    }
    res.Add(level);
}
```

```java
List<List<Integer>> res = new ArrayList<>();
Deque<TreeNode> q = new ArrayDeque<>();
if (root != null) q.add(root);
while (!q.isEmpty()) {
    List<Integer> level = new ArrayList<>();
    for (int i = q.size(); i > 0; i--) {             // exactly this level
        TreeNode n = q.poll();
        level.add(n.val);
        if (n.left != null) q.add(n.left);
        if (n.right != null) q.add(n.right);
    }
    res.add(level);
}
```

```python
res, q = [], deque([root] if root else [])
while q:
    level = []
    for _ in range(len(q)):                          # exactly this level
        n = q.popleft()
        level.append(n.val)
        if n.left: q.append(n.left)
        if n.right: q.append(n.right)
    res.append(level)
```

```cpp
vector<vector<int>> res;
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
    vector<int> level;
    for (int i = q.size(); i > 0; i--) {             // exactly this level
        TreeNode* n = q.front(); q.pop();
        level.push_back(n->val);
        if (n->left) q.push(n->left);
        if (n->right) q.push(n->right);
    }
    res.push_back(level);
}
```

> Remember: capture the level size **before** the inner loop; the queue grows while you process it.

> **In real projects:** Showing an org chart one management level at a time, or finding the nearest matching node (BFS reaches shallow nodes first).

Practise with: *Binary Tree Level Order Traversal*, *Binary Tree Right Side View*.

## Pattern 4 — Binary search trees
In a **BST**, every value in a node's left subtree is smaller than the node and every value in its right subtree is larger. Two consequences:
- an **inorder** traversal visits the values in sorted order (*k-th smallest*);
- you can search by going left or right, like binary search: O(height) per lookup.

To **validate** a BST, checking each node against its children isn't enough; a value deep in the left subtree must be smaller than *all* its ancestors that it sits left of. Pass down an allowed range `(low, high)`:

```csharp
bool Valid(TreeNode n, long low, long high)
{
    if (n == null) return true;
    if (n.val <= low || n.val >= high) return false;
    return Valid(n.left, low, n.val) && Valid(n.right, n.val, high);
}
// Valid(root, long.MinValue, long.MaxValue)
```

```java
boolean valid(TreeNode n, long low, long high) {
    if (n == null) return true;
    if (n.val <= low || n.val >= high) return false;
    return valid(n.left, low, n.val) && valid(n.right, n.val, high);
}
// valid(root, Long.MIN_VALUE, Long.MAX_VALUE)
```

```python
def valid(n, low=float('-inf'), high=float('inf')):
    if not n:
        return True
    if not low < n.val < high:
        return False
    return valid(n.left, low, n.val) and valid(n.right, n.val, high)
```

```cpp
bool valid(TreeNode* n, long long low, long long high) {
    if (!n) return true;
    if (n->val <= low || n->val >= high) return false;
    return valid(n->left, low, n->val) && valid(n->right, n->val, high);
}
// valid(root, LLONG_MIN, LLONG_MAX)
```

> Remember: BST operations are O(height). That's O(log n) only when the tree is **balanced**; a BST built from sorted input degenerates into a list with O(n) height.

> **In real projects:** `SortedDictionary<K,V>` and `SortedSet<T>` (red-black trees), Java's `TreeMap`, and database B-tree indexes keep data ordered so that range queries ("all orders between two dates") are fast.

Practise with: *Validate Binary Search Tree*, *Kth Smallest Element in a BST*, *Lowest Common Ancestor of a BST*.

## Pattern 5 — Building and serializing trees
A single traversal doesn't identify a tree, but **preorder + inorder** does: preorder's first value is the root, and its position in the inorder list splits the remaining values into the left and right subtrees. To **serialize** a tree, write a preorder traversal that includes a marker for every null child; the nulls make it reversible.

> Remember: to rebuild a tree you need to know where each subtree ends. Inorder positions or null markers provide exactly that.

> **In real projects:** Saving a tree to JSON and loading it back, sending a syntax tree between processes, and caching a rendered component tree are all serialization.

Practise with: *Construct Binary Tree from Preorder and Inorder*, *Serialize and Deserialize Binary Tree*.

## Complexity at a glance
| Operation | Time | Space |
|---|---|---|
| Any full DFS / BFS | O(n) | O(h) for DFS, O(width) for BFS |
| BST search / insert (balanced) | O(log n) | O(log n) recursive, O(1) iterative |
| BST search / insert (degenerate) | O(n) | O(n) |
| Inorder k-th smallest | O(h + k) | O(h) |

Here `h` is the height: about log n for a balanced tree, up to n for a skewed one.

## Common mistakes
- **Forgetting the null base case**, or handling a leaf specially when `null` would do.
- **Validating a BST against children only**, instead of against the full range from ancestors.
- **Using `int.MinValue`/`int.MaxValue` as bounds** when node values can equal them; use `long` or nullable bounds.
- **Mixing up edges and nodes** in heights and diameters. Read what the problem counts.
- **Returning the wrong thing** from a "record a global best" DFS (for example, returning the path through the node instead of the best single branch).
- **Recursion depth:** a skewed tree with 10^5 nodes can overflow the stack; use an explicit stack if needed.

## Trees vs neighbouring topics
| | Tree | Graph | Linked list |
|---|---|---|---|
| Cycles | Never | Possible, so track visited | Possible (cycle problems) |
| Children per node | ≤ 2 (binary) | Any | 1 |
| Typical traversal | DFS / BFS without a visited set | DFS / BFS with a visited set | Linear walk |

A linked list is a tree where every node has one child. A tree is a connected graph with no cycles. Graph techniques start here.

## How to practise this lesson
For each problem, first say in one sentence what a node needs from its children (bottom-up) or from its parent (top-down). Then write the null case and the combine step. Do the easy problems until DFS feels automatic, then the BFS and BST ones, and finally the two hard problems, which combine "return one thing, record another" and serialization.

## Interview answers
**What are the DFS traversal orders and when do you use each?**
Preorder (node, left, right) processes a node before its children; use it to copy or serialize a tree or to pass information downward. Inorder (left, node, right) gives sorted order in a BST. Postorder (left, right, node) processes children first; use it whenever a node's answer depends on its subtrees, like heights or deleting a tree.

**DFS vs BFS on a tree — how do you choose?**
DFS (recursion) is the default: short code, O(h) memory, and natural for anything combining subtree results. BFS (a queue) fits questions about levels: per-level values, the right side view, or the shallowest node satisfying something, since BFS reaches it first. BFS memory is the tree's maximum width, which can be about n/2 for a complete tree.

**How do you validate a binary search tree, and what's the common mistake?**
Recursively pass down the open interval `(low, high)` that a node's value must lie in: going left, the upper bound becomes the node's value; going right, the lower bound does. Alternatively, an inorder traversal must be strictly increasing. The common mistake is only comparing a node with its direct children, which misses a deeper node that violates an ancestor's bound.

**Why does a balanced tree matter for performance?**
Search, insert and delete in a BST cost O(height). A balanced tree keeps the height around log n, so a million keys need about 20 steps. An unbalanced one, such as a BST built from sorted input, can have height n, which is no better than a linked list. That's why libraries use self-balancing trees (red-black, AVL) and databases use B-trees.
