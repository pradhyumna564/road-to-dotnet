# 720. Longest Word in Dictionary
note: A word counts only if every prefix of it is also a word — insert all words in a trie and DFS only through nodes that end a word, keeping the longest (then lexicographically smallest) path.
tags: Array, Hash Table, String, Trie, Sorting

## Problem
Given a list of words, find the longest word that can be **built one letter at a time** by other words in the list: every prefix of it (`w[0..1]`, `w[0..2]`, …) must also be in the list. If several have the same length, return the lexicographically smallest. If none exists, return `""`.

## Examples
**Example 1**
```text
Input:  words = ["w","wo","wor","worl","world"]
Output: "world"
```

**Example 2**
```text
Input:  words = ["a","banana","app","appl","ap","apply","apple"]
Output: "apple"
```
Both "apply" and "apple" can be built; "apple" is smaller. "banana" can't (there's no "b").

## Constraints
- 1 ≤ words.length ≤ 1000
- 1 ≤ words[i].length ≤ 30
- Lowercase English letters.

## Hint 1
A word is buildable if its prefix without the last letter is buildable (and a 1-letter word is always buildable).

## Hint 2
If you process words in sorted order, every prefix of a word comes before the word itself.

## Hint 3
In a trie, a buildable word is a path where **every** node on it marks a word end. DFS only through such nodes.

## Starter
```csharp
public class Solution {
    public string LongestWord(string[] words) {
        
    }
}
```

```java
class Solution {
    public String longestWord(String[] words) {
        
    }
}
```

```python
class Solution:
    def longestWord(self, words: List[str]) -> str:
        pass
```

```cpp
class Solution {
public:
    string longestWord(vector<string>& words) {

    }
};
```

## Tests
- `Solution().longestWord(["w", "wo", "wor", "worl", "world"])` => `"world"`
- `Solution().longestWord(["a", "banana", "app", "appl", "ap", "apply", "apple"])` => `"apple"`
- `Solution().longestWord(["yo", "ew", "fc", "zrc", "yodn", "fcm", "qm", "qmo", "fcmz", "z", "ewq", "yod", "ewqz", "y"])` => `"yodn"`
- `Solution().longestWord(["m", "mo", "moc", "moch", "mocha", "l", "la", "lat", "latt", "latte", "c", "ca", "cat"])` => `"latte"`
- `Solution().longestWord(["abc", "bc"])` => `""`

## Understanding
The trap is the tie-break: equal lengths go to the lexicographically **smallest** word. In the DFS, visiting children in a → z order and replacing the answer only when strictly longer handles it automatically.

## Approach 1: Sort + set of buildable words
### Algorithm
1. Sort the words (shorter prefixes come first).
2. Keep a set `built` containing `""`. For each word, if `word[:-1]` is in `built`, add the word and update the answer if it's longer, or equal length and smaller.

```csharp
public class Solution {
    public string LongestWord(string[] words) {
        var sorted = words.OrderBy(w => w, StringComparer.Ordinal).ToArray();
        var built = new HashSet<string> { "" };
        string best = "";
        foreach (var w in sorted) {
            if (!built.Contains(w[..^1])) continue;
            built.Add(w);
            if (w.Length > best.Length) best = w;   // sorted: equal length already smaller
        }
        return best;
    }
}
```

```java
class Solution {
    public String longestWord(String[] words) {
        String[] sorted = words.clone();
        Arrays.sort(sorted);
        Set<String> built = new HashSet<>(List.of(""));
        String best = "";
        for (String w : sorted) {
            if (!built.contains(w.substring(0, w.length() - 1))) continue;
            built.add(w);
            if (w.length() > best.length()) best = w;
        }
        return best;
    }
}
```

```python
class Solution:
    def longestWord(self, words: List[str]) -> str:
        built, best = {""}, ""
        for w in sorted(words):
            if w[:-1] in built:
                built.add(w)
                if len(w) > len(best):
                    best = w
        return best
```

