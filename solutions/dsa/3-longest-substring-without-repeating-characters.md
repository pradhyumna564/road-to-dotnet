# 3. Longest Substring Without Repeating Characters
note: Variable window: extend r; when s[r] is already inside, jump l past its last occurrence (l = max(l, last[s[r]] + 1)); answer = max window length.
tags: String, Hash Table, Sliding Window

## Problem
Given a string `s`, return the length of the longest **substring** (a contiguous run of characters) in which no character appears twice.

## Examples
**Example 1**
```text
Input:  s = "abcabcbb"
Output: 3
```
"abc" is the longest such substring.

**Example 2**
```text
Input:  s = "bbbb"
Output: 1
```

**Example 3**
```text
Input:  s = "dvdf"
Output: 3
```
"vdf". Restarting from scratch after the second `d` would only find "df".

## Constraints
- 0 ≤ s.length ≤ 5 × 10^4
- `s` may contain letters, digits, symbols and spaces.

## Hint 1
Checking every substring for repeats is O(n³). Think about a window that only ever moves forward.

## Hint 2
Extend the right edge one character at a time. The window becomes invalid exactly when the new character is already inside it.

## Hint 3
Remember the last index of each character. When `s[r]` was last seen at `j ≥ l`, move `l` to `j + 1`. Never move `l` backward.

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

```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {

    }
};
```

## Tests
- `Solution().lengthOfLongestSubstring("abcabcbb")` => `3`
- `Solution().lengthOfLongestSubstring("bbbb")` => `1`
- `Solution().lengthOfLongestSubstring("dvdf")` => `3`
- `Solution().lengthOfLongestSubstring("")` => `0`
- `Solution().lengthOfLongestSubstring("abba")` => `2`
- `Solution().lengthOfLongestSubstring("a b!a")` => `4`

## Understanding
This is the canonical "longest valid window" problem. Two traps: `"dvdf"` punishes restarting from scratch after a repeat, and `"abba"` punishes moving `l` **backward**. When the second `a` arrives, its last position (0) is already to the left of `l`, so it must be ignored. Note also that spaces and symbols count as characters.

## Approach 1: Check every start
### Intuition
From each start `i`, extend while characters stay unique (tracked with a set), and record the length.

```csharp
public class Solution {
    public int LengthOfLongestSubstring(string s) {
        int best = 0;
        for (int i = 0; i < s.Length; i++) {
            var seen = new HashSet<char>();
            int j = i;
            while (j < s.Length && seen.Add(s[j])) j++;
            best = Math.Max(best, j - i);
        }
        return best;
    }
}
```

```java
class Solution {
    public int lengthOfLongestSubstring(String s) {
        int best = 0;
        for (int i = 0; i < s.length(); i++) {
            Set<Character> seen = new HashSet<>();
            int j = i;
            while (j < s.length() && seen.add(s.charAt(j))) j++;
            best = Math.max(best, j - i);
        }
        return best;
    }
}
```

```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        best = 0
        for i in range(len(s)):
            seen = set()
            j = i
            while j < len(s) and s[j] not in seen:
                seen.add(s[j])
                j += 1
            best = max(best, j - i)
        return best
```

```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        int best = 0, n = s.size();
        for (int i = 0; i < n; i++) {
            unordered_set<char> seen;
            int j = i;
            while (j < n && seen.insert(s[j]).second) j++;
            best = max(best, j - i);
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(n · m), where m is the size of the alphabet (each extension stops within m + 1 steps). That's fine for ASCII, but it repeats work.
- **Space:** O(m)

## Approach 2: Sliding window with a set
### Intuition
Keep the window `[l, r]` free of duplicates. When `s[r]` is already in the set, remove `s[l]` and advance `l` until it isn't, then add `s[r]`.

```csharp
public class Solution {
    public int LengthOfLongestSubstring(string s) {
        var window = new HashSet<char>();
        int l = 0, best = 0;
        for (int r = 0; r < s.Length; r++) {
            while (window.Contains(s[r])) window.Remove(s[l++]);
            window.Add(s[r]);
            best = Math.Max(best, r - l + 1);
        }
        return best;
    }
}
```

```java
class Solution {
    public int lengthOfLongestSubstring(String s) {
        Set<Character> window = new HashSet<>();
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            while (window.contains(s.charAt(r))) window.remove(s.charAt(l++));
            window.add(s.charAt(r));
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        window = set()
        l = best = 0
        for r, c in enumerate(s):
            while c in window:
                window.remove(s[l])
                l += 1
            window.add(c)
            best = max(best, r - l + 1)
        return best
```

```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_set<char> window;
        int l = 0, best = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            while (window.count(s[r])) window.erase(s[l++]);
            window.insert(s[r]);
            best = max(best, r - l + 1);
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(n) — every character is added once and removed at most once.
- **Space:** O(m)

## Approach 3: Jump l using last-seen indexes
### Intuition
Instead of stepping `l` forward one character at a time, jump straight past the previous occurrence of `s[r]`. Store each character's last index. Use `l = max(l, last[c] + 1)`, so a stale occurrence to the left of the window (as in `"abba"`) can't pull `l` backward.

### Algorithm
1. `last` = map from char to index, `l = 0`, `best = 0`.
2. For each `r`, `c = s[r]`: if `c` is in `last`, set `l = max(l, last[c] + 1)`. Then `last[c] = r` and `best = max(best, r − l + 1)`.

```csharp
public class Solution {
    public int LengthOfLongestSubstring(string s) {
        var last = new Dictionary<char, int>();
        int l = 0, best = 0;
        for (int r = 0; r < s.Length; r++) {
            if (last.TryGetValue(s[r], out int j)) l = Math.Max(l, j + 1);
            last[s[r]] = r;
            best = Math.Max(best, r - l + 1);
        }
        return best;
    }
}
```

```java
class Solution {
    public int lengthOfLongestSubstring(String s) {
        int[] last = new int[128];
        Arrays.fill(last, -1);
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            l = Math.max(l, last[c] + 1);
            last[c] = r;
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last = {}
        l = best = 0
        for r, c in enumerate(s):
            if c in last:
                l = max(l, last[c] + 1)
            last[c] = r
            best = max(best, r - l + 1)
        return best
```

```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        vector<int> last(128, -1);                 // last index of each ASCII char
        int l = 0, best = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            unsigned char c = s[r];
            l = max(l, last[c] + 1);
            last[c] = r;
            best = max(best, r - l + 1);
        }
        return best;
    }
};
```

### Dry run — `s = "abba"`
| r | c | last before | l | window | best |
|---|---|-------------|---|--------|------|
| 0 | a | {} | 0 | a | 1 |
| 1 | b | {a:0} | 0 | ab | 2 |
| 2 | b | {a:0, b:1} | max(0, 2) = 2 | b | 2 |
| 3 | a | {a:0, b:2} | max(2, 1) = **2** (doesn't go back) | ba | 2 |

### Complexity
- **Time:** O(n) — a single pass, with no inner loop.
- **Space:** O(m)

## Explain
Approach 2 is the general "shrink while invalid" template, and Approach 3 is a tighter version of it. Both are O(n); give whichever you can explain best, and mention the `max` guard for the `"abba"` case. The Java version uses an `int[128]` instead of a map, since the input is ASCII.
