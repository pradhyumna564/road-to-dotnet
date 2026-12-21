# 49. Group Anagrams
note: Give every word a key that's identical for all its anagrams (sorted letters, or 26 letter counts) and bucket words by that key.
tags: Array, Hash Table, String, Sorting

## Problem
Given an array of strings `strs`, put the words into groups so that each group contains exactly the words that are anagrams of one another (same letters, same counts). Return the groups in any order; the words inside a group can be in any order too.

## Examples
**Example 1**
```text
Input:  strs = ["stop", "pots", "tops", "cat", "act", "dog"]
Output: [["stop", "pots", "tops"], ["cat", "act"], ["dog"]]
```

**Example 2**
```text
Input:  strs = [""]
Output: [[""]]
```

**Example 3**
```text
Input:  strs = ["ab", "ba", "abb"]
Output: [["ab", "ba"], ["abb"]]
```

## Constraints
- 1 ≤ strs.length ≤ 10^4
- 0 ≤ strs[i].length ≤ 100
- Words contain only lowercase English letters.

## Hint 1
Comparing every pair of words with an anagram check is O(n²) checks. Can you give each word a **label** instead?

## Hint 2
You want a label that's the same for `"stop"` and `"pots"` and different for `"stops"`. What do you get when you sort the letters?

## Hint 3
Use a map from label to list of words. The label can be the sorted word, or the 26 letter counts joined into a string (which avoids sorting).

## Starter
```csharp
public class Solution {
    public IList<IList<string>> GroupAnagrams(string[] strs) {
        
    }
}
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        
    }
}
```

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {

    }
};
```

## Tests
- `sorted(sorted(g) for g in Solution().groupAnagrams(["stop", "pots", "tops", "cat", "act", "dog"]))` => `[["act", "cat"], ["dog"], ["pots", "stop", "tops"]]`
- `Solution().groupAnagrams([""])` => `[[""]]`
- `sorted(sorted(g) for g in Solution().groupAnagrams(["ab", "ba", "abb"]))` => `[["ab", "ba"], ["abb"]]`
- `sorted(sorted(g) for g in Solution().groupAnagrams(["a", "b", "a"]))` => `[["a", "a"], ["b"]]`

## Understanding
This is *Valid Anagram* scaled up. Rather than comparing words with each other, turn each word into a **canonical key** that only its anagrams share, then let a hash map do the grouping. The whole problem comes down to choosing the key.

## Approach 1: Compare against each group
### Intuition
Keep a list of groups. For each word, run an anagram check against the first word of every group; join the first match or start a new group.

```csharp
public class Solution {
    public IList<IList<string>> GroupAnagrams(string[] strs) {
        var groups = new List<IList<string>>();
        foreach (string w in strs) {
            var g = groups.FirstOrDefault(x => Same(x[0], w));
            if (g != null) g.Add(w); else groups.Add(new List<string> { w });
        }
        return groups;
    }
    private static bool Same(string a, string b) {
        if (a.Length != b.Length) return false;
        var c = new int[26];
        for (int i = 0; i < a.Length; i++) { c[a[i] - 'a']++; c[b[i] - 'a']--; }
        return c.All(x => x == 0);
    }
}
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        List<List<String>> groups = new ArrayList<>();
        outer:
        for (String w : strs) {
            for (List<String> g : groups) if (same(g.get(0), w)) { g.add(w); continue outer; }
            groups.add(new ArrayList<>(List.of(w)));
        }
        return groups;
    }
    private boolean same(String a, String b) {
        if (a.length() != b.length()) return false;
        int[] c = new int[26];
        for (int i = 0; i < a.length(); i++) { c[a.charAt(i) - 'a']++; c[b.charAt(i) - 'a']--; }
        for (int x : c) if (x != 0) return false;
        return true;
    }
}
```

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = []
        for w in strs:
            for g in groups:
                if Counter(g[0]) == Counter(w):
                    g.append(w)
                    break
            else:
                groups.append([w])
        return groups
```