```cpp
class Solution {
public:
    string longestWord(vector<string>& words) {
        vector<string> sorted = words;
        sort(sorted.begin(), sorted.end());        // shorter prefixes come first
        unordered_set<string> built{""};
        string best;
        for (auto& w : sorted) {
            if (!built.count(w.substr(0, w.size() - 1))) continue;
            built.insert(w);
            if (w.size() > best.size()) best = w;  // equal length: keep the earlier (smaller) one
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(S log n) for the sort (S = total characters) plus O(S) for the slices.
- **Space:** O(S)

## Approach 2: Trie + DFS through word ends
### Algorithm
1. Insert every word; store the word itself at its end node.
2. DFS from the root, visiting children in a → z order, but only into children that end a word. Track the deepest one; replace the answer only when strictly longer.

```csharp
public class Solution {
    private class Node { public Node[] Next = new Node[26]; public string Word; }
    public string LongestWord(string[] words) {
        var root = new Node();
        foreach (var w in words) {
            var cur = root;
            foreach (char ch in w) cur = cur.Next[ch - 'a'] ??= new Node();
            cur.Word = w;
        }
        string best = "";
        void Dfs(Node node) {
            foreach (var child in node.Next) {
                if (child?.Word == null) continue;
                if (child.Word.Length > best.Length) best = child.Word;
                Dfs(child);
            }
        }
        Dfs(root);
        return best;
    }
}
```

```java
class Solution {
    private static class Node { Node[] next = new Node[26]; String word; }
    private String best = "";
    public String longestWord(String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node cur = root;
            for (char ch : w.toCharArray()) {
                if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
                cur = cur.next[ch - 'a'];
            }
            cur.word = w;
        }
        best = "";
        dfs(root);
        return best;
    }
    private void dfs(Node node) {
        for (Node child : node.next) {
            if (child == null || child.word == null) continue;
            if (child.word.length() > best.length()) best = child.word;
            dfs(child);
        }
    }
}
```

```python
class Solution:
    def longestWord(self, words: List[str]) -> str:
        root = {}
        for w in words:
            cur = root
            for ch in w:
                cur = cur.setdefault(ch, {})
            cur["$"] = w
        best = ""

        def dfs(node):
            nonlocal best
            for ch in sorted(k for k in node if k != "$"):
                child = node[ch]
                if "$" not in child:
                    continue                     # prefix isn't a word: can't build past it
                if len(child["$"]) > len(best):
                    best = child["$"]
                dfs(child)

        dfs(root)
        return best
```

```cpp
class Solution {
public:
    string longestWord(vector<string>& words) {
        Node* root = new Node();
        for (auto& w : words) {
            Node* cur = root;
            for (char ch : w) {
                if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
                cur = cur->next[ch - 'a'];
            }
            cur->word = w;
        }
        best = "";
        dfs(root);
        return best;
    }
private:
    struct Node { Node* next[26] = {}; string word; };   // word is "" if none ends here
    string best;
    void dfs(Node* node) {
        for (Node* child : node->next) {           // a..z order gives the smallest on ties
            if (!child || child->word.empty()) continue;
            if (child->word.size() > best.size()) best = child->word;
            dfs(child);
        }
    }
};
```

### Dry run — `["a","banana","app","appl","ap","apply","apple"]`
| node | word end? | action |
|------|-----------|--------|
| a | "a" | best = "a"; go deeper |
| ap | "ap" | best = "ap" |
| app | "app" | best = "app" |
| appl | "appl" | best = "appl" |
| apple (e before y) | "apple" | best = "apple" |
| apply | "apply" | same length → keep "apple" |
| b | not a word | skip the whole "banana" branch |

### Complexity
- **Time:** O(S)
- **Space:** O(S) nodes

## Explain
Either works. The trie version shows the key structure: a buildable word is a root path made only of word-end nodes, and a → z order plus "strictly longer" settles ties. The sort + set version is shorter to write in an interview.
