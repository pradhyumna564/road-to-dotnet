## Trie node structure
```csharp
class TrieNode { public TrieNode?[] Next = new TrieNode?[26]; public bool IsWord; }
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

> **In real projects:** Spell-checkers and word games check whether a word exists quickly.

## Prefix queries
Autocomplete: walk to the prefix node, then DFS to list all words below it.

> **In real projects:** Routing tables and URL routers match the longest prefix of an IP or path.

## Trie + DFS
*Word Search II*: put all words in a trie, then DFS the grid once, following trie edges — much faster than searching each word separately.

> **In real projects:** Listing every product name that starts with what the user typed so far.
