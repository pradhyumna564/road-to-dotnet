# 424. Longest Repeating Character Replacement
note: A window is fixable when (length − count of its most frequent letter) ≤ k; grow r, and shrink l while that's violated.
tags: String, Hash Table, Sliding Window

## Problem
You're given a string `s` of uppercase English letters and an integer `k`. You may change **at most `k`** characters of `s` into any other uppercase letter. Return the length of the longest substring that can be made of **one repeated letter**.

## Examples
**Example 1**
```text
Input:  s = "ABBAB", k = 1
Output: 4
```
Change the A at index 3 to get "ABBBB", which contains "BBBB".

**Example 2**
```text
Input:  s = "AAAB", k = 0
Output: 3
```

**Example 3**
```text
Input:  s = "ABCD", k = 2
Output: 3
```
For example, change B and C in "ABC" to A to get "AAA".

## Constraints
- 1 ≤ s.length ≤ 10^5
- `s` contains only uppercase English letters.
- 0 ≤ k ≤ s.length

## Hint 1
For one fixed window, how many changes do you need to make it all the same letter? Which letter should it become?

## Hint 2
Keep the most frequent letter. You need `windowLength − maxCount` changes.

## Hint 3
Sliding window with 26 counters: grow `r`, update `maxCount`, and while `(r − l + 1) − maxCount > k` remove `s[l]` and do `l++`.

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

```cpp
class Solution {
public:
    int characterReplacement(string s, int k) {

    }
};
```

## Tests
- `Solution().characterReplacement("ABBAB", 1)` => `4`
- `Solution().characterReplacement("AAAB", 0)` => `3`
- `Solution().characterReplacement("ABCD", 2)` => `3`
- `Solution().characterReplacement("AABABBA", 1)` => `4`
- `Solution().characterReplacement("Z", 0)` => `1`

## Understanding
This is the same shape as *Max Consecutive Ones III*, but the "letter to keep" isn't fixed. The validity test is `length − maxFreq ≤ k`. There's a famous subtlety in the optimal version: `maxCount` is never decreased when the window shrinks, yet the answer is still correct (see Approach 3).

## Approach 1: Try every target letter
### Intuition
Fix the letter you'll end up with (26 choices). For that letter, the task is "longest window with at most k **other** letters", which is exactly Max Consecutive Ones III.

```csharp
public class Solution {
    public int CharacterReplacement(string s, int k) {
        int best = 0;
        for (char t = 'A'; t <= 'Z'; t++) {
            int l = 0, others = 0;
            for (int r = 0; r < s.Length; r++) {
                if (s[r] != t) others++;
                while (others > k) { if (s[l] != t) others--; l++; }
                best = Math.Max(best, r - l + 1);
            }
        }
        return best;
    }
}
```

```java
class Solution {
    public int characterReplacement(String s, int k) {
        int best = 0;
        for (char t = 'A'; t <= 'Z'; t++) {
            int l = 0, others = 0;
            for (int r = 0; r < s.length(); r++) {
                if (s.charAt(r) != t) others++;
                while (others > k) { if (s.charAt(l) != t) others--; l++; }
                best = Math.max(best, r - l + 1);
            }
        }
        return best;
    }
}
```

```python
class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        best = 0
        for t in set(s):
            l = others = 0
            for r, c in enumerate(s):
                if c != t:
                    others += 1
                while others > k:
                    if s[l] != t:
                        others -= 1
                    l += 1
                best = max(best, r - l + 1)
        return best
```

