# 76. Minimum Window Substring
note: Grow r until the window covers all of t (missing == 0), then shrink l as far as it stays covered, recording the shortest window.
tags: String, Hash Table, Sliding Window

## Problem
Given strings `s` and `t`, return the **shortest substring of `s`** that contains every character of `t`, counting repeats: if `t` has two `a`s, the window needs at least two `a`s. If no such substring exists, return `""`. The tests use inputs where the shortest window is unique.

## Examples
**Example 1**
```text
Input:  s = "XAYBZCAB", t = "ABC"
Output: "CAB"
```
"AYBZC" and "BZCA" also contain A, B and C, but "CAB" (indexes 5–7) is the shortest.

**Example 2**
```text
Input:  s = "a", t = "aa"
Output: ""
```
`t` needs two `a`s and `s` has only one.

**Example 3**
```text
Input:  s = "aab", t = "ab"
Output: "ab"
```

## Constraints
- 1 ≤ s.length, t.length ≤ 10^5
- `s` and `t` contain upper- and lowercase English letters.

## Follow-up
Can you do it in O(|s| + |t|) time?

## Hint 1
Grow a window to the right until it contains everything `t` needs. Once it does, it's worth trying to shrink it from the left.

## Hint 2
Checking "does the window cover `t`?" by comparing whole count tables is slow. Keep one number, `missing`, the count of characters of `t` not yet covered. The window is valid when `missing == 0`.

## Hint 3
While valid: record the window if it's the shortest, then drop `s[l]`. If that makes a needed count positive again, `missing` goes up and you go back to expanding.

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

```cpp
class Solution {
public:
    string minWindow(string s, string t) {

    }
};
```

## Tests
- `Solution().minWindow("XAYBZCAB", "ABC")` => `"CAB"`
- `Solution().minWindow("a", "aa")` => `""`
- `Solution().minWindow("aab", "ab")` => `"ab"`
- `Solution().minWindow("ADOBECODEBANC", "ABC")` => `"BANC"`
- `Solution().minWindow("a", "a")` => `"a"`
- `Solution().minWindow("abc", "d")` => `""`

## Understanding
This is the hardest form of the "shortest valid window" template, because validity means "covers a multiset". The trick is the bookkeeping. `need[c]` starts as the count of `c` in `t`. Adding a character decrements it; removing one increments it. A character only matters for `missing` when its count crosses zero: decrementing from positive covers a real need, and incrementing back above zero reopens one. Extra copies push `need[c]` negative, and that's fine.

## Approach 1: Every start, extend until covered
### Intuition
For each start `i`, walk `j` forward with a fresh copy of the needs until `missing` hits 0. The first `j` that covers `t` gives the shortest window starting at `i`.

```csharp
public class Solution {
    public string MinWindow(string s, string t) {
        var baseNeed = new int[128];
        foreach (char c in t) baseNeed[c]++;
        int bestStart = 0, bestLen = int.MaxValue;
        for (int i = 0; i < s.Length; i++) {
            var need = (int[])baseNeed.Clone();
            int missing = t.Length;
            for (int j = i; j < s.Length; j++) {
                if (need[s[j]]-- > 0) missing--;
                if (missing == 0) {
                    if (j - i + 1 < bestLen) { bestLen = j - i + 1; bestStart = i; }
                    break;
                }
            }
        }
        return bestLen == int.MaxValue ? "" : s.Substring(bestStart, bestLen);
    }
}
```

```java
class Solution {
    public String minWindow(String s, String t) {
        int[] baseNeed = new int[128];
        for (char c : t.toCharArray()) baseNeed[c]++;
        int bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int i = 0; i < s.length(); i++) {
            int[] need = baseNeed.clone();
            int missing = t.length();
            for (int j = i; j < s.length(); j++) {
                if (need[s.charAt(j)]-- > 0) missing--;
                if (missing == 0) {
                    if (j - i + 1 < bestLen) { bestLen = j - i + 1; bestStart = i; }
                    break;
                }
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}
```

```python
class Solution:
    def minWindow(self, s: str, t: str) -> str:
        base = Counter(t)
        best = ""
        for i in range(len(s)):
            need, missing = base.copy(), len(t)
            for j in range(i, len(s)):
                if need[s[j]] > 0:
                    missing -= 1
                need[s[j]] -= 1
                if missing == 0:
                    if not best or j - i + 1 < len(best):
                        best = s[i:j + 1]
                    break
        return best
```

