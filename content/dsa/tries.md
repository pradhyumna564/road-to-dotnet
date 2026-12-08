## Trie node structure
```csharp
class TrieNode { public TrieNode?[] Next = new TrieNode?[26]; public bool IsWord; }
```

```java
class TrieNode { TrieNode[] next = new TrieNode[26]; boolean isWord; }
```

```python
class TrieNode:
    def __init__(self):
        self.next = {}          # char -> TrieNode (a dict keeps it short)
        self.is_word = False
```

> **In real projects:** Search boxes with autocomplete store popular queries in a trie.

## Insert and search
```csharp
class Trie
{
    private readonly TrieNode _root = new();
    public void Insert(string w)
    {
        var n = _root;
        foreach (var c in w) n = n.Next[c - 'a'] ??= new TrieNode();
        n.IsWord = true;
    }
    public bool Search(string w) => Find(w)?.IsWord == true;
    public bool StartsWith(string p) => Find(p) != null;
    private TrieNode? Find(string s)
    {
        var n = _root;
        foreach (var c in s) { n = n.Next[c - 'a']; if (n == null) return null; }
        return n;
    }
}
```

```java
class Trie {
    private final TrieNode root = new TrieNode();
    public void insert(String w) {
        TrieNode n = root;
        for (char c : w.toCharArray()) {
            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new TrieNode();
            n = n.next[c - 'a'];
        }
        n.isWord = true;
    }
    public boolean search(String w) { TrieNode n = find(w); return n != null && n.isWord; }
    public boolean startsWith(String p) { return find(p) != null; }
    private TrieNode find(String s) {
        TrieNode n = root;
        for (char c : s.toCharArray()) { n = n.next[c - 'a']; if (n == null) return null; }
        return n;
    }
}
```

```python
class Trie:
    def __init__(self):
        self.root = TrieNode()
    def insert(self, w):
        n = self.root
        for c in w:
            n = n.next.setdefault(c, TrieNode())
        n.is_word = True
    def search(self, w):
        n = self._find(w)
        return n is not None and n.is_word
    def starts_with(self, p):
        return self._find(p) is not None
    def _find(self, s):
        n = self.root
        for c in s:
            n = n.next.get(c)
            if n is None:
                return None
        return n
```

> **In real projects:** Spell-checkers and word games check whether a word exists quickly.

## Prefix queries
Autocomplete: walk to the prefix node, then DFS to list all words below it.

> **In real projects:** Routing tables and URL routers match the longest prefix of an IP or path.

## Trie + DFS
*Word Search II*: put all words in a trie, then DFS the grid once, following trie edges — much faster than searching each word separately.

> **In real projects:** Listing every product name that starts with what the user typed so far.
