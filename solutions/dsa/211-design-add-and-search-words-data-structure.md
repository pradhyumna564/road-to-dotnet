# 211. Design Add and Search Words Data Structure
note: Store words in a trie; search recursively — a letter follows its one child, a '.' tries every child — and succeed only at a node that ends a word.
tags: String, Depth-First Search, Design, Trie

## Problem
Design `WordDictionary`:
- `addWord(word)`: store a word;
- `search(word)`: return `true` if any stored word matches. The query may contain `.`, which matches **any one letter**.

## Examples
**Example 1**
```text
Input:  addWord("bad"), addWord("dad"), addWord("mad"),
        search("pad"), search("bad"), search(".ad"), search("b..")
Output: null, null, null, false, true, true, true
```

## Constraints
- 1 ≤ word.length ≤ 25
- Added words are lowercase letters; queries are lowercase letters or `.`.
- At most 2 dots per query; at most 10^4 calls.

## Hint 1
Without dots this is exactly a trie `search`.

## Hint 2
At a `.` you don't know which child to follow, so try them all.

## Hint 3
Write `match(node, i)`: at the end of the query return `node.isWord`; for a letter follow that child; for `.` return true if `match(child, i + 1)` succeeds for **any** child.

## Starter
```csharp
public class WordDictionary {

    public WordDictionary() {
        
    }

    public void AddWord(string word) {
        
    }

    public bool Search(string word) {
        
    }
}
```

```java
class WordDictionary {

    public WordDictionary() {
        
    }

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

```cpp
class WordDictionary {
public:
    WordDictionary() {

    }
    void addWord(string word) {

    }
    bool search(string word) {

    }
};
```

## Tests
- `(lambda d: [d.addWord("bad"), d.addWord("dad"), d.addWord("mad"), d.search("pad"), d.search("bad"), d.search(".ad"), d.search("b..")])(WordDictionary())` => `[None, None, None, False, True, True, True]`
- `(lambda d: [d.search("."), d.addWord("a"), d.search("."), d.search(".."), d.search("a.")])(WordDictionary())` => `[False, None, True, False, False]`
- `(lambda d: [d.addWord("at"), d.addWord("and"), d.addWord("an"), d.search("a"), d.search(".at"), d.search("an."), d.search("a.d"), d.search("..")])(WordDictionary())` => `[None, None, None, False, False, True, True, True]`

## Understanding
A `.` matches exactly one letter, not "zero or more", so lengths must match. The bug to avoid: at a `.`, returning the result of the **first** child instead of trying the next one when it fails.

## Approach 1: Words grouped by length
### Intuition
A match must have the same length, so bucket words by length and compare the query against each word in its bucket, letter by letter.

```csharp
public class WordDictionary {
    private readonly Dictionary<int, List<string>> byLen = new();
    public WordDictionary() { }
    public void AddWord(string word) {
        if (!byLen.ContainsKey(word.Length)) byLen[word.Length] = new();
        byLen[word.Length].Add(word);
    }
    public bool Search(string word) {
        if (!byLen.TryGetValue(word.Length, out var list)) return false;
        foreach (var w in list) {
            int i = 0;
            while (i < w.Length && (word[i] == '.' || word[i] == w[i])) i++;
            if (i == w.Length) return true;
        }
        return false;
    }
}
```

```java
class WordDictionary {
    private final Map<Integer, List<String>> byLen = new HashMap<>();
    public WordDictionary() { }
    public void addWord(String word) {
        byLen.computeIfAbsent(word.length(), k -> new ArrayList<>()).add(word);
    }
    public boolean search(String word) {
        for (String w : byLen.getOrDefault(word.length(), List.of())) {
            int i = 0;
            while (i < w.length() && (word.charAt(i) == '.' || word.charAt(i) == w.charAt(i))) i++;
            if (i == w.length()) return true;
        }
        return false;
    }
}
```

```python
class WordDictionary:
    def __init__(self):
        self.by_len = defaultdict(list)

    def addWord(self, word: str) -> None:
        self.by_len[len(word)].append(word)

    def search(self, word: str) -> bool:
        return any(all(q in (".", c) for q, c in zip(word, w)) for w in self.by_len[len(word)])