```cpp
class Solution {
public:
    string minWindow(string s, string t) {
        vector<int> baseNeed(128, 0);
        for (char c : t) baseNeed[c]++;
        int bestStart = 0, bestLen = INT_MAX, n = s.size();
        for (int i = 0; i < n; i++) {
            vector<int> need = baseNeed;           // fresh copy for each start
            int missing = t.size();
            for (int j = i; j < n; j++) {
                if (need[s[j]]-- > 0) missing--;
                if (missing == 0) {
                    if (j - i + 1 < bestLen) { bestLen = j - i + 1; bestStart = i; }
                    break;
                }
            }
        }
        return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
    }
};
```

### Complexity
- **Time:** O(|s|² + |s| · alphabet) — too slow for 10^5.
- **Space:** O(alphabet)

## Approach 2: Sliding window with a missing counter
### Algorithm
1. `need[c]` = count of `c` in `t`; `missing = |t|`; `l = 0`.
2. For each `r`: if `need[s[r]] > 0`, then `missing--`; then `need[s[r]]--`.
3. While `missing == 0`: record `[l, r]` if it's shorter; then `need[s[l]]++`, and if it's now `> 0`, `missing++`; `l++`.
4. Return the best window, or `""`.

```csharp
public class Solution {
    public string MinWindow(string s, string t) {
        var need = new int[128];
        foreach (char c in t) need[c]++;
        int missing = t.Length, l = 0, bestStart = 0, bestLen = int.MaxValue;
        for (int r = 0; r < s.Length; r++) {
            if (need[s[r]]-- > 0) missing--;
            while (missing == 0) {
                if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestStart = l; }
                if (++need[s[l++]] > 0) missing++;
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
        int missing = t.length(), l = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int r = 0; r < s.length(); r++) {
            if (need[s.charAt(r)]-- > 0) missing--;
            while (missing == 0) {
                if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestStart = l; }
                if (++need[s.charAt(l++)] > 0) missing++;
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
        missing, l = len(t), 0
        best_start, best_len = 0, float("inf")
        for r, c in enumerate(s):
            if need[c] > 0:
                missing -= 1
            need[c] -= 1
            while missing == 0:
                if r - l + 1 < best_len:
                    best_start, best_len = l, r - l + 1
                need[s[l]] += 1
                if need[s[l]] > 0:
                    missing += 1
                l += 1
        return "" if best_len == float("inf") else s[best_start:best_start + best_len]
```

```cpp
class Solution {
public:
    string minWindow(string s, string t) {
        vector<int> need(128, 0);
        for (char c : t) need[c]++;
        int missing = t.size(), l = 0, bestStart = 0, bestLen = INT_MAX;
        for (int r = 0; r < (int)s.size(); r++) {
            if (need[s[r]]-- > 0) missing--;
            while (missing == 0) {                 // valid: record, then shrink
                if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestStart = l; }
                if (++need[s[l++]] > 0) missing++;
            }
        }
        return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
    }
};
```

### Dry run — `s = "XAYBZCAB"`, `t = "ABC"`
| r | c | missing after add | shrinking (record → drop) | best |
|---|---|-------------------|----------------------------|------|
| 0–4 | X A Y B Z | 3 → 2 → 1 | — | — |
| 5 | C | 0 | record XAYBZC → drop X; record AYBZC → drop A (missing 1) | AYBZC |
| 6 | A | 0 | YBZCA (no) → drop Y; record BZCA → drop B (missing 1) | BZCA |
| 7 | B | 0 | ZCAB (no) → drop Z; record **CAB** → drop C (missing 1) | **CAB** |

### Complexity
- **Time:** O(|s| + |t|) — `l` and `r` each pass over `s` once.
- **Space:** O(alphabet) = O(1)

## Explain
Give Approach 2 and explain the `need` / `missing` bookkeeping clearly; it's the whole problem. Record **inside** the shrink loop (shortest-window rule), and store the start and length rather than building substrings in the loop. A known optimisation when `t` is small and `s` is huge: first filter `s` to only the positions whose character is in `t`, then slide over that list.
