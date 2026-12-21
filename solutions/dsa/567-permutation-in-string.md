# 567. Permutation in String
note: Slide a window of length |s1| over s2 and compare 26 letter counts — a match means some rearrangement of s1 appears in s2.
tags: String, Hash Table, Sliding Window, Two Pointers

## Problem
Given two strings `s1` and `s2`, return `true` if `s2` contains some **rearrangement (permutation) of `s1`** as a contiguous substring, and `false` otherwise.

## Examples
**Example 1**
```text
Input:  s1 = "abc", s2 = "xxcabyy"
Output: true
```
"cab" (indexes 2–4) is a rearrangement of "abc".

**Example 2**
```text
Input:  s1 = "ab", s2 = "axxb"
Output: false
```
The a and the b are never next to each other.

**Example 3**
```text
Input:  s1 = "aab", s2 = "baa"
Output: true
```

## Constraints
- 1 ≤ s1.length, s2.length ≤ 10^4
- Both contain only lowercase English letters.

## Hint 1
A permutation of `s1` has the same length as `s1`. Which substrings of `s2` are even worth checking?

## Hint 2
Only the windows of length `|s1|`. Each one is a permutation exactly when its letter counts equal `s1`'s counts (that's the anagram check).

## Hint 3
Slide the window: add the entering letter's count, subtract the leaving letter's count, and compare two `int[26]` arrays at each step.

## Starter
```csharp
public class Solution {
    public bool CheckInclusion(string s1, string s2) {
        
    }
}
```

```java
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        
    }
}
```

```python
class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool checkInclusion(string s1, string s2) {

    }
};
```

## Tests
- `Solution().checkInclusion("abc", "xxcabyy")` => `True`
- `Solution().checkInclusion("ab", "axxb")` => `False`
- `Solution().checkInclusion("aab", "baa")` => `True`
- `Solution().checkInclusion("abcd", "abc")` => `False`
- `Solution().checkInclusion("adc", "dcda")` => `True`

## Understanding
"Contains a permutation" means "contains an anagram", and an anagram has exactly the same length. That fixes the window size, so this is a **fixed-size** window. The state is 26 counts, and comparing two count arrays costs 26 operations, which is still O(1).

## Approach 1: Sort every window
```csharp
public class Solution {
    public bool CheckInclusion(string s1, string s2) {
        string key = string.Concat(s1.OrderBy(c => c));
        for (int i = 0; i + s1.Length <= s2.Length; i++)
            if (string.Concat(s2.Substring(i, s1.Length).OrderBy(c => c)) == key) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        char[] a = s1.toCharArray(); Arrays.sort(a);
        String key = new String(a);
        for (int i = 0; i + s1.length() <= s2.length(); i++) {
            char[] w = s2.substring(i, i + s1.length()).toCharArray(); Arrays.sort(w);
            if (key.equals(new String(w))) return true;
        }
        return false;
    }
}
```

```python
class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        key, m = sorted(s1), len(s1)
        return any(sorted(s2[i:i + m]) == key for i in range(len(s2) - m + 1))
```

```cpp
class Solution {
public:
    bool checkInclusion(string s1, string s2) {
        string key = s1;
        sort(key.begin(), key.end());
        for (size_t i = 0; i + s1.size() <= s2.size(); i++) {
            string w = s2.substr(i, s1.size());
            sort(w.begin(), w.end());
            if (w == key) return true;
        }
        return false;
    }
};
```

### Complexity
- **Time:** O(n · m log m)
- **Space:** O(m)

## Approach 2: Sliding count window
### Algorithm
1. If `|s1| > |s2|`, return false.
2. `need[26]` holds the counts of `s1`; `win[26]` holds the counts of the current window of `s2`.
3. For each `r` in `s2`: `win[s2[r]]++`; if `r ≥ m`, then `win[s2[r − m]]--`. If `r ≥ m − 1` and `win == need`, return true.

```csharp
public class Solution {
    public bool CheckInclusion(string s1, string s2) {
        int m = s1.Length;
        if (m > s2.Length) return false;
        int[] need = new int[26], win = new int[26];
        foreach (char c in s1) need[c - 'a']++;
        for (int r = 0; r < s2.Length; r++) {
            win[s2[r] - 'a']++;
            if (r >= m) win[s2[r - m] - 'a']--;
            if (r >= m - 1 && need.AsSpan().SequenceEqual(win)) return true;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        int m = s1.length();
        if (m > s2.length()) return false;
        int[] need = new int[26], win = new int[26];
        for (char c : s1.toCharArray()) need[c - 'a']++;
        for (int r = 0; r < s2.length(); r++) {
            win[s2.charAt(r) - 'a']++;
            if (r >= m) win[s2.charAt(r - m) - 'a']--;
            if (r >= m - 1 && Arrays.equals(need, win)) return true;
        }
        return false;
    }
}
```

```python
class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        m = len(s1)
        if m > len(s2):
            return False
        need, win = [0] * 26, [0] * 26
        for c in s1:
            need[ord(c) - 97] += 1
        for r, c in enumerate(s2):
            win[ord(c) - 97] += 1
            if r >= m:
                win[ord(s2[r - m]) - 97] -= 1
            if r >= m - 1 and win == need:
                return True
        return False
```

```cpp
class Solution {
public:
    bool checkInclusion(string s1, string s2) {
        int m = s1.size();
        if (m > (int)s2.size()) return false;
        array<int, 26> need{}, win{};
        for (char c : s1) need[c - 'a']++;
        for (int r = 0; r < (int)s2.size(); r++) {
            win[s2[r] - 'a']++;
            if (r >= m) win[s2[r - m] - 'a']--;
            if (r >= m - 1 && need == win) return true;   // std::array compares element by element
        }
        return false;
    }
};
```

### Dry run — `s1 = "abc"`, `s2 = "xxcabyy"` (m = 3)
| r | window | counts match? |
|---|--------|---------------|
| 2 | xxc | no |
| 3 | xca | no |
| 4 | cab | **yes → true** |

### Complexity
- **Time:** O(26 · n) = O(n)
- **Space:** O(1)

## Explain
Approach 2 is the standard answer. To drop the factor of 26, keep a `matches` counter: the number of letters (out of 26) whose counts are equal right now. Update it only for the letter entering and the letter leaving, and stop when `matches == 26`. The next problem, *Find All Anagrams in a String*, is this same window, collecting every match instead of stopping at the first.
