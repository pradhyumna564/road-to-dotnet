## What is a trie?
A **trie** (prefix tree) stores strings character by character. The root is empty, each edge is one character, and the path from the root to a node spells a **prefix**. A node carries a flag saying "a whole word ends here". Words that share a prefix share the path for it: `car`, `card` and `care` all go through `c → a → r`.

```text
words: car, card, care, cat, dog
            (root)
           /      \
          c        d
          |        |
          a        o
         / \       |
        r*  t*     g*
       / \
      d*  e*        (* = a word ends here)
```

Looking up a word of length L takes **O(L)** steps, however many words are stored, and "which words start with `ca`?" means walking to the `ca` node and looking at its subtree. A hash set can't answer prefix questions without scanning every key.

> Remember: a trie node = **children** (one per possible next character) + **isWord**. The word isn't stored in the node; it's the path.

> **In real projects:** Search-box autocomplete, spell checkers, IP routing tables (longest-prefix match on address bits), URL routers that match path segments, and word games all use tries or their compressed form (radix trees).

## The node and the three basic operations
Children can be a fixed array of 26 (fast, lowercase letters only) or a hash map (any alphabet, less memory for sparse nodes).

```csharp
public class Trie
{
    private class Node { public Node[] Next = new Node[26]; public bool IsWord; }
    private readonly Node root = new();

    public void Insert(string word)
    {
        var cur = root;
        foreach (char ch in word)
            cur = cur.Next[ch - 'a'] ??= new Node();   // create the path as needed
        cur.IsWord = true;
    }

    public bool Search(string word) => Walk(word)?.IsWord == true;
    public bool StartsWith(string prefix) => Walk(prefix) != null;

    private Node Walk(string s)
    {
        var cur = root;
        foreach (char ch in s)
        {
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
        self.root = {}                          # char -> child dict; "$" marks a word end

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
    void insert(const string& word) {
        Node* cur = root;
        for (char ch : word) {
            if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
            cur = cur->next[ch - 'a'];
        }
        cur->isWord = true;
    }
    bool search(const string& word) { Node* n = walk(word); return n && n->isWord; }
    bool startsWith(const string& prefix) { return walk(prefix) != nullptr; }
};
```

The only difference between `search` and `startsWith` is the final `isWord` check: `app` is a prefix of `apple` but not a word until someone inserts it.

> Remember: `search` = walk + **isWord**; `startsWith` = walk only.

Practise with: *Implement Trie*, *Longest Common Prefix*, *Longest Word in Dictionary*.

## When to reach for a trie
| Signal in the problem | Trie technique |
|---|---|
| "starts with", "prefix", autocomplete | Walk to the prefix node |
| Replace / match the **shortest** or **longest** prefix | Walk and stop at the first / last `isWord` |
| Many words searched in one grid or text | Insert all words, DFS once, guided by the trie |
| Wildcards like `.` in a query | DFS that branches over all children at a `.` |
| Totals or top-k per prefix | Store extra data on each node |
| Maximise XOR of two numbers | Binary trie over the bits |
| Only exact lookups | A hash set is simpler |

## Pattern 1 — Prefix walks with extra data on nodes
Because every word with prefix p passes through p's node, a node is the natural place for **aggregates over that prefix**: how many words pass through, the sum of their values (*Map Sum Pairs*), or the 3 smallest words below it (*Search Suggestions System*). Update the data on every node along the insert path; answer a query with one walk.

```csharp
// each node keeps the sum of values of all keys below it
void Insert(string key, int val)
{
    int delta = val - (values.TryGetValue(key, out var old) ? old : 0);
    values[key] = val;
    var cur = root;
    cur.Sum += delta;
    foreach (char ch in key) { cur = cur.Next[ch - 'a'] ??= new Node(); cur.Sum += delta; }
}
```

```java
// each node keeps the sum of values of all keys below it
void insert(String key, int val) {
    int delta = val - values.getOrDefault(key, 0);
    values.put(key, val);
    Node cur = root;
    cur.sum += delta;
    for (char ch : key.toCharArray()) {
        if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
        cur = cur.next[ch - 'a'];
        cur.sum += delta;
    }
}
```

