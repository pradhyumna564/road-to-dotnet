## Trie node structure
```csharp
class TrieNode { public TrieNode?[] Next = new TrieNode?[26]; public bool IsWord; }
```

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

## Prefix queries
Autocomplete: walk to the prefix node, then DFS to list all words below it.

## Trie + DFS
*Word Search II*: put all words in a trie, then DFS the grid once, following trie edges — much faster than searching each word separately.
