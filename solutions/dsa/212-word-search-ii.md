# 212. Word Search II
note: Put all words in a trie and run one DFS from every cell, moving only while the path is a prefix in the trie; record a word at its end node and clear it so it's found once.
tags: Array, String, Backtracking, Trie, Matrix

## Problem
Given an `m × n` board of letters and a list of distinct words, return every word that can be spelled by a path of horizontally or vertically adjacent cells, using each cell at most once **per word**. Any order is fine.

## Examples
**Example 1**
```text
Input:  board = [["o","a","a","n"],
                 ["e","t","a","e"],
                 ["i","h","k","r"],
                 ["i","f","l","v"]],
        words = ["oath","pea","eat","rain"]
Output: ["eat","oath"]
```

**Example 2**
```text
Input:  board = [["a","b"],["c","d"]], words = ["abcb"]
Output: []
```

## Constraints
- 1 ≤ m, n ≤ 12
- 1 ≤ words.length ≤ 3 × 10^4, 1 ≤ words[i].length ≤ 10
- Lowercase English letters; words are unique.

## Hint 1
Running *Word Search* once per word repeats the same exploration for words that share prefixes, and there can be 30,000 words.

## Hint 2
Search for all words at once: put them in a trie, and while walking the board, walk the trie in step. Stop as soon as the board path isn't a prefix of any word.

## Hint 3
Store the full word at its end node. When you reach it, add it to the result and set it to null so it isn't added twice. Mark cells on the current path (e.g. with `'#'`) and restore them on the way back.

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

```cpp
class Solution {
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {

    }
};
```

## Tests
- `sorted(Solution().findWords([["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], ["oath", "pea", "eat", "rain"]))` => `["eat", "oath"]`
- `Solution().findWords([["a","b"],["c","d"]], ["abcb"])` => `[]`
- `sorted(Solution().findWords([["a","b"],["c","d"]], ["ab", "cd", "ad", "acdb"]))` => `["ab", "acdb", "cd"]`
- `Solution().findWords([["a","a"]], ["aaa"])` => `[]`
- `sorted(Solution().findWords([["a"]], ["a", "b"]))` => `["a"]`

## Understanding
It's *Word Search* for many words. The trie turns "one DFS per word" into "one DFS per starting cell", and it prunes: from any cell, the search continues only along letters that extend some remaining word. A word can be reachable by several paths, so it must be recorded once.

## Approach 1: Word Search for each word
### Intuition
Reuse the single-word DFS (mark, recurse to 4 neighbours, unmark) for every word.

```csharp
public class Solution {
    public IList<string> FindWords(char[][] board, string[] words) {
        int m = board.Length, n = board[0].Length;
        bool Dfs(string w, int r, int c, int i) {
            if (i == w.Length) return true;
            if (r < 0 || c < 0 || r >= m || c >= n || board[r][c] != w[i]) return false;
            char saved = board[r][c];
            board[r][c] = '#';
            bool ok = Dfs(w, r + 1, c, i + 1) || Dfs(w, r - 1, c, i + 1) || Dfs(w, r, c + 1, i + 1) || Dfs(w, r, c - 1, i + 1);
            board[r][c] = saved;
            return ok;
        }
        var res = new List<string>();
        foreach (var w in words) {
            bool found = false;
            for (int r = 0; r < m && !found; r++)
                for (int c = 0; c < n && !found; c++)
                    found = Dfs(w, r, c, 0);
            if (found) res.Add(w);
        }
        return res;
    }
}
```

```java
class Solution {
    public List<String> findWords(char[][] board, String[] words) {
        List<String> res = new ArrayList<>();
        for (String w : words) {
            boolean found = false;
            for (int r = 0; r < board.length && !found; r++)
                for (int c = 0; c < board[0].length && !found; c++)
                    found = dfs(board, w, r, c, 0);
            if (found) res.add(w);
        }
        return res;
    }
    private boolean dfs(char[][] b, String w, int r, int c, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(i)) return false;
        char saved = b[r][c];
        b[r][c] = '#';
        boolean ok = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)
                  || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = saved;
        return ok;
    }
}
```

```python
class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        m, n = len(board), len(board[0])

        def dfs(w, r, c, i):
            if i == len(w):
                return True
            if not (0 <= r < m and 0 <= c < n) or board[r][c] != w[i]:
                return False
            saved, board[r][c] = board[r][c], "#"
            ok = dfs(w, r + 1, c, i + 1) or dfs(w, r - 1, c, i + 1) or dfs(w, r, c + 1, i + 1) or dfs(w, r, c - 1, i + 1)
            board[r][c] = saved
            return ok

        return [w for w in words if any(dfs(w, r, c, 0) for r in range(m) for c in range(n))]
```

```cpp
class Solution {
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        vector<string> res;
        for (auto& w : words) {                    // one full board search per word
            bool found = false;
            for (int r = 0; r < (int)board.size() && !found; r++)
                for (int c = 0; c < (int)board[0].size() && !found; c++)
                    found = dfs(board, w, r, c, 0);
            if (found) res.push_back(w);
        }
        return res;
    }
private:
    bool dfs(vector<vector<char>>& b, const string& w, int r, int c, size_t i) {
        if (i == w.size()) return true;
        if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || b[r][c] != w[i]) return false;
        char saved = b[r][c];
        b[r][c] = '#';
        bool ok = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)
               || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = saved;
        return ok;
    }
};
```

### Complexity
- **Time:** O(W · m · n · 3^L) for W words of length L.
- **Space:** O(L) recursion