```python
# each node keeps the sum of values of all keys below it
def insert(self, key, val):
    delta = val - self.values.get(key, 0)
    self.values[key] = val
    cur = self.root
    cur["#"] = cur.get("#", 0) + delta
    for ch in key:
        cur = cur.setdefault(ch, {})
        cur["#"] = cur.get("#", 0) + delta
```

```cpp
// each node keeps the sum of values of all keys below it
void insert(const string& key, int val) {
    int delta = val - values[key];                 // a missing key reads as 0
    values[key] = val;
    Node* cur = root;
    cur->sum += delta;
    for (char ch : key) {
        if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
        cur = cur->next[ch - 'a'];
        cur->sum += delta;
    }
}
```

The shortest-prefix variant (*Replace Words*): walk the word through the trie and stop at the **first** node with `isWord`; that's the root to replace it with.

> **In real projects:** Autocomplete services store the top suggestions on each prefix node so a keystroke costs one walk; analytics tools aggregate counts by URL path prefix the same way.

Practise with: *Replace Words*, *Map Sum Pairs*, *Search Suggestions System*.

## Pattern 2 — DFS through the trie (wildcards and grids)
When the query isn't a single fixed string, explore the trie recursively.

- **Wildcards** (*Add and Search Words*): at a `.`, try every existing child; otherwise follow the one matching child.
- **Grids** (*Word Search II*): run one DFS over the board, and move from cell to cell **only while the path so far is a prefix in the trie**. When you reach a node that ends a word, record it. One search finds every word at once.

```csharp
bool Match(Node node, string word, int i)
{
    if (i == word.Length) return node.IsWord;
    if (word[i] == '.')
    {
        foreach (var child in node.Next)
            if (child != null && Match(child, word, i + 1)) return true;
        return false;
    }
    var next = node.Next[word[i] - 'a'];
    return next != null && Match(next, word, i + 1);
}
```

```java
boolean match(Node node, String word, int i) {
    if (i == word.length()) return node.isWord;
    if (word.charAt(i) == '.') {
        for (Node child : node.next)
            if (child != null && match(child, word, i + 1)) return true;
        return false;
    }
    Node next = node.next[word.charAt(i) - 'a'];
    return next != null && match(next, word, i + 1);
}
```

```python
def match(node, word, i):
    if i == len(word):
        return "$" in node
    if word[i] == ".":
        return any(match(child, word, i + 1) for ch, child in node.items() if ch != "$")
    return word[i] in node and match(node[word[i]], word, i + 1)
```

```cpp
bool match(Node* node, const string& word, size_t i) {
    if (i == word.size()) return node->isWord;
    if (word[i] == '.') {
        for (Node* child : node->next)
            if (child && match(child, word, i + 1)) return true;
        return false;
    }
    Node* next = node->next[word[i] - 'a'];
    return next && match(next, word, i + 1);
}
```

> Remember: in a grid search, the trie **is** the pruning. A path that isn't a prefix of any word stops immediately.

Practise with: *Design Add and Search Words*, *Word Search II*.

## Pattern 3 — Binary trie for XOR
Insert each number as a path of its bits, from the most significant bit down. To find the partner that maximises `x XOR y`, walk from the top bit and at each level **prefer the opposite bit** to x's; if it exists, that bit of the XOR is 1. Greedy works because a higher bit is worth more than all lower bits combined.

```csharp
int MaxXorWith(Node root, int x)      // children[0] / children[1]
{
    var cur = root; int best = 0;
    for (int b = 30; b >= 0; b--)
    {
        int bit = (x >> b) & 1;
        if (cur.Kids[1 - bit] != null) { best |= 1 << b; cur = cur.Kids[1 - bit]; }
        else cur = cur.Kids[bit];
    }
    return best;
}
```

```java
int maxXorWith(Node root, int x) {    // kids[0] / kids[1]
    Node cur = root; int best = 0;
    for (int b = 30; b >= 0; b--) {
        int bit = (x >> b) & 1;
        if (cur.kids[1 - bit] != null) { best |= 1 << b; cur = cur.kids[1 - bit]; }
        else cur = cur.kids[bit];
    }
    return best;
}
```

