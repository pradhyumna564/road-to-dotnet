# 205. Isomorphic Strings
note: A valid letter mapping must be one-to-one in both directions — keep two maps (s→t and t→s) and reject any conflict.
tags: String, Hash Table

## Problem
Two strings `s` and `t` of equal length are **isomorphic** if you can replace characters of `s` to turn it into `t`, following these rules:

- every occurrence of a character must be replaced by the **same** character, and
- two **different** characters may not be replaced by the same character.

A character may map to itself. Return `true` if `s` and `t` are isomorphic.

## Examples
**Example 1**
```text
Input:  s = "add", t = "egg"
Output: true
```
a → e, d → g.

**Example 2**
```text
Input:  s = "abc", t = "xyx"
Output: false
```
a and c would both have to map to x, which breaks the second rule.

**Example 3**
```text
Input:  s = "moon", t = "kiwi"
Output: false
```
o would have to map to i and to w, which breaks the first rule.

## Constraints
- 1 ≤ s.length ≤ 5 × 10^4
- t.length == s.length
- `s` and `t` contain any valid ASCII characters.

## Hint 1
Walk both strings together. At position `i`, which character does `s[i]` have to become?

## Hint 2
Record each mapping `s[i] → t[i]` the first time you see it. A later position that disagrees means the strings aren't isomorphic.

## Hint 3
That only enforces the first rule. "abc" vs "xyx" passes it, since a→x, b→y, c→x never conflict. Keep a second map `t[i] → s[i]` to enforce the second rule.

## Starter
```csharp
public class Solution {
    public bool IsIsomorphic(string s, string t) {
        
    }
}
```

```java
class Solution {
    public boolean isIsomorphic(String s, String t) {
        
    }
}
```

```python
class Solution:
    def isIsomorphic(self, s: str, t: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isIsomorphic(string s, string t) {

    }
};
```

## Tests
- `Solution().isIsomorphic("add", "egg")` => `True`
- `Solution().isIsomorphic("abc", "xyx")` => `False`
- `Solution().isIsomorphic("moon", "kiwi")` => `False`
- `Solution().isIsomorphic("paper", "title")` => `True`
- `Solution().isIsomorphic("ab", "aa")` => `False`
- `Solution().isIsomorphic("a1", "1a")` => `True`

## Understanding
You're checking that the character mapping is a **bijection**: one-to-one and onto. Most wrong answers check only one direction. A single map `s → t` accepts `"ab"` vs `"aa"` (a→a, b→a), but two different letters can't share a target.

## Approach 1: Compare "first occurrence" patterns
### Intuition
Replace each character by the index where it first appears: `"paper"` → `[0,1,0,3,4]` and `"title"` → `[0,1,0,3,4]`. Two strings are isomorphic exactly when these patterns match. It's correct and quite elegant, but computing `IndexOf` repeatedly costs O(n²) in a plain implementation.

```csharp
public class Solution {
    public bool IsIsomorphic(string s, string t) {
        for (int i = 0; i < s.Length; i++)
            if (s.IndexOf(s[i]) != t.IndexOf(t[i])) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean isIsomorphic(String s, String t) {
        for (int i = 0; i < s.length(); i++)
            if (s.indexOf(s.charAt(i)) != t.indexOf(t.charAt(i))) return false;
        return true;
    }
}
```

```python
class Solution:
    def isIsomorphic(self, s: str, t: str) -> bool:
        return [s.index(c) for c in s] == [t.index(c) for c in t]
```

```cpp
class Solution {
public:
    bool isIsomorphic(string s, string t) {
        for (size_t i = 0; i < s.size(); i++)
            if (s.find(s[i]) != t.find(t[i])) return false;   // first places must line up
        return true;
    }
};
```

### Complexity
- **Time:** O(n²) — each `IndexOf` scans from the start.
- **Space:** O(1) (O(n) for the Python lists).

## Approach 2: Two maps
### Intuition
Enforce both rules directly. `st` remembers what each `s` character maps to, and `ts` remembers which `s` character claimed each `t` character. At each position, both maps must either be empty for these characters or agree with the current pair.

### Algorithm
For each `i` with `a = s[i]`, `b = t[i]`:
1. If `a` is in `st` and `st[a] != b`, return `false`.
2. If `b` is in `ts` and `ts[b] != a`, return `false`.
3. Set `st[a] = b` and `ts[b] = a`.

Return `true`.

```csharp
public class Solution {
    public bool IsIsomorphic(string s, string t) {
        var st = new Dictionary<char, char>(); var ts = new Dictionary<char, char>();
        for (int i = 0; i < s.Length; i++) {
            char a = s[i], b = t[i];
            if (st.TryGetValue(a, out char x) && x != b) return false;
            if (ts.TryGetValue(b, out char y) && y != a) return false;
            st[a] = b; ts[b] = a;
        }
        return true;
    }
}
```

```java
class Solution {
    public boolean isIsomorphic(String s, String t) {
        Map<Character, Character> st = new HashMap<>(), ts = new HashMap<>();
        for (int i = 0; i < s.length(); i++) {
            char a = s.charAt(i), b = t.charAt(i);
            if (st.containsKey(a) && st.get(a) != b) return false;
            if (ts.containsKey(b) && ts.get(b) != a) return false;
            st.put(a, b); ts.put(b, a);
        }
        return true;
    }
}
```

```python
class Solution:
    def isIsomorphic(self, s: str, t: str) -> bool:
        st, ts = {}, {}
        for a, b in zip(s, t):
            if st.get(a, b) != b or ts.get(b, a) != a:
                return False
            st[a], ts[b] = b, a
        return True
```

```cpp
class Solution {
public:
    bool isIsomorphic(string s, string t) {
        unordered_map<char, char> st, ts;
        for (size_t i = 0; i < s.size(); i++) {
            char a = s[i], b = t[i];
            if (st.count(a) && st[a] != b) return false;
            if (ts.count(b) && ts[b] != a) return false;
            st[a] = b; ts[b] = a;
        }
        return true;
    }
};
```

### Dry run — `s = "abc"`, `t = "xyx"`
| i | pair | st | ts | result |
|---|------|----|----|--------|
| 0 | a, x | {a:x} | {x:a} | ok |
| 1 | b, y | {a:x, b:y} | {x:a, y:b} | ok |
| 2 | c, x | — | ts[x] = a ≠ c | **false** |

### Complexity
- **Time:** O(n)
- **Space:** O(1) — at most 128 ASCII keys in each map. Arrays of size 256 work just as well.

## Explain
Approach 2 is the standard answer. Being able to say "the mapping must be a bijection, so I check both directions" is the insight interviewers look for. The same two-map idea solves *Word Pattern* (LeetCode 290), where one side is words instead of characters.