## Approach 2: Trie-guided DFS
### Algorithm
1. Insert every word into a trie; store the word at its end node.
2. From each cell, `dfs(r, c, node)`: let `ch = board[r][c]`; if `ch` is `'#'` or `node` has no child `ch`, return. Move to that child; if it holds a word, add it and clear it.
3. Mark the cell `'#'`, recurse into the 4 neighbours, restore the cell.
4. Optional pruning: after the recursion, if the child has no children and no word left, remove it from its parent.

```csharp
public class Solution {
    private class Node { public Node[] Next = new Node[26]; public string Word; }
    public IList<string> FindWords(char[][] board, string[] words) {
        var root = new Node();
        foreach (var w in words) {
            var cur = root;
            foreach (char ch in w) cur = cur.Next[ch - 'a'] ??= new Node();
            cur.Word = w;
        }
        int m = board.Length, n = board[0].Length;
        var res = new List<string>();
        void Dfs(int r, int c, Node parent) {
            if (r < 0 || c < 0 || r >= m || c >= n) return;
            char ch = board[r][c];
            if (ch == '#') return;
            var node = parent.Next[ch - 'a'];
            if (node == null) return;
            if (node.Word != null) { res.Add(node.Word); node.Word = null; }
            board[r][c] = '#';
            Dfs(r + 1, c, node); Dfs(r - 1, c, node); Dfs(r, c + 1, node); Dfs(r, c - 1, node);
            board[r][c] = ch;
            if (node.Word == null && node.Next.All(x => x == null)) parent.Next[ch - 'a'] = null;   // prune
        }
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                Dfs(r, c, root);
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
            Node cur = root;
            for (char ch : w.toCharArray()) {
                if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
                cur = cur.next[ch - 'a'];
            }
            cur.word = w;
        }
        res.clear();
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                dfs(board, r, c, root);
        return res;
    }
    private void dfs(char[][] b, int r, int c, Node parent) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;
        char ch = b[r][c];
        if (ch == '#') return;
        Node node = parent.next[ch - 'a'];
        if (node == null) return;
        if (node.word != null) { res.add(node.word); node.word = null; }
        b[r][c] = '#';
        dfs(b, r + 1, c, node); dfs(b, r - 1, c, node); dfs(b, r, c + 1, node); dfs(b, r, c - 1, node);
        b[r][c] = ch;
        boolean empty = node.word == null;
        for (Node k : node.next) if (k != null) { empty = false; break; }
        if (empty) parent.next[ch - 'a'] = null;                  // prune
    }
}
```

```python
class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        root = {}
        for w in words:
            cur = root
            for ch in w:
                cur = cur.setdefault(ch, {})
            cur["$"] = w
        m, n = len(board), len(board[0])
        res = []

        def dfs(r, c, parent):
            if not (0 <= r < m and 0 <= c < n):
                return
            ch = board[r][c]
            if ch not in parent:                  # also covers "#" (on the current path)
                return
            node = parent[ch]
            if "$" in node:
                res.append(node.pop("$"))         # record once
            board[r][c] = "#"
            dfs(r + 1, c, node); dfs(r - 1, c, node); dfs(r, c + 1, node); dfs(r, c - 1, node)
            board[r][c] = ch
            if not node:
                del parent[ch]                    # prune an exhausted branch

        for r in range(m):
            for c in range(n):
                dfs(r, c, root)
        return res
```

```cpp
class Solution {
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        Node* root = new Node();
        for (auto& w : words) {
            Node* cur = root;
            for (char ch : w) {
                if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
                cur = cur->next[ch - 'a'];
            }
            cur->word = w;
        }
        res.clear();
        for (int r = 0; r < (int)board.size(); r++)
            for (int c = 0; c < (int)board[0].size(); c++)
                dfs(board, r, c, root);
        return res;
    }
private:
    struct Node { Node* next[26] = {}; string word; };   // word is "" unless one ends here
    vector<string> res;
    void dfs(vector<vector<char>>& b, int r, int c, Node* parent) {
        if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size()) return;
        char ch = b[r][c];
        if (ch == '#') return;
        Node* node = parent->next[ch - 'a'];
        if (!node) return;
        if (!node->word.empty()) { res.push_back(node->word); node->word.clear(); }   // report once
        b[r][c] = '#';
        dfs(b, r + 1, c, node); dfs(b, r - 1, c, node); dfs(b, r, c + 1, node); dfs(b, r, c - 1, node);
        b[r][c] = ch;
        bool empty = node->word.empty();
        for (Node* k : node->next) if (k) { empty = false; break; }
        if (empty) parent->next[ch - 'a'] = nullptr;      // prune a finished branch
    }
};
```

### Dry run — board `[["a","b"],["c","d"]]`, words ab, cd, ad, acdb
| start | path | trie step | result |
|-------|------|-----------|--------|
| (0,0) a | a → b | "ab" ends → **ab** | [ab] |
| (0,0) a | a → c → d → b | "acdb" ends → **acdb** | [ab, acdb] |
| (0,0) a | a → (d not adjacent) | "ad" never reached | — |
| (1,0) c | c → d | "cd" ends → **cd** | [ab, acdb, cd] |

### Complexity
- **Time:** O(m · n · 4 · 3^(L−1)) worst case, independent of the number of words; the trie pruning usually cuts it far lower.
- **Space:** O(total word length) for the trie + O(L) recursion

## Explain
Give Approach 2 and explain the three tricks: the trie lets one DFS search for all words simultaneously and stops at non-prefixes; clearing a found word prevents duplicates; removing exhausted leaves makes later searches skip finished branches. Compare with Approach 1's cost of one full search per word.