```

```cpp
class WordDictionary {
    unordered_map<int, vector<string>> byLen;
public:
    WordDictionary() {}
    void addWord(string word) { byLen[word.size()].push_back(word); }
    bool search(string word) {
        for (auto& w : byLen[word.size()]) {
            size_t i = 0;
            while (i < w.size() && (word[i] == '.' || word[i] == w[i])) i++;
            if (i == w.size()) return true;
        }
        return false;
    }
};
```

### Complexity
- **Time:** O(1) add, O(n · L) search (n words of that length).
- **Space:** O(total characters)

## Approach 2: Trie + DFS for wildcards
### Algorithm
1. `addWord`: normal trie insert.
2. `search`: `match(node, i)`. If `i == len`, return `node.isWord`. If `word[i] == '.'`, return true if any child matches from `i + 1`. Otherwise follow the matching child, or return false.

```csharp
public class WordDictionary {
    private class Node { public Node[] Next = new Node[26]; public bool IsWord; }
    private readonly Node root = new();
    public WordDictionary() { }
    public void AddWord(string word) {
        var cur = root;
        foreach (char ch in word) cur = cur.Next[ch - 'a'] ??= new Node();
        cur.IsWord = true;
    }
    public bool Search(string word) => Match(root, word, 0);
    private bool Match(Node node, string word, int i) {
        if (i == word.Length) return node.IsWord;
        if (word[i] == '.') {
            foreach (var child in node.Next)
                if (child != null && Match(child, word, i + 1)) return true;
            return false;
        }
        var next = node.Next[word[i] - 'a'];
        return next != null && Match(next, word, i + 1);
    }
}
```

```java
class WordDictionary {
    private static class Node { Node[] next = new Node[26]; boolean isWord; }
    private final Node root = new Node();
    public WordDictionary() { }
    public void addWord(String word) {
        Node cur = root;
        for (char ch : word.toCharArray()) {
            if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
            cur = cur.next[ch - 'a'];
        }
        cur.isWord = true;
    }
    public boolean search(String word) { return match(root, word, 0); }
    private boolean match(Node node, String word, int i) {
        if (i == word.length()) return node.isWord;
        char c = word.charAt(i);
        if (c == '.') {
            for (Node child : node.next)
                if (child != null && match(child, word, i + 1)) return true;
            return false;
        }
        Node next = node.next[c - 'a'];
        return next != null && match(next, word, i + 1);
    }
}
```

```python
class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word: str) -> None:
        cur = self.root
        for ch in word:
            cur = cur.setdefault(ch, {})
        cur["$"] = True

    def search(self, word: str) -> bool:
        def match(node, i):
            if i == len(word):
                return "$" in node
            if word[i] == ".":
                return any(match(child, i + 1) for ch, child in node.items() if ch != "$")
            return word[i] in node and match(node[word[i]], i + 1)

        return match(self.root, 0)
```

```cpp
class WordDictionary {
    struct Node { Node* next[26] = {}; bool isWord = false; };
    Node* root = new Node();
    bool match(Node* node, const string& word, size_t i) {
        if (i == word.size()) return node->isWord;
        char c = word[i];
        if (c == '.') {                            // try every child
            for (Node* child : node->next)
                if (child && match(child, word, i + 1)) return true;
            return false;
        }
        Node* next = node->next[c - 'a'];
        return next && match(next, word, i + 1);
    }
public:
    WordDictionary() {}
    void addWord(string word) {
        Node* cur = root;
        for (char ch : word) {
            if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
            cur = cur->next[ch - 'a'];
        }
        cur->isWord = true;
    }
    bool search(string word) { return match(root, word, 0); }
};
```

### Dry run — words bad, dad, mad; search ".ad"
| i | query char | nodes tried |
|---|------------|-------------|
| 0 | . | b, d, m (try each) |
| 1 | a | b → ba |
| 2 | d | ba → bad |
| 3 | end | bad is a word → **true** (d and m never needed) |

### Complexity
- **Time:** O(L) add; search O(L) without dots, up to O(26^d · L) with d dots.
- **Space:** O(total characters) + O(L) recursion

## Explain
Give Approach 2. Explain that a letter costs one step and a `.` fans out to every child, and stress `any` semantics: keep trying children until one succeeds. With at most 2 dots, the fan-out is at most 26² per query.
