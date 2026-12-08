# 567. Permutation in String
note: Slide a window the size of s1 over s2 and compare 26-letter counts.

## Problem
Decide whether some permutation of s1 appears as a contiguous substring of s2 (lowercase letters).

## Hint 1
A permutation of s1 is any string with exactly s1's letter counts — and the same length.

## Hint 2
So check every window of length |s1| in s2. Recounting each window from scratch is wasteful.

## Hint 3
Slide the window: add the entering letter, remove the leaving one, and compare the two count arrays (26 entries).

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

## Solution
```csharp
public class Solution {
    public bool CheckInclusion(string s1, string s2) {
        if (s1.Length > s2.Length) return false;
        int[] need = new int[26], have = new int[26];
        foreach (var c in s1) need[c - 'a']++;
        for (int i = 0; i < s2.Length; i++) {
            have[s2[i] - 'a']++;
            if (i >= s1.Length) have[s2[i - s1.Length] - 'a']--;
            if (need.SequenceEqual(have)) return true;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        if (s1.length() > s2.length()) return false;
        int[] need = new int[26], have = new int[26];
        for (char c : s1.toCharArray()) need[c - 'a']++;
        for (int i = 0; i < s2.length(); i++) {
            have[s2.charAt(i) - 'a']++;
            if (i >= s1.length()) have[s2.charAt(i - s1.length()) - 'a']--;
            if (Arrays.equals(need, have)) return true;
        }
        return false;
    }
}
```

```python
class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        if len(s1) > len(s2):
            return False
        need, have = [0] * 26, [0] * 26
        for c in s1:
            need[ord(c) - 97] += 1
        for i, c in enumerate(s2):
            have[ord(c) - 97] += 1
            if i >= len(s1):
                have[ord(s2[i - len(s1)]) - 97] -= 1
            if need == have:
                return True
        return False
```

## Explain
**Time** O(26 · n) = O(n), **space** O(1). Tracking how many of the 26 counts currently match makes each step O(1) if you want to go further.
