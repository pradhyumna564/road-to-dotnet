# 211. Design Add and Search Words Data Structure
note: A trie where '.' branches the search into every child (DFS).

## Problem
Design a structure that stores words and can search for patterns where '.' matches any single letter.

## Hint 1
Without wildcards this is exactly a trie search.

## Hint 2
When you meet '.', you don't know which child to follow — so try all of them.

## Hint 3
Write search as a recursive DFS (node, index). Return true if any branch reaches the end of the pattern at a node marked as a word end.

## Starter
```csharp
public class WordDictionary {
    public WordDictionary() { }

    public void AddWord(string word) {
        
    }
}
```

```java
class WordDictionary {
    public WordDictionary() { }

    public void addWord(String word) {
        
    }

    public boolean search(String word) {
        
    }
}
```

```python
class WordDictionary:
    def __init__(self):
        pass

    def addWord(self, word: str) -> None:
        pass

    def search(self, word: str) -> bool:
        pass
```

## Solution
```csharp
public class WordDictionary {
    private class Node { public Node[] Next = new Node[26]; public bool End; }
    private readonly Node root = new();

    public WordDictionary() { }

    public void AddWord(string word) {
        var n = root;
        foreach (var c in word) n = n.Next[c - 'a'] ??= new Node();
        n.End = true;
    }

    public bool Search(string word) => Dfs(root, word, 0);

    private bool Dfs(Node n, string w, int i) {
        if (n == null) return false;
        if (i == w.Length) return n.End;
        if (w[i] != '.') return Dfs(n.Next[w[i] - 'a'], w, i + 1);
        foreach (var child in n.Next)
            if (Dfs(child, w, i + 1)) return true;
        return false;
    }
}
```

```java
class WordDictionary {
    private static class Node { Node[] next = new Node[26]; boolean end; }
    private final Node root = new Node();

    public WordDictionary() { }

    public void addWord(String word) {
        Node n = root;
        for (char c : word.toCharArray()) {
            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
            n = n.next[c - 'a'];
        }
        n.end = true;
    }

    public boolean search(String word) {
        return dfs(root, word, 0);
    }

    private boolean dfs(Node n, String w, int i) {
        if (n == null) return false;
        if (i == w.length()) return n.end;
        char c = w.charAt(i);
        if (c != '.') return dfs(n.next[c - 'a'], w, i + 1);
        for (Node child : n.next)
            if (dfs(child, w, i + 1)) return true;
        return false;
    }
}
```

```python
class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word: str) -> None:
        n = self.root
        for c in word:
            n = n.setdefault(c, {})
        n["$"] = True

    def search(self, word: str) -> bool:
        def dfs(n, i):
            if i == len(word):
                return "$" in n
            c = word[i]
            if c == ".":
                return any(dfs(child, i + 1) for k, child in n.items() if k != "$")
            return c in n and dfs(n[c], i + 1)
        return dfs(self.root, 0)
```

## Explain
**addWord** O(L). **search** O(L) without dots, up to O(26^d · L) with d dots. Space O(total characters).
