# 20. Valid Parentheses
note: Push openers; every closer must match the top (pop it); the string is valid only if the stack ends empty.
tags: String, Stack

## Problem
Given a string `s` made only of the characters `( ) [ ] { }`, decide whether the brackets are **properly matched**: every closer closes the most recently opened bracket of the same type, and every opener is eventually closed.

## Examples
**Example 1**
```text
Input:  s = "([]{})"
Output: true
```
`[]` and `{}` sit inside the outer `( )`.

**Example 2**
```text
Input:  s = "([)]"
Output: false
```
`)` arrives while `[` is still the most recent unclosed bracket.

**Example 3**
```text
Input:  s = "(("
Output: false
```
Nothing is wrong along the way, but two openers are never closed.

## Constraints
- 1 ≤ s.length ≤ 10^4
- `s` contains only `()[]{}`.

## Hint 1
When a closer arrives, which opener must it match? The first one, or the most recent one still open?

## Hint 2
"Most recent unfinished thing" is exactly what a stack gives you in O(1).

## Hint 3
Push openers. On a closer, the stack must be non-empty and its top must be the matching opener; pop it. At the end, the stack must be empty.

## Starter
```csharp
public class Solution {
    public bool IsValid(string s) {
        
    }
}
```

```java
class Solution {
    public boolean isValid(String s) {
        
    }
}
```

```python
class Solution:
    def isValid(self, s: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isValid(string s) {

    }
};
```

## Tests
- `Solution().isValid("([]{})")` => `True`
- `Solution().isValid("([)]")` => `False`
- `Solution().isValid("((")` => `False`
- `Solution().isValid(")(")` => `False`
- `Solution().isValid("{[()()]}")` => `True`
- `Solution().isValid("]")` => `False`

## Understanding
Brackets nest, so the bracket that must close next is always the most recently opened one. There are three ways to fail: a closer of the wrong type, a closer with nothing open (`")("`), and openers left over at the end (`"(("`).

## Approach 1: Erase matched pairs until nothing changes
### Intuition
A valid string always contains at least one adjacent pair `()`, `[]` or `{}`. Delete such pairs repeatedly; the string is valid exactly when it becomes empty.

```csharp
public class Solution {
    public bool IsValid(string s) {
        int before;
        do {
            before = s.Length;
            s = s.Replace("()", "").Replace("[]", "").Replace("{}", "");
        } while (s.Length != before);
        return s.Length == 0;
    }
}
```

```java
class Solution {
    public boolean isValid(String s) {
        int before;
        do {
            before = s.length();
            s = s.replace("()", "").replace("[]", "").replace("{}", "");
        } while (s.length() != before);
        return s.isEmpty();
    }
}
```

```python
class Solution:
    def isValid(self, s: str) -> bool:
        while True:
            t = s.replace("()", "").replace("[]", "").replace("{}", "")
            if t == s:
                return not s
            s = t
```

```cpp
class Solution {
public:
    bool isValid(string s) {
        size_t before;
        do {
            before = s.size();
            for (string pair : {"()", "[]", "{}"})
                for (size_t pos; (pos = s.find(pair)) != string::npos; ) s.erase(pos, 2);
        } while (s.size() != before);
        return s.empty();
    }
};
```

### Complexity
- **Time:** O(n²) — up to n/2 rounds, each O(n).
- **Space:** O(n)

## Approach 2: Stack
### Algorithm
1. For each character: if it's an opener, push it.
2. Otherwise, if the stack is empty or the popped opener doesn't match, return false.
3. Return whether the stack is empty.

```csharp
public class Solution {
    public bool IsValid(string s) {
        var st = new Stack<char>();
        foreach (char c in s) {
            if (c == '(' || c == '[' || c == '{') { st.Push(c); continue; }
            char open = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.Count == 0 || st.Pop() != open) return false;
        }
        return st.Count == 0;
    }
}
```

```java
class Solution {
    public boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') { st.push(c); continue; }
            char open = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.isEmpty() || st.pop() != open) return false;
        }
        return st.isEmpty();
    }
}
```

```python
class Solution:
    def isValid(self, s: str) -> bool:
        pairs = {")": "(", "]": "[", "}": "{"}
        st = []
        for c in s:
            if c in "([{":
                st.append(c)
            elif not st or st.pop() != pairs[c]:
                return False
        return not st
```

```cpp
class Solution {
public:
    bool isValid(string s) {
        stack<char> st;
        for (char c : s) {
            if (c == '(' || c == '[' || c == '{') { st.push(c); continue; }
            char open = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.empty() || st.top() != open) return false;
            st.pop();
        }
        return st.empty();
    }
};
```

### Dry run — `s = "([)]"`
| c | action | stack |
|---|--------|-------|
| ( | push | ( |
| [ | push | ( [ |
| ) | pop `[`, expected `(` | **mismatch → false** |

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Explain
Give Approach 2. A quick early exit: an odd-length string can never be valid. If there's only one bracket type, a counter (`+1` / `−1`, never below 0, ends at 0) replaces the stack. With several types you need the stack to know *which* type is open.
