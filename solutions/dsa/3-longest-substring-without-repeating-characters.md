# 3. Longest Substring Without Repeating Characters
note: Sliding window + last-seen index: when a character repeats inside the window, jump the left edge past it.

## Problem
Find the length of the longest substring (contiguous) in which no character appears twice.

## Hint 1
Use a window [left, right] that always holds distinct characters, and grow it one character at a time.

## Hint 2
When the new character is already inside the window, the left edge must move just past its previous occurrence.

## Hint 3
Store each character's last index in a map. left = max(left, last[c] + 1) — the max stops left from moving backwards.

## Starter
```csharp
public class Solution {
    public int LengthOfLongestSubstring(string s) {
        
    }
}
```

```java
class Solution {
    public int lengthOfLongestSubstring(String s) {
        
    }
}
```

```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int LengthOfLongestSubstring(string s) {
        var last = new Dictionary<char, int>();
        int left = 0, best = 0;
        for (int right = 0; right < s.Length; right++) {
            if (last.TryGetValue(s[right], out int prev)) left = Math.Max(left, prev + 1);
            last[s[right]] = right;
            best = Math.Max(best, right - left + 1);
        }
        return best;
    }
}
```

```java
class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            Integer prev = last.get(s.charAt(right));
            if (prev != null) left = Math.max(left, prev + 1);
            last.put(s.charAt(right), right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last = {}
        left = best = 0
        for right, c in enumerate(s):
            if c in last:
                left = max(left, last[c] + 1)
            last[c] = right
            best = max(best, right - left + 1)
        return best
```

## Explain
**Time** O(n), **space** O(min(n, alphabet)). Each index enters the window once and left only moves forward.