```cpp
class Solution {
public:
    int characterReplacement(string s, int k) {
        int best = 0;
        for (char t = 'A'; t <= 'Z'; t++) {        // try making every letter the winner
            int l = 0, others = 0;
            for (int r = 0; r < (int)s.size(); r++) {
                if (s[r] != t) others++;
                while (others > k) { if (s[l] != t) others--; l++; }
                best = max(best, r - l + 1);
            }
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(26 · n)
- **Space:** O(1)

## Approach 2: One window, recompute the max frequency
### Intuition
Use a single window with 26 counters. The window is valid while `length − max(counts) ≤ k`. Scanning the 26 counters for the max at every step costs O(26).

```csharp
public class Solution {
    public int CharacterReplacement(string s, int k) {
        var count = new int[26];
        int l = 0, best = 0;
        for (int r = 0; r < s.Length; r++) {
            count[s[r] - 'A']++;
            while (r - l + 1 - count.Max() > k) { count[s[l] - 'A']--; l++; }
            best = Math.Max(best, r - l + 1);
        }
        return best;
    }
}
```

```java
class Solution {
    public int characterReplacement(String s, int k) {
        int[] count = new int[26];
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            count[s.charAt(r) - 'A']++;
            while (r - l + 1 - Arrays.stream(count).max().getAsInt() > k) { count[s.charAt(l) - 'A']--; l++; }
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        count = [0] * 26
        l = best = 0
        for r, c in enumerate(s):
            count[ord(c) - 65] += 1
            while r - l + 1 - max(count) > k:
                count[ord(s[l]) - 65] -= 1
                l += 1
            best = max(best, r - l + 1)
        return best
```

```cpp
class Solution {
public:
    int characterReplacement(string s, int k) {
        int count[26] = {};
        int l = 0, best = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            count[s[r] - 'A']++;
            while (r - l + 1 - *max_element(count, count + 26) > k) { count[s[l] - 'A']--; l++; }
            best = max(best, r - l + 1);
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(26 · n)
- **Space:** O(1)

## Approach 3: Never-decreasing maxCount
### Intuition
`maxCount` = the highest frequency of any single letter seen in **any** window so far. You don't need to lower it when the window shrinks. The answer can only grow when some window has a **higher** max frequency than before. If `maxCount` is stale (too high), the window is merely kept at the size of the best answer so far, never larger than a valid one, so `best` is never overstated. Because the window never shrinks below the best size, an `if` can replace the `while`.

### Algorithm
1. `count[26]`, `l = 0`, `maxCount = 0`.
2. For each `r`: `count[s[r]]++`; `maxCount = max(maxCount, count[s[r]])`.
3. If `(r − l + 1) − maxCount > k`: `count[s[l]]--`, `l++` (one step; the window slides along without shrinking).
4. The answer is the final window size, `n − l`.

```csharp
public class Solution {
    public int CharacterReplacement(string s, int k) {
        var count = new int[26];
        int l = 0, maxCount = 0;
        for (int r = 0; r < s.Length; r++) {
            maxCount = Math.Max(maxCount, ++count[s[r] - 'A']);
            if (r - l + 1 - maxCount > k) { count[s[l] - 'A']--; l++; }
        }
        return s.Length - l;
    }
}
```

```java
class Solution {
    public int characterReplacement(String s, int k) {
        int[] count = new int[26];
        int l = 0, maxCount = 0;
        for (int r = 0; r < s.length(); r++) {
            maxCount = Math.max(maxCount, ++count[s.charAt(r) - 'A']);
            if (r - l + 1 - maxCount > k) { count[s.charAt(l) - 'A']--; l++; }
        }
        return s.length() - l;
    }
}
```

```python
class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        count = [0] * 26
        l = max_count = 0
        for r, c in enumerate(s):
            count[ord(c) - 65] += 1
            max_count = max(max_count, count[ord(c) - 65])
            if r - l + 1 - max_count > k:
                count[ord(s[l]) - 65] -= 1
                l += 1
        return len(s) - l
```

```cpp
class Solution {
public:
    int characterReplacement(string s, int k) {
        int count[26] = {};
        int l = 0, maxCount = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            maxCount = max(maxCount, ++count[s[r] - 'A']);
            if (r - l + 1 - maxCount > k) { count[s[l] - 'A']--; l++; }   // slide, never shrink
        }
        return s.size() - l;
    }
};
```

### Dry run — `s = "ABBAB"`, `k = 1`
| r | c | maxCount | window | len − max | action |
|---|---|----------|--------|-----------|--------|
| 0 | A | 1 | A | 0 | |
| 1 | B | 1 | AB | 1 | |
| 2 | B | 2 | ABB | 1 | |
| 3 | A | 2 | ABBA | 2 > 1 | slide: drop A, l = 1 |
| 4 | B | 3 | BBAB | 1 | |
| end | | | | | n − l = 5 − 1 = **4** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Approach 2 is the one to write if you're unsure; it's clearly correct and O(26n). Approach 3 is the well-known optimisation, and explaining **why** the stale `maxCount` is harmless (the window never gets bigger than a window that was once valid) is a strong interview signal.
