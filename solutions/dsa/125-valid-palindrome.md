# 125. Valid Palindrome
note: Compare characters from both ends, skipping anything that isn't a letter or digit — no need to build a cleaned copy.
tags: Two Pointers, String

## Problem
You are given a string `s`. Decide whether it reads the same forwards and backwards **after** you:

1. ignore every character that is not a letter or a digit (spaces, commas, colons, …), and
2. treat upper-case and lower-case letters as equal.

Return `true` if it does, otherwise `false`. An empty string (or one with no letters/digits at all) counts as a palindrome.

## Examples
**Example 1**
```text
Input:  s = "Was it a car or a cat I saw?"
Output: true
```
Keeping only letters and lower-casing gives `wasitacaroracatisaw`, which is the same reversed.

**Example 2**
```text
Input:  s = "race a car"
Output: false
```
Cleaned, it is `raceacar`; reversed it is `racaecar` — different.

**Example 3**
```text
Input:  s = " .,"
Output: true
```
Nothing is left after removing punctuation and spaces, and an empty string is a palindrome.

## Constraints
- 1 ≤ s.length ≤ 2 × 10^5
- `s` contains only printable ASCII characters.

## Hint 1
Forget the punctuation for a moment: how would you check "abcba" without reversing it? Compare which pairs of positions?

## Hint 2
Put one index at the start and one at the end, and walk them toward each other comparing as you go.

## Hint 3
When either index points at a character that isn't a letter or digit, move just that index and compare again. Lower-case both sides before comparing.

## Starter
```csharp
public class Solution {
    public bool IsPalindrome(string s) {
        
    }
}
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        
    }
}
```

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isPalindrome(string s) {

    }
};
```

## Tests
- `Solution().isPalindrome("Was it a car or a cat I saw?")` => `True`
- `Solution().isPalindrome("race a car")` => `False`
- `Solution().isPalindrome(" .,")` => `True`
- `Solution().isPalindrome("0P")` => `False`
- `Solution().isPalindrome("ab_a")` => `True`

## Understanding
Two things make this harder than "is the string equal to its reverse": junk characters must be ignored, and case must be ignored. The plain way is to clean the string first. The better way does the cleaning on the fly while comparing from both ends, so it needs no extra memory.

Watch the edge case `"0P"`: `0` and `p` are different characters, so it's `false`. Only letters get lower-cased; digits stay as they are.

## Approach 1: Clean, then reverse
### Intuition
Build a new string with just the lower-cased letters and digits, then compare it with its reverse.

### Algorithm
1. Loop over `s`; append `lower(c)` for every letter or digit.
2. Return whether the cleaned string equals its reverse.

```csharp
public class Solution {
    public bool IsPalindrome(string s) {
        var sb = new StringBuilder();
        foreach (char c in s)
            if (char.IsLetterOrDigit(c)) sb.Append(char.ToLower(c));
        string clean = sb.ToString();
        var arr = clean.ToCharArray();
        Array.Reverse(arr);
        return clean == new string(arr);
    }
}
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray())
            if (Character.isLetterOrDigit(c)) sb.append(Character.toLowerCase(c));
        String clean = sb.toString();
        return clean.equals(sb.reverse().toString());
    }
}
```

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        clean = [c.lower() for c in s if c.isalnum()]
        return clean == clean[::-1]
```

```cpp
class Solution {
public:
    bool isPalindrome(string s) {
        string clean;
        for (unsigned char c : s)
            if (isalnum(c)) clean += (char)tolower(c);
        return clean == string(clean.rbegin(), clean.rend());
    }
};
```

### Complexity
- **Time:** O(n) — one pass to clean, one to compare.
- **Space:** O(n) — the cleaned copy (and its reverse).

## Approach 2: Two pointers, skip as you go
### Intuition
A palindrome's first character must match its last, its second must match its second-to-last, and so on. Keep `l` at the left and `r` at the right. If a pointer sits on junk, step past it. Otherwise compare the two characters (lower-cased) and move both inward. The first mismatch means it's not a palindrome.

### Algorithm
1. `l = 0`, `r = n - 1`.
2. While `l < r`:
   - if `s[l]` isn't a letter/digit → `l++`, continue;
   - if `s[r]` isn't a letter/digit → `r--`, continue;
   - if `lower(s[l]) != lower(s[r])` → return `false`;
   - otherwise `l++`, `r--`.
3. Return `true`.

```csharp
public class Solution {
    public bool IsPalindrome(string s) {
        int l = 0, r = s.Length - 1;
        while (l < r) {
            if (!char.IsLetterOrDigit(s[l])) { l++; continue; }
            if (!char.IsLetterOrDigit(s[r])) { r--; continue; }
            if (char.ToLower(s[l]) != char.ToLower(s[r])) return false;
            l++; r--;
        }
        return true;
    }
}
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            char a = s.charAt(l), b = s.charAt(r);
            if (!Character.isLetterOrDigit(a)) { l++; continue; }
            if (!Character.isLetterOrDigit(b)) { r--; continue; }
            if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            l++; r--;
        }
        return true;
    }
}
```

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        l, r = 0, len(s) - 1
        while l < r:
            if not s[l].isalnum():
                l += 1
            elif not s[r].isalnum():
                r -= 1
            elif s[l].lower() != s[r].lower():
                return False
            else:
                l, r = l + 1, r - 1
        return True
```

```cpp
class Solution {
public:
    bool isPalindrome(string s) {
        int l = 0, r = (int)s.size() - 1;
        while (l < r) {
            unsigned char a = s[l], b = s[r];
            if (!isalnum(a)) { l++; continue; }
            if (!isalnum(b)) { r--; continue; }
            if (tolower(a) != tolower(b)) return false;
            l++; r--;
        }
        return true;
    }
};
```

### Dry run — `s = "No, on"`
| l | r | s[l] | s[r] | action |
|---|---|------|------|--------|
| 0 | 5 | N | n | equal → l=1, r=4 |
| 1 | 4 | o | o | equal → l=2, r=3 |
| 2 | 3 | , | (space) | `,` is junk → l=3 |
| 3 | 3 | — | — | l == r, stop → **true** |

### Complexity
- **Time:** O(n) — each index moves at most n times in total.
- **Space:** O(1) — just two integers.

## Explain
Approach 2 is the one to give in an interview. It's O(n) time and O(1) space, and it shows the core two-pointer move: **compare the ends, then shrink the window**. Python's `isalnum()` also accepts Unicode letters and digits. That's fine here because the input is ASCII.
