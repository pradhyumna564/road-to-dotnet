# 1047. Remove All Adjacent Duplicates In String
note: Use the result itself as a stack: if the next char equals the top, pop it (the pair cancels); otherwise push.
tags: String, Stack

## Problem
Given a lowercase string `s`, repeatedly delete any two **adjacent equal** letters until no such pair remains. Return the final string. The result is the same whatever order you delete the pairs in.

## Examples
**Example 1**
```text
Input:  s = "xyyxz"
Output: "z"
```
Deleting "yy" leaves "xxz", and deleting "xx" leaves "z".

**Example 2**
```text
Input:  s = "aabccb"
Output: ""
```
"aa" goes, leaving "bccb", then "cc" goes, leaving "bb", which also goes.

**Example 3**
```text
Input:  s = "abc"
Output: "abc"
```

## Constraints
- 1 ≤ s.length ≤ 10^5
- `s` contains only lowercase English letters.

## Hint 1
After you delete a pair, the letters on either side become neighbours and may form a new pair. Where does that new pair always appear?

## Hint 2
Right at the end of what you've kept so far: the last kept letter meets the next incoming letter.

## Hint 3
Build the answer as a stack. For each letter: if it equals the top, pop; otherwise push.

## Starter
```csharp
public class Solution {
    public string RemoveDuplicates(string s) {
        
    }
}
```

```java
class Solution {
    public String removeDuplicates(String s) {
        
    }
}
```

```python
class Solution:
    def removeDuplicates(self, s: str) -> str:
        pass
```

```cpp
class Solution {
public:
    string removeDuplicates(string s) {

    }
};
```

## Tests
- `Solution().removeDuplicates("xyyxz")` => `"z"`
- `Solution().removeDuplicates("aabccb")` => `""`
- `Solution().removeDuplicates("abc")` => `"abc"`
- `Solution().removeDuplicates("abbaca")` => `"ca"`
- `Solution().removeDuplicates("aaa")` => `"a"`

## Understanding
This is the bracket-matching pattern where every letter is both an opener and its own closer. Watch `"aaa"`: the first two cancel and the third survives. Deletions are pairwise, not "remove every run".

## Approach 1: Rescan until stable
```csharp
public class Solution {
    public string RemoveDuplicates(string s) {
        var sb = new StringBuilder(s);
        bool changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i + 1 < sb.Length; i++)
                if (sb[i] == sb[i + 1]) { sb.Remove(i, 2); changed = true; break; }
        }
        return sb.ToString();
    }
}
```

```java
class Solution {
    public String removeDuplicates(String s) {
        StringBuilder sb = new StringBuilder(s);
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i + 1 < sb.length(); i++)
                if (sb.charAt(i) == sb.charAt(i + 1)) { sb.delete(i, i + 2); changed = true; break; }
        }
        return sb.toString();
    }
}
```

```python
class Solution:
    def removeDuplicates(self, s: str) -> str:
        changed = True
        while changed:
            changed = False
            for i in range(len(s) - 1):
                if s[i] == s[i + 1]:
                    s = s[:i] + s[i + 2:]
                    changed = True
                    break
        return s
```

```cpp
class Solution {
public:
    string removeDuplicates(string s) {
        bool changed = true;
        while (changed) {
            changed = false;
            for (size_t i = 0; i + 1 < s.size(); i++)
                if (s[i] == s[i + 1]) { s.erase(i, 2); changed = true; break; }
        }
        return s;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(n)

## Approach 2: Stack (the result is the stack)
### Algorithm
1. `sb` = empty builder used as a stack.
2. For each `c`: if `sb` is non-empty and its last char is `c`, remove the last char; otherwise append `c`.
3. Return `sb`.

```csharp
public class Solution {
    public string RemoveDuplicates(string s) {
        var sb = new StringBuilder();
        foreach (char c in s) {
            if (sb.Length > 0 && sb[sb.Length - 1] == c) sb.Length--;
            else sb.Append(c);
        }
        return sb.ToString();
    }
}
```

```java
class Solution {
    public String removeDuplicates(String s) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            int n = sb.length();
            if (n > 0 && sb.charAt(n - 1) == c) sb.deleteCharAt(n - 1);
            else sb.append(c);
        }
        return sb.toString();
    }
}
```

```python
class Solution:
    def removeDuplicates(self, s: str) -> str:
        st = []
        for c in s:
            if st and st[-1] == c:
                st.pop()
            else:
                st.append(c)
        return "".join(st)
```

```cpp
class Solution {
public:
    string removeDuplicates(string s) {
        string st;                                 // a string works as a stack of chars
        for (char c : s) {
            if (!st.empty() && st.back() == c) st.pop_back();
            else st.push_back(c);
        }
        return st;
    }
};
```

### Dry run — `s = "xyyxz"`
| c | top | action | stack |
|---|-----|--------|-------|
| x | — | push | x |
| y | x | push | x y |
| y | y | pop | x |
| x | x | pop | (empty) |
| z | — | push | **z** |

### Complexity
- **Time:** O(n)
- **Space:** O(n) for the output

## Explain
Give Approach 2 and point out that the output buffer doubles as the stack, so you don't need a separate one. The follow-up *Remove All Adjacent Duplicates in String II* (1209: remove runs of `k`) stores `(char, count)` pairs on the stack instead.
