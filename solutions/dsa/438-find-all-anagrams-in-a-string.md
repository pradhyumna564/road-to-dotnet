# 438. Find All Anagrams in a String
note: Fixed window of length |p| over s; whenever the 26 letter counts match p's, record the window's start index.
tags: String, Hash Table, Sliding Window

## Problem
Given two strings `s` and `p`, return the start index of every substring of `s` that is an **anagram of `p`**, meaning the same letters with the same counts, in any order. You may return the indexes in any order.

## Examples
**Example 1**
```text
Input:  s = "cbaebabacd", p = "abc"
Output: [0, 6]
```
"cba" starts at 0 and "bac" starts at 6.

**Example 2**
```text
Input:  s = "abab", p = "ab"
Output: [0, 1, 2]
```
"ab", "ba" and "ab". Windows can overlap.

**Example 3**
```text
Input:  s = "a", p = "ab"
Output: []
```
`p` is longer than `s`, so no window fits.

## Constraints
- 1 ≤ s.length, p.length ≤ 3 × 10^4
- Both contain only lowercase English letters.

## Hint 1
Every anagram of `p` has length `|p|`. How many windows of that length does `s` have?

## Hint 2
Compare letter counts, not sorted strings. When the window moves one step, only two counts change.

## Hint 3
Keep `need[26]` for `p` and `win[26]` for the window. Add `s[r]`, remove `s[r − m]` once `r ≥ m`, and when `r ≥ m − 1` and the arrays match, record `r − m + 1`.

## Starter
```csharp
public class Solution {
    public IList<int> FindAnagrams(string s, string p) {
        
    }
}
```

```java
class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        
    }
}
```

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> findAnagrams(string s, string p) {

    }
};
```

## Tests
- `sorted(Solution().findAnagrams("cbaebabacd", "abc"))` => `[0, 6]`
- `sorted(Solution().findAnagrams("abab", "ab"))` => `[0, 1, 2]`
- `Solution().findAnagrams("a", "ab")` => `[]`
- `sorted(Solution().findAnagrams("aaaa", "aa"))` => `[0, 1, 2]`
- `Solution().findAnagrams("xyz", "abc")` => `[]`

## Understanding
This is *Permutation in String* with one change: don't stop at the first match, collect every start index. Two traps: windows overlap (so the step is 1, not `|p|`), and when `|p| > |s|` the answer is simply empty.

## Approach 1: Sort every window
```csharp
public class Solution {
    public IList<int> FindAnagrams(string s, string p) {
        var res = new List<int>();
        string key = string.Concat(p.OrderBy(c => c));
        for (int i = 0; i + p.Length <= s.Length; i++)
            if (string.Concat(s.Substring(i, p.Length).OrderBy(c => c)) == key) res.Add(i);
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        List<Integer> res = new ArrayList<>();
        char[] a = p.toCharArray(); Arrays.sort(a);
        String key = new String(a);
        for (int i = 0; i + p.length() <= s.length(); i++) {
            char[] w = s.substring(i, i + p.length()).toCharArray(); Arrays.sort(w);
            if (key.equals(new String(w))) res.add(i);
        }
        return res;
    }
}
```

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> List[int]:
        key, m = sorted(p), len(p)
        return [i for i in range(len(s) - m + 1) if sorted(s[i:i + m]) == key]
```

```cpp
class Solution {
public:
    vector<int> findAnagrams(string s, string p) {
        vector<int> res;
        string key = p;
        sort(key.begin(), key.end());
        for (size_t i = 0; i + p.size() <= s.size(); i++) {
            string w = s.substr(i, p.size());
            sort(w.begin(), w.end());
            if (w == key) res.push_back(i);
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(n · m log m)
- **Space:** O(m)

## Approach 2: Sliding count window
### Algorithm
1. If `m = |p| > |s|`, return `[]`.
2. Fill `need[26]` from `p`.
3. For each `r`: `win[s[r]]++`; if `r ≥ m`, `win[s[r − m]]--`; if `r ≥ m − 1` and `win == need`, add `r − m + 1`.

```csharp
public class Solution {
    public IList<int> FindAnagrams(string s, string p) {
        var res = new List<int>();
        int m = p.Length;
        if (m > s.Length) return res;
        int[] need = new int[26], win = new int[26];
        foreach (char c in p) need[c - 'a']++;
        for (int r = 0; r < s.Length; r++) {
            win[s[r] - 'a']++;
            if (r >= m) win[s[r - m] - 'a']--;
            if (r >= m - 1 && need.AsSpan().SequenceEqual(win)) res.Add(r - m + 1);
        }
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        List<Integer> res = new ArrayList<>();
        int m = p.length();
        if (m > s.length()) return res;
        int[] need = new int[26], win = new int[26];
        for (char c : p.toCharArray()) need[c - 'a']++;
        for (int r = 0; r < s.length(); r++) {
            win[s.charAt(r) - 'a']++;
            if (r >= m) win[s.charAt(r - m) - 'a']--;
            if (r >= m - 1 && Arrays.equals(need, win)) res.add(r - m + 1);
        }
        return res;
    }
}
```

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> List[int]:
        m, res = len(p), []
        if m > len(s):
            return res
        need, win = [0] * 26, [0] * 26
        for c in p:
            need[ord(c) - 97] += 1
        for r, c in enumerate(s):
            win[ord(c) - 97] += 1
            if r >= m:
                win[ord(s[r - m]) - 97] -= 1
            if r >= m - 1 and win == need:
                res.append(r - m + 1)
        return res
```

```cpp
class Solution {
public:
    vector<int> findAnagrams(string s, string p) {
        vector<int> res;
        int m = p.size();
        if (m > (int)s.size()) return res;
        array<int, 26> need{}, win{};
        for (char c : p) need[c - 'a']++;
        for (int r = 0; r < (int)s.size(); r++) {
            win[s[r] - 'a']++;
            if (r >= m) win[s[r - m] - 'a']--;
            if (r >= m - 1 && need == win) res.push_back(r - m + 1);
        }
        return res;
    }
};
```

### Dry run — `s = "abab"`, `p = "ab"` (m = 2)
| r | window | match? | result |
|---|--------|--------|--------|
| 1 | ab | yes | [0] |
| 2 | ba | yes | [0, 1] |
| 3 | ab | yes | [0, 1, 2] |

### Complexity
- **Time:** O(26 · n) = O(n)
- **Space:** O(1) besides the output

## Explain
Give Approach 2. If asked to remove the 26-step comparison, keep a `matches` count of letters whose counts agree and update it only for the entering and leaving letters. This is the fixed-size twin of *Minimum Window Substring*, where the window size isn't known in advance.
