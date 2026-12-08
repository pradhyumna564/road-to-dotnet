# 424. Longest Repeating Character Replacement
note: A window is valid while (length − count of its most common letter) ≤ k.

## Problem
You may change up to k characters of an uppercase string. Return the length of the longest substring that can be made of one repeated letter.

## Hint 1
For a window, the cheapest fix is to keep its most frequent letter and change everything else.

## Hint 2
So a window is OK when windowLength − maxCount ≤ k. Grow right; shrink left when it stops being OK.

## Hint 3
You never need to decrease maxCount when shrinking — the answer only improves when a bigger maxCount appears.

## Starter
```csharp
public class Solution {
    public int CharacterReplacement(string s, int k) {
        
    }
}
```

```java
class Solution {
    public int characterReplacement(String s, int k) {
        
    }
}
```

```python
class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int CharacterReplacement(string s, int k) {
        var count = new int[26];
        int left = 0, maxCount = 0, best = 0;
        for (int right = 0; right < s.Length; right++) {
            maxCount = Math.Max(maxCount, ++count[s[right] - 'A']);
            while (right - left + 1 - maxCount > k) count[s[left++] - 'A']--;
            best = Math.Max(best, right - left + 1);
        }
        return best;
    }
}
```

```java
class Solution {
    public int characterReplacement(String s, int k) {
        int[] count = new int[26];
        int left = 0, maxCount = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            maxCount = Math.max(maxCount, ++count[s.charAt(right) - 'A']);
            while (right - left + 1 - maxCount > k) count[s.charAt(left++) - 'A']--;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        count = [0] * 26
        left = max_count = best = 0
        for right, c in enumerate(s):
            count[ord(c) - 65] += 1
            max_count = max(max_count, count[ord(c) - 65])
            while right - left + 1 - max_count > k:
                count[ord(s[left]) - 65] -= 1
                left += 1
            best = max(best, right - left + 1)
        return best
```

## Explain
**Time** O(n), **space** O(26). Keeping a stale maxCount is safe because the window never shrinks below the best length found.
