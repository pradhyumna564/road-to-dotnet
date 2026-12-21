# 1268. Search Suggestions System
note: Sort the products, insert them into a trie in that order, and let each node keep the first 3 products passing through it; then each typed prefix's suggestions are one step down the trie.
tags: Array, String, Binary Search, Trie, Sorting, Heap (Priority Queue)

## Problem
You have a list of product names and a search word typed one character at a time. After each character, suggest up to **3** products that start with the typed prefix, choosing the **lexicographically smallest** ones. Return the list of suggestion lists, one per typed character.

## Examples
**Example 1**
```text
Input:  products = ["mobile","mouse","moneypot","monitor","mousepad"], searchWord = "mouse"
Output: [["mobile","moneypot","monitor"],
         ["mobile","moneypot","monitor"],
         ["mouse","mousepad"],
         ["mouse","mousepad"],
         ["mouse","mousepad"]]
```

**Example 2**
```text
Input:  products = ["havana"], searchWord = "tatiana"
Output: [[],[],[],[],[],[],[]]
```

## Constraints
- 1 ≤ products.length ≤ 1000; 1 ≤ total characters ≤ 2 × 10^4
- 1 ≤ searchWord.length ≤ 1000
- All strings are lowercase; product names are unique.

## Hint 1
Sort the products first: then "the 3 smallest matching" is simply "the first 3 matching".

## Hint 2
In sorted order, all products with a given prefix form one contiguous block. Binary search finds its start.

## Hint 3
Or: insert the sorted products into a trie and store at each node the first 3 products that pass through it. Typing a character = moving one node down.

## Starter
```csharp
public class Solution {
    public IList<IList<string>> SuggestedProducts(string[] products, string searchWord) {
        
    }
}
```

```java
class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        
    }
}
```

```python
class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<string>> suggestedProducts(vector<string>& products, string searchWord) {

    }
};
```

## Tests
- `Solution().suggestedProducts(["mobile", "mouse", "moneypot", "monitor", "mousepad"], "mouse")` => `[["mobile", "moneypot", "monitor"], ["mobile", "moneypot", "monitor"], ["mouse", "mousepad"], ["mouse", "mousepad"], ["mouse", "mousepad"]]`
- `Solution().suggestedProducts(["havana"], "havana")` => `[["havana"]] * 6`
- `Solution().suggestedProducts(["bags", "baggage", "banner", "box", "cloths"], "bags")` => `[["baggage", "bags", "banner"], ["baggage", "bags", "banner"], ["baggage", "bags"], ["bags"]]`
- `Solution().suggestedProducts(["havana"], "tatiana")` => `[[]] * 7`

## Understanding
Once a prefix matches nothing, every longer prefix matches nothing too, so the remaining lists are all empty. Sorting is what makes "smallest 3" easy in every approach.

## Approach 1: Sort + binary search for each prefix
### Algorithm
1. Sort the products.
2. For each prefix: binary-search the first product ≥ prefix; take up to 3 from there that start with the prefix.

```csharp
public class Solution {
    public IList<IList<string>> SuggestedProducts(string[] products, string searchWord) {
        var p = products.OrderBy(x => x, StringComparer.Ordinal).ToArray();
        var res = new List<IList<string>>();
        for (int len = 1; len <= searchWord.Length; len++) {
            string prefix = searchWord[..len];
            int lo = 0, hi = p.Length;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (string.CompareOrdinal(p[mid], prefix) < 0) lo = mid + 1; else hi = mid;
            }
            var list = new List<string>();
            for (int i = lo; i < Math.Min(lo + 3, p.Length) && p[i].StartsWith(prefix, StringComparison.Ordinal); i++)
                list.Add(p[i]);
            res.Add(list);
        }
        return res;
    }
}
```

```java
class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        String[] p = products.clone();
        Arrays.sort(p);
        List<List<String>> res = new ArrayList<>();
        for (int len = 1; len <= searchWord.length(); len++) {
            String prefix = searchWord.substring(0, len);
            int lo = 0, hi = p.length;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (p[mid].compareTo(prefix) < 0) lo = mid + 1; else hi = mid;
            }
            List<String> list = new ArrayList<>();
            for (int i = lo; i < Math.min(lo + 3, p.length) && p[i].startsWith(prefix); i++) list.add(p[i]);
            res.add(list);
        }
        return res;
    }
}
```

```python
class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        p = sorted(products)
        res = []
        for ln in range(1, len(searchWord) + 1):
            prefix = searchWord[:ln]
            i = bisect.bisect_left(p, prefix)
            res.append([w for w in p[i:i + 3] if w.startswith(prefix)])
        return res
```

