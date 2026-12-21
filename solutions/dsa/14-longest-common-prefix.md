# 14. Longest Common Prefix
note: Compare column by column across all strings and stop at the first mismatch or the end of the shortest string; a trie gives the same answer by walking while there's exactly one child and no word ends.
tags: String, Trie

## Problem
Given an array of strings, return the longest string that is a **prefix of every one** of them. If they share no common prefix, return the empty string.

## Examples
**Example 1**
```text
Input:  strs = ["flower","flow","flight"]
Output: "fl"
```

**Example 2**
```text
Input:  strs = ["dog","racecar","car"]
Output: ""
```

**Example 3**
```text
Input:  strs = ["ab","a"]
Output: "a"
```
The prefix can't be longer than the shortest string.

## Constraints
- 1 ≤ strs.length ≤ 200
- 0 ≤ strs[i].length ≤ 200
- Strings contain lowercase English letters.

## Hint 1
The answer is a prefix of the first string. How far along it can you go?

## Hint 2
Check position 0 in every string, then position 1, and so on. Stop at the first position where some string differs or ends.

## Hint 3
With a trie: insert every string, then walk from the root while the current node has exactly one child and no word ends there.

## Starter
```csharp
public class Solution {
    public string LongestCommonPrefix(string[] strs) {
        
    }
}
```

```java
class Solution {
    public String longestCommonPrefix(String[] strs) {
        
    }
}
```

```python
class Solution:
    def longestCommonPrefix(self, strs: List[str]) -> str:
        pass
```

```cpp
class Solution {
public:
    string longestCommonPrefix(vector<string>& strs) {

    }
};
```

## Tests
- `Solution().longestCommonPrefix(["flower", "flow", "flight"])` => `"fl"`
- `Solution().longestCommonPrefix(["dog", "racecar", "car"])` => `""`
- `Solution().longestCommonPrefix(["ab", "a"])` => `"a"`
- `Solution().longestCommonPrefix(["alone"])` => `"alone"`
- `Solution().longestCommonPrefix(["", "b"])` => `""`
- `Solution().longestCommonPrefix(["same", "same", "same"])` => `"same"`

## Understanding
The answer is bounded by the shortest string, and an empty string anywhere makes it empty. The column scan is the simplest solution and is optimal: O(S), where S = total characters. The trie version is worth knowing because it's the same idea as a data structure, useful when you'll ask many prefix questions about the same set.

## Approach 1: Shrink a candidate prefix
### Intuition
Start with the first string as the candidate; for each other string, chop the candidate from the end until that string starts with it.

```csharp
public class Solution {
    public string LongestCommonPrefix(string[] strs) {
        string prefix = strs[0];
        foreach (var s in strs)
            while (!s.StartsWith(prefix, StringComparison.Ordinal)) prefix = prefix[..^1];
        return prefix;
    }
}
```

```java
class Solution {
    public String longestCommonPrefix(String[] strs) {
        String prefix = strs[0];
        for (String s : strs)
            while (!s.startsWith(prefix)) prefix = prefix.substring(0, prefix.length() - 1);
        return prefix;
    }
}
```

```python
class Solution:
    def longestCommonPrefix(self, strs: List[str]) -> str:
        prefix = strs[0]
        for s in strs:
            while not s.startswith(prefix):
                prefix = prefix[:-1]
        return prefix
```

```cpp
class Solution {
public:
    string longestCommonPrefix(vector<string>& strs) {
        string prefix = strs[0];
        for (auto& s : strs)
            while (s.compare(0, prefix.size(), prefix) != 0) prefix.pop_back();   // shrink until it fits
        return prefix;
    }
};
```

### Complexity
- **Time:** O(S · m) worst case, where m = the length of the first string (each `startsWith` is O(m)).
- **Space:** O(m)

## Approach 2: Vertical scan
### Algorithm
For `i = 0, 1, 2, …`: let `c = strs[0][i]`. If any string has length `i` or a different character at `i`, return `strs[0][0..i)`. If the loop finishes, the whole first string is the answer.

```csharp
public class Solution {
    public string LongestCommonPrefix(string[] strs) {
        for (int i = 0; i < strs[0].Length; i++)
            foreach (var s in strs)
                if (i == s.Length || s[i] != strs[0][i]) return strs[0][..i];
        return strs[0];
    }
}
```

