# 212. Word Search II
note: Put all words in a trie, then DFS the grid once, following trie edges; prune finished branches.

## Problem
Given a letter grid and a list of words, return every word that can be traced in the grid by moving between adjacent cells (up/down/left/right) without reusing a cell in the same word.

## Hint 1
Running Word Search once per word repeats a lot of work when words share prefixes.

## Hint 2
Build a trie of all the words. Then DFS from each cell, moving in the trie at the same time — stop as soon as the trie has no child for the current letter.

## Hint 3
Store the full word at its end node; when you reach it, add it to the result and clear it so it isn't reported twice. Mark cells as visited during the DFS and restore them after.

## Starter
```csharp
public class Solution {
    public IList<string> FindWords(char[][] board, string[] words) {
        
    }
}
```

```java
class Solution {
    public List<String> findWords(char[][] board, String[] words) {
        
    }
}
```

```python
class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        pass
```

## Solution
```csharp
public class Solution {
    private class Node { public Node[] Next = new Node[26]; public string Word; }

    public IList<string> FindWords(char[][] board, string[] words) {
        var root = new Node();
        foreach (var w in words) {
            var n = root;
            foreach (var c in w) n = n.Next[c - 'a'] ??= new Node();
            n.Word = w;
        }
        var res = new List<string>();
        int rows = board.Length, cols = board[0].Length;
        void Dfs(int r, int c, Node parent) {
            if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] == '#') return;
            var node = parent.Next[board[r][c] - 'a'];
            if (node == null) return;
            if (node.Word != null) { res.Add(node.Word); node.Word = null; }
            char saved = board[r][c];
            board[r][c] = '#';
            Dfs(r + 1, c, node); Dfs(r - 1, c, node); Dfs(r, c + 1, node); Dfs(r, c - 1, node);
            board[r][c] = saved;
        }
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) Dfs(r, c, root);
        return res;
    }
}
```

```java
class Solution {
    private static class Node { Node[] next = new Node[26]; String word; }
    private final List<String> res = new ArrayList<>();

    public List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node n = root;
            for (char c : w.toCharArray()) {
                if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
                n = n.next[c - 'a'];
            }
            n.word = w;
        }
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++) dfs(board, r, c, root);
        return res;
    }

    private void dfs(char[][] b, int r, int c, Node parent) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] == '#') return;
        Node node = parent.next[b[r][c] - 'a'];
        if (node == null) return;
        if (node.word != null) { res.add(node.word); node.word = null; }
        char saved = b[r][c];
        b[r][c] = '#';
        dfs(b, r + 1, c, node); dfs(b, r - 1, c, node); dfs(b, r, c + 1, node); dfs(b, r, c - 1, node);
        b[r][c] = saved;
    }
}
```

```python
class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        root = {}
        for w in words:
            n = root
            for c in w:
                n = n.setdefault(c, {})
            n["$"] = w
        rows, cols, res = len(board), len(board[0]), []
        def dfs(r, c, parent):
            if r < 0 or c < 0 or r >= rows or c >= cols or board[r][c] not in parent:
                return
            ch = board[r][c]
            node = parent[ch]
            if "$" in node:
                res.append(node.pop("$"))  # report once
            board[r][c] = "#"
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                dfs(r + dr, c + dc, node)
            board[r][c] = ch
            if not node:
                parent.pop(ch)  # prune a finished branch
        for r in range(rows):
            for c in range(cols):
                dfs(r, c, root)
        return res
```

## Explain
**Time** O(R · C · 4 · 3^(L−1)) worst case for max word length L, but the trie prunes heavily in practice. **Space** O(total word letters).
