# 680. Valid Palindrome II
note: Walk in from both ends; at the first mismatch you get one deletion — try skipping the left char or the right char and check the rest.
tags: Two Pointers, String, Greedy

## Problem
Given a string `s` of lowercase letters, return `true` if you can make it a palindrome by deleting **at most one** character. Deleting nothing is allowed too.

## Examples
**Example 1**
```text
Input:  s = "level"
Output: true
```
Already a palindrome; no deletion needed.

**Example 2**
```text
Input:  s = "radkar"
Output: true
```
Delete the `k` to get `radar`.

**Example 3**
```text
Input:  s = "abcd"
Output: false
```
Removing any single letter still leaves a non-palindrome.

## Constraints
- 1 ≤ s.length ≤ 10^5
- `s` contains only lowercase English letters.

## Hint 1
Check from both ends like a normal palindrome. Nothing interesting happens until the first mismatch.

## Hint 2
At a mismatch between `s[l]` and `s[r]`, one of those two characters has to be the one you delete. You don't know which one.

## Hint 3
Try both: is `s[l+1..r]` a palindrome, or is `s[l..r-1]`? Each check is a plain two-pointer scan with no deletions left.

## Starter
```csharp
public class Solution {
    public bool ValidPalindrome(string s) {
        
    }
}
```

```java
class Solution {
    public boolean validPalindrome(String s) {
        
    }
}
```

```python
class Solution:
    def validPalindrome(self, s: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool validPalindrome(string s) {

    }
};
```

## Tests
- `Solution().validPalindrome("level")` => `True`
- `Solution().validPalindrome("radkar")` => `True`
- `Solution().validPalindrome("abcd")` => `False`
- `Solution().validPalindrome("abca")` => `True`
- `Solution().validPalindrome("eeccccbebaeeabebccceea")` => `False`
- `Solution().validPalindrome("a")` => `True`

## Understanding
Without the deletion this is a basic palindrome check. The deletion only matters at the **first** pair that doesn't match: every pair outside it already matched. So the question becomes whether the middle part is a palindrome after dropping one of the two mismatching characters. You might be tempted to guess which side to drop by peeking at the next character. Don't — the test `"eeccccbebaeeabebccceea"` breaks that kind of guess. Just try both.

## Approach 1: Try every deletion
### Intuition
Delete each index in turn (and also try deleting nothing) and check whether the result is a palindrome.

```csharp
public class Solution {
    public bool ValidPalindrome(string s) {
        if (IsPal(s)) return true;
        for (int i = 0; i < s.Length; i++)
            if (IsPal(s.Remove(i, 1))) return true;
        return false;
    }
    private bool IsPal(string t) {
        for (int l = 0, r = t.Length - 1; l < r; l++, r--) if (t[l] != t[r]) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean validPalindrome(String s) {
        if (isPal(s)) return true;
        for (int i = 0; i < s.length(); i++)
            if (isPal(s.substring(0, i) + s.substring(i + 1))) return true;
        return false;
    }
    private boolean isPal(String t) {
        for (int l = 0, r = t.length() - 1; l < r; l++, r--) if (t.charAt(l) != t.charAt(r)) return false;
        return true;
    }
}
```

```python
class Solution:
    def validPalindrome(self, s: str) -> bool:
        if s == s[::-1]:
            return True
        for i in range(len(s)):
            t = s[:i] + s[i + 1:]
            if t == t[::-1]:
                return True
        return False
```

```cpp
class Solution {
public:
    bool validPalindrome(string s) {
        if (isPal(s)) return true;
        for (size_t i = 0; i < s.size(); i++)
            if (isPal(s.substr(0, i) + s.substr(i + 1))) return true;
        return false;
    }
private:
    bool isPal(const string& t) {
        for (int l = 0, r = (int)t.size() - 1; l < r; l++, r--) if (t[l] != t[r]) return false;
        return true;
    }
};
```

### Complexity
- **Time:** O(n²) — n deletions, each followed by an O(n) check. Too slow for n = 10^5.
- **Space:** O(n) per candidate string.

## Approach 2: Two pointers with one skip
### Intuition
Move `l` and `r` inward while the characters match. At the first mismatch, the deleted character must be `s[l]` or `s[r]`. Check whether `s[l+1..r]` or `s[l..r-1]` is a palindrome. Each check is O(n), and it happens at most once.

### Algorithm
1. `l = 0`, `r = n - 1`.
2. While `l < r` and `s[l] == s[r]`: `l++`, `r--`.
3. If `l >= r` → `true`.
4. Return `isPal(l + 1, r) || isPal(l, r - 1)`.

```csharp
public class Solution {
    public bool ValidPalindrome(string s) {
        int l = 0, r = s.Length - 1;
        while (l < r && s[l] == s[r]) { l++; r--; }
        return l >= r || IsPal(s, l + 1, r) || IsPal(s, l, r - 1);
    }
    private bool IsPal(string s, int l, int r) {
        while (l < r) if (s[l++] != s[r--]) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean validPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r && s.charAt(l) == s.charAt(r)) { l++; r--; }
        return l >= r || isPal(s, l + 1, r) || isPal(s, l, r - 1);
    }
    private boolean isPal(String s, int l, int r) {
        while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
        return true;
    }
}
```

```python
class Solution:
    def validPalindrome(self, s: str) -> bool:
        def is_pal(l: int, r: int) -> bool:
            while l < r:
                if s[l] != s[r]:
                    return False
                l, r = l + 1, r - 1
            return True

        l, r = 0, len(s) - 1
        while l < r and s[l] == s[r]:
            l, r = l + 1, r - 1
        return l >= r or is_pal(l + 1, r) or is_pal(l, r - 1)
```

```cpp
class Solution {
public:
    bool validPalindrome(string s) {
        int l = 0, r = (int)s.size() - 1;
        while (l < r && s[l] == s[r]) { l++; r--; }
        return l >= r || isPal(s, l + 1, r) || isPal(s, l, r - 1);   // skip one side or the other
    }
private:
    bool isPal(const string& s, int l, int r) {
        while (l < r) if (s[l++] != s[r--]) return false;
        return true;
    }
};
```

### Dry run — `s = "radkar"`
| l | r | s[l] | s[r] | action |
|---|---|------|------|--------|
| 0 | 5 | r | r | match → 1, 4 |
| 1 | 4 | a | a | match → 2, 3 |
| 2 | 3 | d | k | mismatch → try `s[3..3]` = "k" ✓ palindrome → **true** |

### Complexity
- **Time:** O(n) — the outer scan plus at most two inner scans, each O(n).
- **Space:** O(1).

## Explain
Approach 2 is optimal. The key point is that only the **first** mismatch matters, and it leaves exactly two options. If the problem allowed *k* deletions, this branching would blow up. You'd then switch to DP: find the longest palindromic subsequence and check that `n - LPS ≤ k`.
