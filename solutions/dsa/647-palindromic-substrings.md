# 647. Palindromic Substrings
note: Expand around all 2n − 1 centers; every successful expansion step is one more palindrome.

## Problem
Count how many substrings of s are palindromes (substrings at different positions count separately).

## Hint 1
This is Longest Palindromic Substring, but you count instead of tracking the longest.

## Hint 2
From each center, every time the ends still match while expanding you've found one more palindrome.

## Hint 3
Sum the counts over all odd centers (i, i) and even centers (i, i + 1).

## Starter
```csharp
public class Solution {
    public int CountSubstrings(string s) {
        
    }
}
```

```java
class Solution {
    public int countSubstrings(String s) {
        
    }
}
```

```python
class Solution:
    def countSubstrings(self, s: str) -> int:
        pass
```

```cpp
class Solution {
public:
    int countSubstrings(string s) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int CountSubstrings(string s) {
        int count = 0;
        for (int center = 0; center < 2 * s.Length - 1; center++) {
            int l = center / 2, r = l + center % 2;
            while (l >= 0 && r < s.Length && s[l] == s[r]) { count++; l--; r++; }
        }
        return count;
    }
}
```

```java
class Solution {
    public int countSubstrings(String s) {
        int count = 0, n = s.length();
        for (int center = 0; center < 2 * n - 1; center++) {
            int l = center / 2, r = l + center % 2;
            while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { count++; l--; r++; }
        }
        return count;
    }
}
```

```python
class Solution:
    def countSubstrings(self, s: str) -> int:
        count = 0
        for center in range(2 * len(s) - 1):
            l = center // 2
            r = l + center % 2
            while l >= 0 and r < len(s) and s[l] == s[r]:
                count += 1
                l, r = l - 1, r + 1
        return count
```

```cpp
class Solution {
public:
    int countSubstrings(string s) {
        int count = 0, n = s.size();
        for (int center = 0; center < 2 * n - 1; center++) {   // n letters + n-1 gaps
            int l = center / 2, r = l + center % 2;
            while (l >= 0 && r < n && s[l] == s[r]) { count++; l--; r++; }
        }
        return count;
    }
};
```

## Explain
**Time** O(n²), **space** O(1).