```cpp
class Solution {
public:
    vector<vector<string>> suggestedProducts(vector<string>& products, string searchWord) {
        vector<string> p = products;
        sort(p.begin(), p.end());
        vector<vector<string>> res;
        for (size_t len = 1; len <= searchWord.size(); len++) {
            string prefix = searchWord.substr(0, len);
            auto it = lower_bound(p.begin(), p.end(), prefix);   // first word ≥ prefix
            vector<string> list;
            for (int i = 0; i < 3 && it != p.end() && it->compare(0, prefix.size(), prefix) == 0; i++, it++)
                list.push_back(*it);
            res.push_back(list);
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(n log n · L) to sort, plus O(m · (m + log n · m)) for the m prefixes (each prefix and comparison costs O(m)).
- **Space:** O(n) for the sorted copy

## Approach 2: Trie with top-3 lists on each node
### Algorithm
1. Sort the products and insert them in order. On the way down, append the product to each node's list if it has fewer than 3.
2. Walk the search word: after each character, move to the child (or "nowhere" once a link is missing) and output that node's list, or `[]`.

```csharp
public class Solution {
    private class Node { public Node[] Next = new Node[26]; public List<string> Top = new(); }
    public IList<IList<string>> SuggestedProducts(string[] products, string searchWord) {
        var root = new Node();
        foreach (var w in products.OrderBy(x => x, StringComparer.Ordinal)) {
            var cur = root;
            foreach (char ch in w) {
                cur = cur.Next[ch - 'a'] ??= new Node();
                if (cur.Top.Count < 3) cur.Top.Add(w);
            }
        }
        var res = new List<IList<string>>();
        var node = root;
        foreach (char ch in searchWord) {
            node = node?.Next[ch - 'a'];
            res.Add(node == null ? new List<string>() : new List<string>(node.Top));
        }
        return res;
    }
}
```

```java
class Solution {
    private static class Node { Node[] next = new Node[26]; List<String> top = new ArrayList<>(); }
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        String[] p = products.clone();
        Arrays.sort(p);
        Node root = new Node();
        for (String w : p) {
            Node cur = root;
            for (char ch : w.toCharArray()) {
                if (cur.next[ch - 'a'] == null) cur.next[ch - 'a'] = new Node();
                cur = cur.next[ch - 'a'];
                if (cur.top.size() < 3) cur.top.add(w);
            }
        }
        List<List<String>> res = new ArrayList<>();
        Node node = root;
        for (char ch : searchWord.toCharArray()) {
            node = node == null ? null : node.next[ch - 'a'];
            res.add(node == null ? new ArrayList<>() : new ArrayList<>(node.top));
        }
        return res;
    }
}
```

```python
class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        root = {}
        for w in sorted(products):
            cur = root
            for ch in w:
                cur = cur.setdefault(ch, {"#": []})
                if len(cur["#"]) < 3:
                    cur["#"].append(w)
        res, node = [], root
        for ch in searchWord:
            node = node.get(ch) if node is not None else None
            res.append(list(node["#"]) if node is not None else [])
        return res
```

```cpp
class Solution {
public:
    vector<vector<string>> suggestedProducts(vector<string>& products, string searchWord) {
        vector<string> p = products;
        sort(p.begin(), p.end());
        Node* root = new Node();
        for (auto& w : p) {
            Node* cur = root;
            for (char ch : w) {
                if (!cur->next[ch - 'a']) cur->next[ch - 'a'] = new Node();
                cur = cur->next[ch - 'a'];
                if (cur->top.size() < 3) cur->top.push_back(w);   // sorted input: first 3 are the answer
            }
        }
        vector<vector<string>> res;
        Node* node = root;
        for (char ch : searchWord) {
            node = node ? node->next[ch - 'a'] : nullptr;
            res.push_back(node ? node->top : vector<string>{});
        }
        return res;
    }
private:
    struct Node { Node* next[26] = {}; vector<string> top; };
};
```

### Dry run — `["bags","baggage","banner","box","cloths"]`, typing "bags"
sorted: baggage, bags, banner, box, cloths

| typed | node's top-3 |
|-------|--------------|
| b | baggage, bags, banner (box arrives 4th → not kept) |
| ba | baggage, bags, banner |
| bag | baggage, bags |
| bags | bags |

### Complexity
- **Time:** O(n log n · L) to sort + O(total characters) to build + O(m) to answer.
- **Space:** O(total characters) nodes, each with up to 3 references.

## Explain
Both are good answers. Binary search on the sorted list is the leanest; the trie with cached top-3 lists is how autocomplete systems are built (each keystroke is O(1) after one walk). Mention that sorting first is what makes "first 3 inserted" equal "3 smallest".
