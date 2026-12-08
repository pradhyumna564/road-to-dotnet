# 125. Valid Palindrome
note: Two pointers from both ends, skipping anything that isn't a letter or digit, comparing lowercase.

## Problem
Decide whether a string reads the same forwards and backwards once you lowercase it and ignore every character that isn't a letter or a digit.

## Hint 1
Building a cleaned copy works but costs O(n) extra space. Can you compare in place?

## Hint 2
Put one pointer at the start and one at the end, and move them toward each other.

## Hint 3
Skip non-alphanumeric characters on each side, then compare the lowercase versions. Any mismatch means false.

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

## Solution
```csharp
public class Solution {
    public bool IsPalindrome(string s) {
        int i = 0, j = s.Length - 1;
        while (i < j) {
            if (!char.IsLetterOrDigit(s[i])) { i++; continue; }
            if (!char.IsLetterOrDigit(s[j])) { j--; continue; }
            if (char.ToLower(s[i]) != char.ToLower(s[j])) return false;
            i++; j--;
        }
        return true;
    }
}
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            char a = s.charAt(i), b = s.charAt(j);
            if (!Character.isLetterOrDigit(a)) { i++; continue; }
            if (!Character.isLetterOrDigit(b)) { j--; continue; }
            if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            i++; j--;
        }
        return true;
    }
}
```

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        i, j = 0, len(s) - 1
        while i < j:
            if not s[i].isalnum():
                i += 1
            elif not s[j].isalnum():
                j -= 1
            elif s[i].lower() != s[j].lower():
                return False
            else:
                i, j = i + 1, j - 1
        return True
```

## Explain
**Time** O(n), **space** O(1). Each character is looked at once by one of the pointers.
