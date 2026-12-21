# 5. Longest Palindromic Substring
note: Expand around every center (each character and each gap between two characters) while the ends match.

## Problem
Return the longest substring of s that reads the same forwards and backwards.

## Hint 1
Every palindrome mirrors around a center. How many possible centers does a string of length n have?

## Hint 2
2n − 1: each character (odd length) and each gap between neighbours (even length).

## Hint 3
From each center, expand outward while s[l] == s[r]. Track the longest span you've seen.

## Starter
```csharp
public class Solution {
    public string LongestPalindrome(string s) {
        
    }
}
```

```java
class Solution {
    public String longestPalindrome(String s) {
        
    }
}
```

```python
class Solution:
    def longestPalindrome(self, s: str) -> str:
        pass
```

```cpp
class Solution {
public:
    string longestPalindrome(string s) {

    }
};
```

## Solution
```csharp
public class Solution {
    public string LongestPalindrome(string s) {
        int start = 0, len = 0;
        void Expand(int l, int r) {
            while (l >= 0 && r < s.Length && s[l] == s[r]) { l--; r++; }
            if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }
        }
        for (int i = 0; i < s.Length; i++) {
            Expand(i, i);         // odd length
            Expand(i, i + 1);     // even length
        }
        return s.Substring(start, len);
    }
}
```

```java
class Solution {
    private int start, len;

    public String longestPalindrome(String s) {
        start = 0; len = 0;
        for (int i = 0; i < s.length(); i++) {
            expand(s, i, i);
            expand(s, i, i + 1);
        }
        return s.substring(start, start + len);
    }

    private void expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
        if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }
    }
}
```

```python
class Solution:
    def longestPalindrome(self, s: str) -> str:
        best = ""
        def expand(l, r):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l, r = l - 1, r + 1
            return s[l + 1:r]
        for i in range(len(s)):
            for p in (expand(i, i), expand(i, i + 1)):  # odd and even centers
                if len(p) > len(best):
                    best = p
        return best
```

```cpp
class Solution {
public:
    string longestPalindrome(string s) {
        start = 0; len = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            expand(s, i, i);                       // odd length, centre i
            expand(s, i, i + 1);                   // even length, centre between i and i+1
        }
        return s.substr(start, len);
    }
private:
    int start = 0, len = 0;
    void expand(const string& s, int l, int r) {
        while (l >= 0 && r < (int)s.size() && s[l] == s[r]) { l--; r++; }
        if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }
    }
};
```

## Explain
**Time** O(n²), **space** O(1). A DP table isPal[i][j] is the same time with O(n²) space; Manacher's algorithm is O(n).
