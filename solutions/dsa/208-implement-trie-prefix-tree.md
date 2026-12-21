# 208. Implement Trie (Prefix Tree)
note: Each node has 26 child links and an isWord flag; insert creates the path, search walks it and checks isWord, startsWith only checks that the walk succeeds.
tags: Hash Table, String, Design, Trie

## Problem
Implement a trie with:
- `insert(word)`: add `word`;
- `search(word)`: return `true` if `word` was inserted before;
- `startsWith(prefix)`: return `true` if some inserted word starts with `prefix`.

## Examples
**Example 1**
```text
Input:  insert("apple"), search("apple"), search("app"), startsWith("app"), insert("app"), search("app")
Output: null, true, false, true, null, true
```
`app` is a prefix of `apple` but isn't a word until it's inserted.

## Constraints
- 1 ≤ word.length, prefix.length ≤ 2000
- Lowercase English letters only.
- At most 3 × 10^4 calls in total.

## Hint 1
Words that share a prefix should share storage for it. Picture a tree where each edge is one letter.

## Hint 2
A node needs links to up to 26 children and a flag for "a word ends here".

## Hint 3
`search` and `startsWith` both walk from the root, following one letter per step. They only differ in what they check at the end.

## Starter
```csharp
public class Trie {

    public Trie() {
        
    }

    public void Insert(string word) {
        
    }

    public bool Search(string word) {
        
    }

    public bool StartsWith(string prefix) {
        
    }
}
```

```java
class Trie {

    public Trie() {
        
    }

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
```

```cpp
class Trie {
public:
    Trie() {

    }
    void insert(string word) {

    }
    bool search(string word) {

    }
    bool startsWith(string prefix) {

    }
};
```

## Tests
- `(lambda t: [t.insert("apple"), t.search("apple"), t.search("app"), t.startsWith("app"), t.insert("app"), t.search("app")])(Trie())` => `[None, True, False, True, None, True]`
- `(lambda t: [t.search("a"), t.startsWith("a"), t.insert("a"), t.search("a"), t.startsWith("ab")])(Trie())` => `[False, False, None, True, False]`
- `(lambda t: [t.insert("car"), t.insert("card"), t.search("car"), t.search("ca"), t.startsWith("card"), t.startsWith("cards")])(Trie())` => `[None, None, True, False, True, False]`

## Understanding
Everything is O(L) for a string of length L, independent of how many words are stored. The classic bug is treating "the path exists" as "the word exists": that's `startsWith`, not `search`.

## Approach 1: Hash sets of words and prefixes
### Intuition
Store every word in one set and every prefix of every word in another. Lookups are O(L), but insert is O(L²) (it creates L prefix strings), and memory is much larger.

```csharp
public class Trie {
    private readonly HashSet<string> words = new(), prefixes = new();
    public Trie() { }
    public void Insert(string word) {
        words.Add(word);
        for (int i = 0; i <= word.Length; i++) prefixes.Add(word[..i]);
    }
    public bool Search(string word) => words.Contains(word);
    public bool StartsWith(string prefix) => prefixes.Contains(prefix);
}
```

```java
class Trie {
    private final Set<String> words = new HashSet<>(), prefixes = new HashSet<>();
    public Trie() { }
    public void insert(String word) {
        words.add(word);
        for (int i = 0; i <= word.length(); i++) prefixes.add(word.substring(0, i));
    }
    public boolean search(String word) { return words.contains(word); }
    public boolean startsWith(String prefix) { return prefixes.contains(prefix); }
}
```

```python
class Trie:
    def __init__(self):
        self.words, self.prefixes = set(), set()

    def insert(self, word: str) -> None:
        self.words.add(word)
        for i in range(len(word) + 1):
            self.prefixes.add(word[:i])

    def search(self, word: str) -> bool:
        return word in self.words

    def startsWith(self, prefix: str) -> bool:
        return prefix in self.prefixes
```

