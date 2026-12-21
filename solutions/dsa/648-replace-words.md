# 648. Replace Words
note: Put the roots in a trie; for each word, walk it through the trie and stop at the first node that ends a root — that shortest root replaces the word, otherwise keep the word.
tags: Array, Hash Table, String, Trie

## Problem
You're given a list of **roots** and a sentence of space-separated words. Replace every word that starts with some root by that root; if several roots fit, use the **shortest**. Words with no matching root stay as they are. Return the new sentence.

## Examples
**Example 1**
```text
Input:  dictionary = ["cat","bat","rat"], sentence = "the cattle was rattled by the battery"
Output: "the cat was rat by the bat"
```

**Example 2**
```text
Input:  dictionary = ["a","b","c"], sentence = "aadsfasf absbs bbab cadsfafs"
Output: "a a b c"
```

## Constraints
- 1 ≤ dictionary.length ≤ 1000, 1 ≤ dictionary[i].length ≤ 100
- 1 ≤ sentence.length ≤ 10^6; words are separated by single spaces.
- Lowercase English letters.

## Hint 1
For one word, you need the shortest root that is a prefix of it.

## Hint 2
With a set of roots, check the word's prefixes from shortest to longest. That re-hashes a new substring for every length.

## Hint 3
With a trie of roots, a single walk along the word finds it: stop at the first node marked as a root end; stop with no match if a link is missing.

## Starter
```csharp
public class Solution {
    public string ReplaceWords(IList<string> dictionary, string sentence) {
        
    }
}
```

```java
class Solution {
    public String replaceWords(List<String> dictionary, String sentence) {
        
    }
}
```

```python
class Solution:
    def replaceWords(self, dictionary: List[str], sentence: str) -> str:
        pass
```

```cpp
class Solution {
public:
    string replaceWords(vector<string>& dictionary, string sentence) {

    }
};
```

## Tests
- `Solution().replaceWords(["cat", "bat", "rat"], "the cattle was rattled by the battery")` => `"the cat was rat by the bat"`
- `Solution().replaceWords(["a", "b", "c"], "aadsfasf absbs bbab cadsfafs")` => `"a a b c"`
- `Solution().replaceWords(["a", "aa", "aaa"], "aaaa aa a")` => `"a a a"`
- `Solution().replaceWords(["xyz"], "hello world")` => `"hello world"`
- `Solution().replaceWords(["catt", "cat"], "cattle")` => `"cat"`

## Understanding
"Shortest root" means stopping at the **first** root end on the walk, not the deepest. Roots longer than the word can't match (the walk runs out first).

## Approach 1: Set of roots, try prefixes in order
```csharp
public class Solution {
    public string ReplaceWords(IList<string> dictionary, string sentence) {
        var roots = new HashSet<string>(dictionary);
        var words = sentence.Split(' ');
        for (int w = 0; w < words.Length; w++)
            for (int len = 1; len <= words[w].Length; len++)
                if (roots.Contains(words[w][..len])) { words[w] = words[w][..len]; break; }
        return string.Join(" ", words);
    }
}
```

```java
class Solution {
    public String replaceWords(List<String> dictionary, String sentence) {
        Set<String> roots = new HashSet<>(dictionary);
        String[] words = sentence.split(" ");
        for (int w = 0; w < words.length; w++)
            for (int len = 1; len <= words[w].length(); len++)
                if (roots.contains(words[w].substring(0, len))) { words[w] = words[w].substring(0, len); break; }
        return String.join(" ", words);
    }
}
```

```python
class Solution:
    def replaceWords(self, dictionary: List[str], sentence: str) -> str:
        roots = set(dictionary)
        out = []
        for w in sentence.split():
            for ln in range(1, len(w) + 1):
                if w[:ln] in roots:
                    w = w[:ln]
                    break
            out.append(w)
        return " ".join(out)
```

```cpp
class Solution {
public:
    string replaceWords(vector<string>& dictionary, string sentence) {
        unordered_set<string> roots(dictionary.begin(), dictionary.end());
        stringstream ss(sentence);
        string word, out;
        while (ss >> word) {
            for (size_t len = 1; len <= word.size(); len++)
                if (roots.count(word.substr(0, len))) { word = word.substr(0, len); break; }
            if (!out.empty()) out += ' ';
            out += word;
        }
        return out;
    }
};
```

