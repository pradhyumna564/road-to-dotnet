# 242. Valid Anagram
note: Two strings are anagrams exactly when their letter counts match.

## Problem
Given two strings, decide whether one is a rearrangement of the other's letters (lowercase English letters).

## Hint 1
If the lengths differ, the answer is immediately no.

## Hint 2
An anagram has the same count of every letter. How could you count letters cheaply when there are only 26 of them?

## Hint 3
Use one int[26]: add 1 for each letter of s, subtract 1 for each letter of t. All zeros at the end means anagram.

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

## Solution
```csharp
public class Solution {
    public bool IsAnagram(string s, string t) {
        if (s.Length != t.Length) return false;
        var count = new int[26];
        for (int i = 0; i < s.Length; i++) {
            count[s[i] - 'a']++;
            count[t[i] - 'a']--;
        }
        foreach (var c in count) if (c != 0) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) {
            count[s.charAt(i) - 'a']++;
            count[t.charAt(i) - 'a']--;
        }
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

## Explain
**Time** O(n), **space** O(1) (26 counters). Sorting both strings and comparing is O(n log n). For full Unicode use a dictionary instead of the fixed array.