```java
class Solution {
    public String longestCommonPrefix(String[] strs) {
        for (int i = 0; i < strs[0].length(); i++)
            for (String s : strs)
                if (i == s.length() || s.charAt(i) != strs[0].charAt(i)) return strs[0].substring(0, i);
        return strs[0];
    }
}
```

```python
class Solution:
    def longestCommonPrefix(self, strs: List[str]) -> str:
        for i, c in enumerate(strs[0]):
            for s in strs:
                if i == len(s) or s[i] != c:
                    return strs[0][:i]
        return strs[0]
```

```cpp
class Solution {
public:
    string longestCommonPrefix(vector<string>& strs) {
        for (size_t i = 0; i < strs[0].size(); i++)   // column by column
            for (auto& s : strs)
                if (i == s.size() || s[i] != strs[0][i]) return strs[0].substr(0, i);
        return strs[0];
    }
};
```

### Complexity
- **Time:** O(S)
- **Space:** O(1) besides the result

## Approach 3: Trie
### Algorithm
1. Insert every string into a trie (an empty string just marks the root as a word end).
2. From the root, while the node has **exactly one child** and **no word ends here**, step into that child and append its character.

```csharp
public class Solution {
    private class Node { public Node[] Next = new Node[26]; public int Kids; public bool IsWord; }
    public string LongestCommonPrefix(string[] strs) {
        var root = new Node();
        foreach (var s in strs) {
            var cur = root;
            foreach (char ch in s) {
                if (cur.Next[ch - 'a'] == null) { cur.Next[ch - 'a'] = new Node(); cur.Kids++; }
                cur = cur.Next[ch - 'a'];
            }
            cur.IsWord = true;
        }
        var sb = new StringBuilder();
        var node = root;
        while (node.Kids == 1 && !node.IsWord) {
            int c = Array.FindIndex(node.Next, x => x != null);
            sb.Append((char)('a' + c));
            node = node.Next[c];
        }
        return sb.ToString();
    }
}
```

```java
class Solution {
    private static class Node { Node[] next = new Node[26]; int kids; boolean isWord; }
    public String longestCommonPrefix(String[] strs) {
        Node root = new Node();
        for (String s : strs) {
            Node cur = root;
            for (char ch : s.toCharArray()) {
                if (cur.next[ch - 'a'] == null) { cur.next[ch - 'a'] = new Node(); cur.kids++; }
                cur = cur.next[ch - 'a'];
            }
            cur.isWord = true;
        }
        StringBuilder sb = new StringBuilder();
        Node node = root;
        while (node.kids == 1 && !node.isWord) {
            int c = 0;
            while (node.next[c] == null) c++;
            sb.append((char) ('a' + c));
            node = node.next[c];
        }
        return sb.toString();
    }
}
```

```python
class Solution:
    def longestCommonPrefix(self, strs: List[str]) -> str:
        root = {}
        for s in strs:
            cur = root
            for ch in s:
                cur = cur.setdefault(ch, {})
            cur["$"] = True
        out, node = [], root
        while len(node) == 1 and "$" not in node:
            ch = next(iter(node))
            out.append(ch)
            node = node[ch]
        return "".join(out)
```

```cpp
class Solution {
public:
    string longestCommonPrefix(vector<string>& strs) {
        Node* root = new Node();
        for (auto& s : strs) {
            Node* cur = root;
            for (char ch : s) {
                if (!cur->next[ch - 'a']) { cur->next[ch - 'a'] = new Node(); cur->kids++; }
                cur = cur->next[ch - 'a'];
            }
            cur->isWord = true;
        }
        string out;
        Node* node = root;
        while (node->kids == 1 && !node->isWord) {   // walk while there is one way down
            int c = 0;
            while (!node->next[c]) c++;
            out += (char)('a' + c);
            node = node->next[c];
        }
        return out;
    }
private:
    struct Node { Node* next[26] = {}; int kids = 0; bool isWord = false; };
};
```

### Dry run — `["flower","flow","flight"]`
| node | children | word ends? | step |
|------|----------|------------|------|
| root | f | no | take f |
| f | l | no | take l |
| fl | o, i | no | 2 children → stop |

Result: **"fl"**

### Complexity
- **Time:** O(S) to build, O(answer) to walk.
- **Space:** O(S) nodes

## Explain
In an interview, give Approach 2: it's O(S) with no extra memory and is the expected answer. Mention the trie version as the follow-up for "many queries against the same set of strings" — build once, and the common prefix is the single-child chain from the root. Sorting and comparing only the first and last strings is another neat trick.