### Complexity
- **Time:** O(Σ L²) over the words (each prefix is a new string to hash).
- **Space:** O(total root length)

## Approach 2: Trie of roots
### Algorithm
1. Insert every root into a trie, marking root ends.
2. For each word: walk letter by letter. If a link is missing, keep the word. If you reach a node that ends a root, replace the word with the prefix walked so far and stop.

```csharp
public class Solution {
    private class Node { public Node[] Next = new Node[26]; public bool IsRoot; }
    public string ReplaceWords(IList<string> dictionary, string sentence) {
        var trie = new Node();
        foreach (var r in dictionary) {
            var cur = trie;
            foreach (char ch in r) cur = cur.Next[ch - 'a'] ??= new Node();
            cur.IsRoot = true;
        }
        var words = sentence.Split(' ');
        for (int w = 0; w < words.Length; w++) {
            var cur = trie;
            for (int i = 0; i < words[w].Length; i++) {
                cur = cur.Next[words[w][i] - 'a'];
                if (cur == null) break;
                if (cur.IsRoot) { words[w] = words[w][..(i + 1)]; break; }
            }
        }
        return string.Join(" ", words);
    }
}
```

```java
class Solution {
    private static class Node { Node[] next = new Node[26]; boolean isRoot; }
    public String replaceWords(List<String> dictionary, String sentence) {
        Node trie = new Node();
        for (String r : dictionary) {
            Node cur = trie;
            for (char ch : r.toCharArray()) {
                if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
                cur = cur.next[ch - 'a'];
            }
            cur.isRoot = true;
        }
        String[] words = sentence.split(" ");
        for (int w = 0; w < words.length; w++) {
            Node cur = trie;
            for (int i = 0; i < words[w].length(); i++) {
                cur = cur.next[words[w].charAt(i) - 'a'];
                if (cur == null) break;
                if (cur.isRoot) { words[w] = words[w].substring(0, i + 1); break; }
            }
        }
        return String.join(" ", words);
    }
}
```

```python
class Solution:
    def replaceWords(self, dictionary: List[str], sentence: str) -> str:
        trie = {}
        for r in dictionary:
            cur = trie
            for ch in r:
                cur = cur.setdefault(ch, {})
            cur["$"] = True

        def shortest_root(w):
            cur = trie
            for i, ch in enumerate(w):
                if ch not in cur:
                    return w
                cur = cur[ch]
                if "$" in cur:
                    return w[:i + 1]
            return w

        return " ".join(shortest_root(w) for w in sentence.split())
```

```cpp
class Solution {
public:
    string replaceWords(vector<string>& dictionary, string sentence) {
        Node* trie = new Node();
        for (auto& r : dictionary) {
            Node* cur = trie;
            for (char ch : r) {
                if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
                cur = cur->next[ch - 'a'];
            }
            cur->isRoot = true;
        }
        stringstream ss(sentence);
        string word, out;
        while (ss >> word) {
            Node* cur = trie;
            for (size_t i = 0; i < word.size(); i++) {
                cur = cur->next[word[i] - 'a'];
                if (!cur) break;
                if (cur->isRoot) { word = word.substr(0, i + 1); break; }   // shortest root wins
            }
            if (!out.empty()) out += ' ';
            out += word;
        }
        return out;
    }
private:
    struct Node { Node* next[26] = {}; bool isRoot = false; };
};
```

### Dry run — roots `cat, bat, rat`, word "cattle"
| letter | node | root end? |
|--------|------|-----------|
| c | c | no |
| a | ca | no |
| t | cat | **yes** → replace with "cat" |

"the": `t` has no link from the root → keep "the".

### Complexity
- **Time:** O(total root length + sentence length)
- **Space:** O(total root length)

## Explain
Give Approach 2: one walk per word finds the shortest matching root, and you stop early at the first root end or missing link. Contrast with the set approach, which builds and hashes every prefix substring.