```cpp
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        vector<vector<string>> groups;
        for (const string& w : strs) {
            bool placed = false;
            for (auto& g : groups)
                if (same(g[0], w)) { g.push_back(w); placed = true; break; }
            if (!placed) groups.push_back({w});
        }
        return groups;
    }
private:
    bool same(const string& a, const string& b) {
        if (a.size() != b.size()) return false;
        int c[26] = {};
        for (size_t i = 0; i < a.size(); i++) { c[a[i] - 'a']++; c[b[i] - 'a']--; }
        for (int x : c) if (x != 0) return false;
        return true;
    }
};
```

### Complexity
- **Time:** O(n · g · k), where g is the number of groups and k the word length. That's O(n² · k) when most words are unique.
- **Space:** O(n · k)

## Approach 2: Sorted word as the key
### Intuition
All anagrams of a word sort to the same string: `"stop"`, `"pots"` and `"tops"` all become `"opst"`. Use that sorted string as a dictionary key.

```csharp
public class Solution {
    public IList<IList<string>> GroupAnagrams(string[] strs) {
        var groups = new Dictionary<string, IList<string>>();
        foreach (string w in strs) {
            char[] k = w.ToCharArray(); Array.Sort(k);
            string key = new string(k);
            if (!groups.TryGetValue(key, out var list)) groups[key] = list = new List<string>();
            list.Add(w);
        }
        return groups.Values.ToList();
    }
}
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : strs) {
            char[] k = w.toCharArray(); Arrays.sort(k);
            groups.computeIfAbsent(new String(k), x -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(groups.values());
    }
}
```

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = defaultdict(list)
        for w in strs:
            groups["".join(sorted(w))].append(w)
        return list(groups.values())
```

```cpp
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (const string& w : strs) {
            string key = w;
            sort(key.begin(), key.end());
            groups[key].push_back(w);
        }
        vector<vector<string>> res;
        for (auto& [key, g] : groups) res.push_back(g);
        return res;
    }
};
```

### Complexity
- **Time:** O(n · k log k)
- **Space:** O(n · k)

## Approach 3: Letter counts as the key
### Intuition
Sorting each word costs k log k. Counting its letters costs only k. Turn the 26 counts into a key, such as `"1#0#0#…"` or a tuple in Python. Anagrams have identical counts, so they get identical keys.

### Algorithm
1. For each word, build `count[26]`.
2. Key = the counts joined with a separator (the separator stops `[1, 11]` and `[11, 1]` from colliding).
3. Append the word to `groups[key]`; return all the groups.

```csharp
public class Solution {
    public IList<IList<string>> GroupAnagrams(string[] strs) {
        var groups = new Dictionary<string, IList<string>>();
        foreach (string w in strs) {
            var count = new int[26];
            foreach (char c in w) count[c - 'a']++;
            string key = string.Join('#', count);
            if (!groups.TryGetValue(key, out var list)) groups[key] = list = new List<string>();
            list.Add(w);
        }
        return groups.Values.ToList();
    }
}
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : strs) {
            int[] count = new int[26];
            for (char c : w.toCharArray()) count[c - 'a']++;
            groups.computeIfAbsent(Arrays.toString(count), x -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(groups.values());
    }
}
```

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = defaultdict(list)
        for w in strs:
            count = [0] * 26
            for c in w:
                count[ord(c) - 97] += 1
            groups[tuple(count)].append(w)
        return list(groups.values())
```

```cpp
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (const string& w : strs) {
            string key(26, 0);                         // 26 counts packed into a string
            for (char c : w) key[c - 'a']++;
            groups[key].push_back(w);
        }
        vector<vector<string>> res;
        for (auto& [key, g] : groups) res.push_back(g);
        return res;
    }
};
```

### Dry run — `["ab", "ba", "abb"]`
| word | counts (a, b) | key | groups |
|------|---------------|-----|--------|
| ab | 1, 1 | 1#1#0… | {k1: [ab]} |
| ba | 1, 1 | 1#1#0… | {k1: [ab, ba]} |
| abb | 1, 2 | 1#2#0… | {k1: [ab, ba], k2: [abb]} |

### Complexity
- **Time:** O(n · k) — plus O(26) per word to build the key.
- **Space:** O(n · k)

## Explain
Approach 2 is what most people write, and it's perfectly fine in interviews. Approach 3 is the asymptotically better answer when words are long. The transferable lesson is the **canonical key**. Whenever you need to group things that are "the same up to X", design a key that erases X.
