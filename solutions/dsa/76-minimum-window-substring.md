# 76. Minimum Window Substring
note: Expand right until the window covers t, then shrink left as far as possible; track how many letters are still missing.

## Problem
Return the shortest substring of s that contains every character of t (counting repeats). Return "" if none exists.

## Hint 1
Grow a window to the right until it contains everything t needs. Then it's worth trying to shrink it from the left.

## Hint 2
Keep counts of what t needs and a single number `missing` = how many characters are still uncovered. The window is valid when missing == 0.

## Hint 3
While valid, record the window if it's the shortest, then drop s[left]; if that makes a needed count go positive, missing goes up and you resume expanding.

## Starter
```csharp
public class Solution {
    public string MinWindow(string s, string t) {
        
    }
}
```

```java
class Solution {
    public String minWindow(String s, String t) {
        
    }
}
```

```python
class Solution:
    def minWindow(self, s: str, t: str) -> str:
        pass
```

## Solution
```csharp
public class Solution {
    public string MinWindow(string s, string t) {
        var need = new int[128];
        foreach (var c in t) need[c]++;
        int missing = t.Length, left = 0, bestStart = 0, bestLen = int.MaxValue;
        for (int right = 0; right < s.Length; right++) {
            if (need[s[right]]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestStart = left; }
                if (++need[s[left++]] > 0) missing++;
            }
        }
        return bestLen == int.MaxValue ? "" : s.Substring(bestStart, bestLen);
    }
}
```

```java
class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int missing = t.length(), left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestStart = left; }
                if (++need[s.charAt(left++)] > 0) missing++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}
```

```python
class Solution:
    def minWindow(self, s: str, t: str) -> str:
        need = Counter(t)
        missing, left = len(t), 0
        best = (0, float("inf"))
        for right, c in enumerate(s):
            if need[c] > 0:
                missing -= 1
            need[c] -= 1
            while missing == 0:
                if right - left < best[1] - best[0]:
                    best = (left, right)
                need[s[left]] += 1
                if need[s[left]] > 0:
                    missing += 1
                left += 1
        return "" if best[1] == float("inf") else s[best[0]:best[1] + 1]
```

## Explain
**Time** O(|s| + |t|), **space** O(alphabet). Each index is added once and removed once.
