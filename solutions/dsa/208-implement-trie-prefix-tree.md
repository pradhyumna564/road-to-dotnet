# 208. Implement Trie (Prefix Tree)
note: Each node has up to 26 children and an end-of-word flag; insert/search/startsWith walk one character per level.

## Problem
Implement a prefix tree with insert(word), search(word) — is this exact word stored? — and startsWith(prefix) — does any stored word begin with it?

## Hint 1
Store words character by character in a tree: the path from the root spells a prefix.

## Hint 2
Each node needs links to children (array of 26 or a dictionary) and a flag saying "a word ends here".

## Hint 3
search and startsWith walk the same way; the only difference is that search also requires the end flag on the last node.

## Starter
```csharp
public class Trie {
    public Trie() { }

    public void Insert(string word) {
        
    }
}
```

```java
class Trie {
    public Trie() { }

    public void insert(String word) {
        
    }

    public boolean search(String word) {
        
    }

    public boolean startsWith(String prefix) {
        
    }
}
```

```python
class Trie:
    def __init__(self):
        pass

    def insert(self, word: str) -> None:
        pass

    def search(self, word: str) -> bool:
        pass

    def startsWith(self, prefix: str) -> bool:
        pass

    def _walk(self, s):
        pass
```

## Solution
```csharp
public class Trie {
    private class Node { public Node[] Next = new Node[26]; public bool End; }
    private readonly Node root = new();

    public Trie() { }

    public void Insert(string word) {
        var n = root;
        foreach (var c in word) n = n.Next[c - 'a'] ??= new Node();
        n.End = true;
    }

    public bool Search(string word) => Walk(word)?.End == true;

    public bool StartsWith(string prefix) => Walk(prefix) != null;

    private Node Walk(string s) {
        var n = root;
        foreach (var c in s) {
            n = n.Next[c - 'a'];
            if (n == null) return null;
        }
        return n;
    }
}
```

```java
class Trie {
    private static class Node { Node[] next = new Node[26]; boolean end; }
    private final Node root = new Node();

    public Trie() { }

    public void insert(String word) {
        Node n = root;
        for (char c : word.toCharArray()) {
            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
            n = n.next[c - 'a'];
        }
        n.end = true;
    }

    public boolean search(String word) {
        Node n = walk(word);
        return n != null && n.end;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private Node walk(String s) {
        Node n = root;
        for (char c : s.toCharArray()) {
            n = n.next[c - 'a'];
            if (n == null) return null;
        }
        return n;
    }
}
```

```python
class Trie:
    def __init__(self):
        self.root = {}  # char -> child dict; "$" marks the end of a word

    def insert(self, word: str) -> None:
        n = self.root
        for c in word:
            n = n.setdefault(c, {})
        n["$"] = True

    def search(self, word: str) -> bool:
        n = self._walk(word)
        return n is not None and "$" in n

    def startsWith(self, prefix: str) -> bool:
        return self._walk(prefix) is not None

    def _walk(self, s):
        n = self.root
        for c in s:
            if c not in n:
                return None
            n = n[c]
        return n
```

## Explain
**Time** O(L) per operation for a word of length L, **space** O(total characters inserted). Used for autocomplete and spell-check.
