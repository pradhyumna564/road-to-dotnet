# 297. Serialize and Deserialize Binary Tree
note: Write a preorder traversal with a marker for every null child; read it back with the same recursion, consuming tokens from a shared position.
tags: String, Tree, Depth-First Search, Breadth-First Search, Design, Binary Tree

## Problem
Design a `Codec` with two methods: `serialize(root)` turns a binary tree into a string, and `deserialize(data)` turns that string back into an identical tree. You choose the format; the only requirement is that `deserialize(serialize(tree))` reproduces the tree exactly.

## Examples
**Example 1**
```text
Input:  root = [1,2,3,null,null,4,5]
Output: [1,2,3,null,null,4,5]   (after a round trip)
```

**Example 2**
```text
Input:  root = []
Output: []
```

**Example 3**
```text
Input:  root = [1,null,2,null,3]
Output: [1,null,2,null,3]
```

## Constraints
- 0 ≤ number of nodes ≤ 10^4
- −1000 ≤ Node.val ≤ 1000
- Don't use class members or globals to carry state between `serialize` and `deserialize`; the string must contain everything.

## Hint 1
A traversal of only the values loses the shape. What extra information lets you rebuild it?

## Hint 2
Record **where the nulls are**. A preorder walk that writes `#` for every missing child is enough to rebuild the tree uniquely.

## Hint 3
To deserialize, split the string into tokens and run the same preorder recursion: read a token; if it's `#`, return null; otherwise create the node, then build its left subtree, then its right subtree.

## Starter
```csharp
public class Codec {

    public string serialize(TreeNode root) {
        
    }

    public TreeNode deserialize(string data) {
        
    }
}
```

```java
class Codec {

    public String serialize(TreeNode root) {
        
    }

    public TreeNode deserialize(String data) {
        
    }
}
```

```python
class Codec:
    def serialize(self, root: Optional[TreeNode]) -> str:
        pass

    def deserialize(self, data: str) -> Optional[TreeNode]:
        pass
```

```cpp
class Codec {
public:
    string serialize(TreeNode* root) {

    }
    TreeNode* deserialize(string data) {

    }
};
```

## Tests
- `(lambda c: tree_to_list(c.deserialize(c.serialize(build_tree([1, 2, 3, None, None, 4, 5])))))(Codec())` => `[1, 2, 3, None, None, 4, 5]`
- `(lambda c: tree_to_list(c.deserialize(c.serialize(build_tree([])))))(Codec())` => `[]`
- `(lambda c: tree_to_list(c.deserialize(c.serialize(build_tree([1, None, 2, None, 3])))))(Codec())` => `[1, None, 2, None, 3]`
- `(lambda c: tree_to_list(c.deserialize(c.serialize(build_tree([-1, 0, 1000, -1000])))))(Codec())` => `[-1, 0, 1000, -1000]`

## Understanding
The tests only check the round trip, so any format works as long as it's unambiguous. Use a separator (`,`) so multi-digit and negative numbers can be split back apart. Two common formats are level order (like LeetCode's own) and preorder with null markers.

## Approach 1: Level order (BFS) with nulls
### Algorithm
- **serialize:** BFS from the root; write each node's value, or `#` for null, and enqueue both children of non-null nodes.
- **deserialize:** the first token is the root. Keep a queue of nodes waiting for children; for each, read two tokens for its left and right child.

```csharp
public class Codec {
    public string serialize(TreeNode root) {
        var parts = new List<string>();
        var q = new Queue<TreeNode>();
        q.Enqueue(root);
        while (q.Count > 0) {
            var n = q.Dequeue();
            if (n == null) { parts.Add("#"); continue; }
            parts.Add(n.val.ToString());
            q.Enqueue(n.left); q.Enqueue(n.right);
        }
        return string.Join(",", parts);
    }

    public TreeNode deserialize(string data) {
        var t = data.Split(',');
        if (t[0] == "#") return null;
        var root = new TreeNode(int.Parse(t[0]));
        var q = new Queue<TreeNode>();
        q.Enqueue(root);
        int i = 1;
        while (q.Count > 0) {
            var n = q.Dequeue();
            if (t[i] != "#") { n.left = new TreeNode(int.Parse(t[i])); q.Enqueue(n.left); }
            i++;
            if (t[i] != "#") { n.right = new TreeNode(int.Parse(t[i])); q.Enqueue(n.right); }
            i++;
        }
        return root;
    }
}
```

```java
class Codec {
    public String serialize(TreeNode root) {
        List<String> parts = new ArrayList<>();
        Deque<TreeNode> q = new LinkedList<>();     // LinkedList allows nulls
        q.add(root);
        while (!q.isEmpty()) {
            TreeNode n = q.poll();
            if (n == null) { parts.add("#"); continue; }
            parts.add(String.valueOf(n.val));
            q.add(n.left); q.add(n.right);
        }
        return String.join(",", parts);
    }

    public TreeNode deserialize(String data) {
        String[] t = data.split(",");
        if (t[0].equals("#")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(t[0]));
        Deque<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty()) {
            TreeNode n = q.poll();
            if (!t[i].equals("#")) { n.left = new TreeNode(Integer.parseInt(t[i])); q.add(n.left); }
            i++;
            if (!t[i].equals("#")) { n.right = new TreeNode(Integer.parseInt(t[i])); q.add(n.right); }
            i++;
        }
        return root;
    }
}
```

