# 297. Serialize and Deserialize Binary Tree
note: Preorder with explicit null markers fully describes a tree; read it back in the same order.

## Problem
Design a Codec with two methods: turn a binary tree into a string, and turn that string back into the identical tree. Any format works as long as the round trip is exact.

## Hint 1
A traversal alone loses shape information — unless you also write down where the empty children are.

## Hint 2
Preorder with a marker like "#" for null is enough to rebuild the tree uniquely.

## Hint 3
To deserialize, split the string into tokens and consume them in the same preorder: read a token, if it's "#" return null, else make a node and build its left then right child.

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

## Solution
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
        var tokens = new Queue<string>(data.Split(',', StringSplitOptions.RemoveEmptyEntries));
        TreeNode Read() {
            var t = tokens.Dequeue();
            if (t == "#") return null;
            var n = new TreeNode(int.Parse(t));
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

    public TreeNode deserialize(String data) {
        return read(new ArrayDeque<>(Arrays.asList(data.split(","))));
    }

    private void write(TreeNode n, StringBuilder sb) {
        if (n == null) { sb.append("#,"); return; }
        sb.append(n.val).append(',');
        write(n.left, sb);
        write(n.right, sb);
    }

    private TreeNode read(Deque<String> tokens) {
        String t = tokens.poll();
        if (t.equals("#")) return null;
        TreeNode n = new TreeNode(Integer.parseInt(t));
        n.left = read(tokens);
        n.right = read(tokens);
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
            t = next(tokens)
            if t == "#":
                return None
            n = TreeNode(int(t))
            n.left = read()
            n.right = read()
            return n
        return read()
```

## Explain
**Time** O(n) for both directions, **space** O(n). Level-order (BFS) with nulls — LeetCode's own format — also works.
