# 394. Decode String
note: Recursive descent — read letters and digits; on '[' recurse to decode the inside, repeat it k times, and return on ']'.
tags: String, Stack, Recursion

## Problem
A string is encoded with the rule `k[text]`, meaning `text` repeated `k` times. Encodings can be nested. Given a valid encoded string, return the decoded string. Digits only appear as repeat counts, and the decoded output is at most 10^5 characters.

## Examples
**Example 1**
```text
Input:  s = "3[a]2[bc]"
Output: "aaabcbc"
```

**Example 2**
```text
Input:  s = "3[a2[c]]"
Output: "accaccacc"
```
The inside `a2[c]` is `acc`, repeated 3 times.

**Example 3**
```text
Input:  s = "2[abc]3[cd]ef"
Output: "abcabccdcdcdef"
```

## Constraints
- 1 ≤ s.length ≤ 30
- `s` has lowercase letters, digits and square brackets, and is always valid.
- 1 ≤ k ≤ 300

## Hint 1
The hard part is nesting. What should happen when you meet `[`: can you decode "everything up to the matching `]`" as its own smaller problem?

## Hint 2
Write `Decode()` that reads from a shared index until it hits `]` or the end. Digits build up `k`; letters are appended; `[` triggers a recursive `Decode()`.

## Hint 3
After the recursive call returns, skip the `]`, append the inner result `k` times, and reset `k = 0`. Counts can have several digits (`10[a]`).

## Starter
```csharp
public class Solution {
    public string DecodeString(string s) {
        
    }
}
```

```java
class Solution {
    public String decodeString(String s) {
        
    }
}
```

```python
class Solution:
    def decodeString(self, s: str) -> str:
        pass
```

```cpp
class Solution {
public:
    string decodeString(string s) {

    }
};
```

## Tests
- `Solution().decodeString("3[a]2[bc]")` => `"aaabcbc"`
- `Solution().decodeString("3[a2[c]]")` => `"accaccacc"`
- `Solution().decodeString("2[abc]3[cd]ef")` => `"abcabccdcdcdef"`
- `Solution().decodeString("abc")` => `"abc"`
- `Solution().decodeString("10[a]")` => `"aaaaaaaaaa"`

## Understanding
The structure is a tree: each `k[...]` is a node whose children are the letters and nested groups inside it. Both standard solutions walk that tree. The stack version keeps the "outer" context on an explicit stack; the recursive version keeps it on the call stack.

## Approach 1: Two stacks
### Algorithm
1. `cur = ""`, `k = 0`, and a stack of `(outer string, count)` pairs.
2. Digit: `k = k·10 + d`. Letter: `cur += c`.
3. `[`: push `(cur, k)`, then reset both.
4. `]`: pop `(prev, times)`; `cur = prev + cur × times`.
5. Return `cur`.

```csharp
public class Solution {
    public string DecodeString(string s) {
        var counts = new Stack<int>();
        var outer = new Stack<StringBuilder>();
        var cur = new StringBuilder();
        int k = 0;
        foreach (char c in s) {
            if (char.IsDigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') { counts.Push(k); outer.Push(cur); cur = new StringBuilder(); k = 0; }
            else if (c == ']') {
                var inner = cur.ToString();
                cur = outer.Pop();
                for (int t = counts.Pop(); t > 0; t--) cur.Append(inner);
            }
            else cur.Append(c);
        }
        return cur.ToString();
    }
}
```

```java
class Solution {
    public String decodeString(String s) {
        Deque<Integer> counts = new ArrayDeque<>();
        Deque<StringBuilder> outer = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') { counts.push(k); outer.push(cur); cur = new StringBuilder(); k = 0; }
            else if (c == ']') {
                String inner = cur.toString();
                cur = outer.pop();
                cur.append(inner.repeat(counts.pop()));
            }
            else cur.append(c);
        }
        return cur.toString();
    }
}
```