```python
class Codec:
    def serialize(self, root: Optional[TreeNode]) -> str:
        parts, q = [], deque([root])
        while q:
            n = q.popleft()
            if not n:
                parts.append("#")
                continue
            parts.append(str(n.val))
            q.append(n.left)
            q.append(n.right)
        return ",".join(parts)

    def deserialize(self, data: str) -> Optional[TreeNode]:
        t = data.split(",")
        if t[0] == "#":
            return None
        root = TreeNode(int(t[0]))
        q, i = deque([root]), 1
        while q:
            n = q.popleft()
            if t[i] != "#":
                n.left = TreeNode(int(t[i]))
                q.append(n.left)
            i += 1
            if t[i] != "#":
                n.right = TreeNode(int(t[i]))
                q.append(n.right)
            i += 1
        return root
```

```cpp
class Codec {
public:
    string serialize(TreeNode* root) {
        string out;
        queue<TreeNode*> q;                        // level order, nulls included
        q.push(root);
        while (!q.empty()) {
            TreeNode* n = q.front(); q.pop();
            if (!out.empty()) out += ',';
            if (!n) { out += '#'; continue; }
            out += to_string(n->val);
            q.push(n->left); q.push(n->right);
        }
        return out;
    }
    TreeNode* deserialize(string data) {
        vector<string> t;
        stringstream ss(data);
        for (string part; getline(ss, part, ','); ) t.push_back(part);
        if (t[0] == "#") return nullptr;
        TreeNode* root = new TreeNode(stoi(t[0]));
        queue<TreeNode*> q;
        q.push(root);
        size_t i = 1;
        while (!q.empty()) {
            TreeNode* n = q.front(); q.pop();
            if (t[i] != "#") { n->left = new TreeNode(stoi(t[i])); q.push(n->left); }
            i++;
            if (t[i] != "#") { n->right = new TreeNode(stoi(t[i])); q.push(n->right); }
            i++;
        }
        return root;
    }
};
```

### Complexity
- **Time:** O(n) for both
- **Space:** O(n)

## Approach 2: Preorder DFS with null markers
### Algorithm
- **serialize:** `Write(n)`: null → `#`; otherwise write `val`, then `Write(left)`, `Write(right)`.
- **deserialize:** split into tokens with a shared index; `Read()`: token `#` → null; otherwise create the node, `node.left = Read()`, `node.right = Read()`.

```csharp
public class Codec {
    public string serialize(TreeNode root) {
        var sb = new StringBuilder();
        void Write(TreeNode n) {
            if (n == null) { sb.Append("#,"); return; }
            sb.Append(n.val).Append(',');
            Write(n.left);
            Write(n.right);
        }
        Write(root);
        return sb.ToString();
    }

    public TreeNode deserialize(string data) {
        var t = data.Split(',');
        int i = 0;
        TreeNode Read() {
            string s = t[i++];
            if (s == "#") return null;
            var n = new TreeNode(int.Parse(s));
            n.left = Read();
            n.right = Read();
            return n;
        }
        return Read();
    }
}
```

```java
class Codec {
    public String serialize(TreeNode root) {
        StringBuilder sb = new StringBuilder();
        write(root, sb);
        return sb.toString();
    }
    private void write(TreeNode n, StringBuilder sb) {
        if (n == null) { sb.append("#,"); return; }
        sb.append(n.val).append(',');
        write(n.left, sb);
        write(n.right, sb);
    }

    public TreeNode deserialize(String data) {
        String[] t = data.split(",");
        int[] i = {0};
        return read(t, i);
    }
    private TreeNode read(String[] t, int[] i) {
        String s = t[i[0]++];
        if (s.equals("#")) return null;
        TreeNode n = new TreeNode(Integer.parseInt(s));
        n.left = read(t, i);
        n.right = read(t, i);
        return n;
    }
}
```

```python
class Codec:
    def serialize(self, root: Optional[TreeNode]) -> str:
        out = []
        def write(n):
            if not n:
                out.append("#")
                return
            out.append(str(n.val))
            write(n.left)
            write(n.right)
        write(root)
        return ",".join(out)

    def deserialize(self, data: str) -> Optional[TreeNode]:
        tokens = iter(data.split(","))
        def read():
            s = next(tokens)
            if s == "#":
                return None
            n = TreeNode(int(s))
            n.left = read()
            n.right = read()
            return n
        return read()
```

```cpp
class Codec {
public:
    string serialize(TreeNode* root) {
        string out;
        write(root, out);
        return out;
    }
    TreeNode* deserialize(string data) {
        stringstream ss(data);
        return read(ss);
    }
private:
    void write(TreeNode* n, string& out) {         // preorder with '#' for null
        if (!n) { out += "#,"; return; }
        out += to_string(n->val) + ",";
        write(n->left, out);
        write(n->right, out);
    }
    TreeNode* read(stringstream& ss) {
        string s;
        getline(ss, s, ',');
        if (s == "#") return nullptr;
        TreeNode* n = new TreeNode(stoi(s));
        n->left = read(ss);
        n->right = read(ss);
        return n;
    }
};
```

### Dry run — `[1,2,3,null,null,4,5]`
serialize → `1,2,#,#,3,4,#,#,5,#,#`

| token | action |
|-------|--------|
| 1 | root 1; read its left |
| 2 | node 2; its left `#`, right `#` |
| 3 | 1's right = 3; read its left |
| 4 | node 4 with `#`, `#` |
| 5 | 3's right = 5 with `#`, `#` |

### Complexity
- **Time:** O(n) for both
- **Space:** O(n) for the string, plus O(h) recursion.

## Explain
Give Approach 2 and explain why the null markers make preorder unambiguous: every subtree's encoding ends exactly where its last `#` is, so the reader always knows where the left subtree stops. Mention the trade-offs: level order is easier to read by eye, preorder is shorter to write. In production you'd use JSON or a binary format, but the problem of encoding structure is the same.