```cpp
class Trie {
    unordered_set<string> words, prefixes;
public:
    Trie() {}
    void insert(string word) {
        words.insert(word);
        for (size_t i = 0; i <= word.size(); i++) prefixes.insert(word.substr(0, i));   // O(L²) memory
    }
    bool search(string word) { return words.count(word) > 0; }
    bool startsWith(string prefix) { return prefixes.count(prefix) > 0; }
};
```

### Complexity
- **Time:** O(L²) insert, O(L) queries.
- **Space:** O(L²) per word

## Approach 2: Trie nodes
### Algorithm
1. `Node` = 26 child links + `isWord`.
2. `insert`: walk from the root, creating missing children; mark the last node `isWord`.
3. `walk(s)`: follow `s` letter by letter; return the node, or null if a link is missing.
4. `search` = `walk(word)` is not null **and** `isWord`; `startsWith` = `walk(prefix)` is not null.

```csharp
public class Trie {
    private class Node { public Node[] Next = new Node[26]; public bool IsWord; }
    private readonly Node root = new();
    public Trie() { }
    public void Insert(string word) {
        var cur = root;
        foreach (char ch in word) cur = cur.Next[ch - 'a'] ??= new Node();
        cur.IsWord = true;
    }
    public bool Search(string word) { var n = Walk(word); return n != null && n.IsWord; }
    public bool StartsWith(string prefix) => Walk(prefix) != null;
    private Node Walk(string s) {
        var cur = root;
        foreach (char ch in s) {
            cur = cur.Next[ch - 'a'];
            if (cur == null) return null;
        }
        return cur;
    }
}
```

```java
class Trie {
    private static class Node { Node[] next = new Node[26]; boolean isWord; }
    private final Node root = new Node();
    public Trie() { }
    public void insert(String word) {
        Node cur = root;
        for (char ch : word.toCharArray()) {
            if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
            cur = cur.next[ch - 'a'];
        }
        cur.isWord = true;
    }
    public boolean search(String word) { Node n = walk(word); return n != null && n.isWord; }
    public boolean startsWith(String prefix) { return walk(prefix) != null; }
    private Node walk(String s) {
        Node cur = root;
        for (char ch : s.toCharArray()) {
            cur = cur.next[ch - 'a'];
            if (cur == null) return null;
        }
        return cur;
    }
}
```

```python
class Trie:
    def __init__(self):
        self.root = {}                          # char -> child; "$" marks a word end

    def insert(self, word: str) -> None:
        cur = self.root
        for ch in word:
            cur = cur.setdefault(ch, {})
        cur["$"] = True

    def search(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and "$" in node

    def startsWith(self, prefix: str) -> bool:
        return self._walk(prefix) is not None

    def _walk(self, s):
        cur = self.root
        for ch in s:
            if ch not in cur:
                return None
            cur = cur[ch]
        return cur
```

```cpp
class Trie {
    struct Node { Node* next[26] = {}; bool isWord = false; };
    Node* root = new Node();
    Node* walk(const string& s) {
        Node* cur = root;
        for (char ch : s) {
            cur = cur->next[ch - 'a'];
            if (!cur) return nullptr;
        }
        return cur;
    }
public:
    Trie() {}
    void insert(string word) {
        Node* cur = root;
        for (char ch : word) {
            if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
            cur = cur->next[ch - 'a'];
        }
        cur->isWord = true;
    }
    bool search(string word) { Node* n = walk(word); return n && n->isWord; }
    bool startsWith(string prefix) { return walk(prefix) != nullptr; }
};
```

### Dry run — insert "car", "card"; query
| call | walk | result |
|------|------|--------|
| search("car") | c → a → r (isWord) | **true** |
| search("ca") | c → a (not a word end) | **false** |
| startsWith("card") | c → a → r → d | **true** |
| startsWith("cards") | … → d → no "s" child | **false** |

### Complexity
- **Time:** O(L) for each operation.
- **Space:** O(total characters inserted) nodes, each with 26 links.

## Explain
Give Approach 2 and point out the shared `walk` helper: `search` and `startsWith` differ only in the `isWord` check. Mention the trade-off: a 26-array is fastest for lowercase letters; a hash map per node saves memory for large alphabets.