```python
def max_xor_with(root, x):            # node = {0: child, 1: child}
    cur, best = root, 0
    for b in range(30, -1, -1):
        bit = (x >> b) & 1
        if 1 - bit in cur:
            best |= 1 << b
            cur = cur[1 - bit]
        else:
            cur = cur[bit]
    return best
```

```cpp
int maxXorWith(Node* root, int x) {    // kids[0] / kids[1]
    Node* cur = root; int best = 0;
    for (int b = 30; b >= 0; b--) {
        int bit = (x >> b) & 1;
        if (cur->kids[1 - bit]) { best |= 1 << b; cur = cur->kids[1 - bit]; }
        else cur = cur->kids[bit];
    }
    return best;
}
```

> **In real projects:** Network routers do longest-prefix matching on IP address bits with binary tries (Patricia trees).

Practise with: *Maximum XOR of Two Numbers in an Array*.

## Complexity at a glance
| Operation | Trie | Hash set | Sorted array |
|---|---|---|---|
| Insert word of length L | O(L) | O(L) to hash | O(n) shift |
| Exact lookup | O(L) | O(L) average | O(L log n) |
| All words with prefix p | O(\|p\| + output) | O(n · L) scan | O(\|p\| log n + output) |
| Space | O(total characters × alphabet) worst case | O(total characters) | O(total characters) |

Tries trade **memory** for prefix speed: a 26-array node is ~200+ bytes even if it has one child. Use hash-map children, or a compressed (radix) trie, when the alphabet is large or the data sparse.

## Common mistakes
- **Forgetting the `isWord` flag**, so `search("app")` returns true after only inserting `apple`.
- **Confusing "node exists" with "word exists"**: a prefix is not a word.
- **`'.'` handled with `return` inside the loop** in wildcard search, so you give up after the first child instead of trying them all.
- **In Word Search II, not de-duplicating found words:** clear the node's word after recording it.
- **Binary trie with too few bits:** 31 bits for non-negative 32-bit ints; walk from the highest bit down.
- **Using a 26-array when input isn't lowercase a–z**, causing index errors; use a map.

## Tries vs neighbouring structures
| | Trie | Hash set | Sorted list + binary search |
|---|---|---|---|
| Best at | Prefix queries, shared-prefix search | Exact membership | Range and prefix queries on a static set |
| Updates | O(L) | O(L) | O(n) |
| Memory | High | Low | Lowest |
| Pick it when | Many prefix queries or many words searched together | You only ask "is x present?" | The set rarely changes |

## How to practise this lesson
Write *Implement Trie* from memory until it takes under five minutes; every other problem builds on it. Then do the "extra data on a node" group (*Replace Words*, *Map Sum Pairs*, *Search Suggestions*), then the DFS group (*Add and Search Words*, *Word Search II*), and finally the binary trie (*Maximum XOR*). For each, say out loud what a node stores and what one walk computes.

## Interview answers
**What is a trie, and what are its time and space costs?**
A tree where each edge is a character and each root-to-node path is a prefix; nodes mark where whole words end. Insert and lookup cost O(L) for a word of length L, independent of the number of words. Space is O(total characters) nodes, but each node may hold an array of child pointers (26 for lowercase letters), so in practice it uses more memory than a hash set.

**When would you choose a trie over a hash set?**
When the questions are about prefixes: autocomplete, "does any word start with …", longest/shortest matching prefix, or searching many words at once in a grid or text. A hash set answers exact membership just as fast with less memory, but it can't enumerate words by prefix without scanning everything.

**How do you support a '.' wildcard in trie search?**
Search recursively: on a normal character follow that one child; on `.` try every existing child and return true if any of them matches the rest. The worst case is O(26^L) for a query of all dots, but real tries are sparse so it's much less.

**How does a trie speed up Word Search II compared with searching each word separately?**
Separately, every word needs its own full DFS over the board: O(words × cells × 3^L). With all words in a trie, one DFS from each cell follows the trie as it walks, so shared prefixes are explored once and any path that isn't a prefix of some word is abandoned immediately. Removing found words (and pruning empty branches) makes it faster still.
