# 242. Valid Anagram
note: Two strings are anagrams exactly when every letter count matches — count up for one, down for the other, and check for all zeros.
tags: String, Hash Table, Sorting

## Problem
Given two strings `s` and `t`, return `true` if `t` is an **anagram** of `s`: it uses exactly the same letters, each the same number of times, possibly in a different order. Otherwise return `false`.

## Examples
**Example 1**
```text
Input:  s = "listen", t = "silent"
Output: true
```

**Example 2**
```text
Input:  s = "apple", t = "paper"
Output: false
```
`apple` has two p's and an l; `paper` has two p's but an r and no l.

**Example 3**
```text
Input:  s = "ab", t = "abb"
Output: false
```
Different lengths can never be anagrams.

## Constraints
- 1 ≤ s.length, t.length ≤ 5 × 10^4
- `s` and `t` contain only lowercase English letters.

## Follow-up
What would you change if the strings could contain any Unicode characters?

## Hint 1
What do two anagrams have in common, no matter how the letters are arranged?

## Hint 2
Sorting both strings gives a quick answer. Can you avoid the O(n log n) sort?

## Hint 3
Use 26 counters: add 1 for each letter of `s` and subtract 1 for each letter of `t`. They're anagrams exactly when every counter ends at 0.

## Starter
```csharp
public class Solution {
    public bool IsAnagram(string s, string t) {
        
    }
}
```

```java
class Solution {
    public boolean isAnagram(String s, String t) {
        
    }
}
```

```python
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isAnagram(string s, string t) {

    }
};
```

## Tests
- `Solution().isAnagram("listen", "silent")` => `True`
- `Solution().isAnagram("apple", "paper")` => `False`
- `Solution().isAnagram("ab", "abb")` => `False`
- `Solution().isAnagram("a", "a")` => `True`
- `Solution().isAnagram("aacc", "ccac")` => `False`

## Understanding
Order doesn't matter, only the **multiset** of letters does. So you need a form of each string that ignores order: either the sorted string or the letter counts. `"aacc"` vs `"ccac"` is the trap: both use the letters a and c, but in different amounts.

## Approach 1: Sort both strings
### Intuition
Anagrams become identical strings once their letters are sorted.

```csharp
public class Solution {
    public bool IsAnagram(string s, string t) {
        if (s.Length != t.Length) return false;
        var a = s.ToCharArray(); var b = t.ToCharArray();
        Array.Sort(a); Array.Sort(b);
        return a.SequenceEqual(b);
    }
}
```

```java
class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        char[] a = s.toCharArray(), b = t.toCharArray();
        Arrays.sort(a); Arrays.sort(b);
        return Arrays.equals(a, b);
    }
}
```

```python
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return sorted(s) == sorted(t)
```

```cpp
class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;
        sort(s.begin(), s.end());
        sort(t.begin(), t.end());
        return s == t;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n) for the character arrays.

## Approach 2: Count letters
### Intuition
With only 26 possible letters, an `int[26]` makes a perfect hash table. Add 1 for each letter of `s` and subtract 1 for each letter of `t`. Any counter that isn't zero means one string has more of that letter than the other.

### Algorithm
1. If the lengths differ, return `false`.
2. `count[26]`: for each `i`, do `count[s[i]-'a']++` and `count[t[i]-'a']--`.
3. Return `true` if every count is 0.

```csharp
public class Solution {
    public bool IsAnagram(string s, string t) {
        if (s.Length != t.Length) return false;
        var count = new int[26];
        for (int i = 0; i < s.Length; i++) { count[s[i] - 'a']++; count[t[i] - 'a']--; }
        foreach (int c in count) if (c != 0) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) { count[s.charAt(i) - 'a']++; count[t.charAt(i) - 'a']--; }
        for (int c : count) if (c != 0) return false;
        return true;
    }
}
```

```python
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        if len(s) != len(t):
            return False
        count = [0] * 26
        for a, b in zip(s, t):
            count[ord(a) - 97] += 1
            count[ord(b) - 97] -= 1
        return all(c == 0 for c in count)
```

```cpp
class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;
        int count[26] = {};
        for (size_t i = 0; i < s.size(); i++) { count[s[i] - 'a']++; count[t[i] - 'a']--; }
        for (int c : count) if (c != 0) return false;
        return true;
    }
};
```

### Dry run — `s = "aacc"`, `t = "ccac"`
| step | a | c | note |
|------|---|---|------|
| after s | +2 | +2 | |
| after t | 2 − 1 = 1 | 2 − 3 = −1 | not all zero → **false** |

### Complexity
- **Time:** O(n)
- **Space:** O(1) — always 26 counters.

## Explain
Approach 2 is optimal. For the Unicode follow-up, use a `Dictionary<char,int>` / `HashMap` / `Counter` instead of the fixed array. In Python, `Counter(s) == Counter(t)` is the idiomatic one-liner. In C#, be aware that a `char` is a UTF-16 unit, so characters such as emoji take two `char`s. If that matters, compare text elements instead.