```python
class Solution:
    def decodeString(self, s: str) -> str:
        stack, cur, k = [], "", 0
        for c in s:
            if c.isdigit():
                k = k * 10 + int(c)
            elif c == '[':
                stack.append((cur, k))
                cur, k = "", 0
            elif c == ']':
                prev, times = stack.pop()
                cur = prev + cur * times
            else:
                cur += c
        return cur
```

```cpp
class Solution {
public:
    string decodeString(string s) {
        stack<int> counts;
        stack<string> outer;
        string cur;
        int k = 0;
        for (char c : s) {
            if (isdigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') { counts.push(k); outer.push(cur); cur = ""; k = 0; }
            else if (c == ']') {
                string inner = cur;
                cur = outer.top(); outer.pop();
                for (int r = counts.top(); r > 0; r--) cur += inner;
                counts.pop();
            }
            else cur += c;
        }
        return cur;
    }
};
```

### Complexity
- **Time:** O(output length)
- **Space:** O(output length)

## Approach 2: Recursive descent
### Algorithm
1. Keep an index `i` shared by all calls.
2. `Decode()`: loop while `i < n` and `s[i] != ']'`. Digit → build `k`. `[` → `inner = Decode()`, skip `]`, append `inner` k times, reset k. Letter → append.
3. Return the built string; the top-level call decodes the whole input.

```csharp
public class Solution {
    private int i;
    public string DecodeString(string s) { i = 0; return Decode(s); }
    private string Decode(string s) {
        var sb = new StringBuilder();
        int k = 0;
        while (i < s.Length && s[i] != ']') {
            char c = s[i++];
            if (char.IsDigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') {
                string inner = Decode(s);
                i++;                                  // skip ']'
                for (; k > 0; k--) sb.Append(inner);
            }
            else sb.Append(c);
        }
        return sb.ToString();
    }
}
```

```java
class Solution {
    private int i;
    public String decodeString(String s) { i = 0; return decode(s); }
    private String decode(String s) {
        StringBuilder sb = new StringBuilder();
        int k = 0;
        while (i < s.length() && s.charAt(i) != ']') {
            char c = s.charAt(i++);
            if (Character.isDigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') {
                String inner = decode(s);
                i++;                                  // skip ']'
                sb.append(inner.repeat(k));
                k = 0;
            }
            else sb.append(c);
        }
        return sb.toString();
    }
}
```

```python
class Solution:
    def decodeString(self, s: str) -> str:
        i = 0
        def decode():
            nonlocal i
            out, k = [], 0
            while i < len(s) and s[i] != ']':
                c = s[i]
                i += 1
                if c.isdigit():
                    k = k * 10 + int(c)
                elif c == '[':
                    inner = decode()
                    i += 1                            # skip ']'
                    out.append(inner * k)
                    k = 0
                else:
                    out.append(c)
            return ''.join(out)
        return decode()
```

```cpp
class Solution {
public:
    string decodeString(string s) { i = 0; return decode(s); }
private:
    size_t i = 0;
    string decode(const string& s) {
        string out;
        int k = 0;
        while (i < s.size() && s[i] != ']') {
            char c = s[i++];
            if (isdigit(c)) k = k * 10 + (c - '0');
            else if (c == '[') {
                string inner = decode(s);
                i++;                               // skip ']'
                while (k-- > 0) out += inner;
                k = 0;
            }
            else out += c;
        }
        return out;
    }
};
```

### Dry run — `"3[a2[c]]"`
| call | reads | returns |
|------|-------|---------|
| top | `3`, `[` → calls A | |
| A | `a`, `2`, `[` → calls B | |
| B | `c`, stops at `]` | `"c"` |
| A | appends `"c"×2`, skips `]`, stops at `]` | `"acc"` |
| top | appends `"acc"×3`, skips `]`, end | **`"accaccacc"`** |

### Complexity
- **Time:** O(output length)
- **Space:** O(output length), plus O(nesting depth) of stack.

## Explain
Either is accepted. Here, give the recursive version and point out how the grammar maps to code: a call per bracketed group, with the shared index only moving forward. That's the template for any nested-expression parser (*Parsing A Boolean Expression*, calculators, JSON).
