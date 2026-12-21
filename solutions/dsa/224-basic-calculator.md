# 224. Basic Calculator
note: Keep result, sign and the current number; on "(" push (result, sign) and restart, on ")" finish the inner value and combine it with the popped pair.
tags: Math, String, Stack, Recursion

## Problem
Evaluate an expression string `s` that contains non-negative integers, `+`, `-`, parentheses and spaces, and return the result. `-` may also be a **unary** minus (as in `"-(2+3)"` or `"-1"`); `+` is never unary. You may not use a built-in `eval`. The expression is always valid, and every value fits in a 32-bit integer.

## Examples
**Example 1**
```text
Input:  s = "2 - (5 - 3)"
Output: 0
```

**Example 2**
```text
Input:  s = " 7-(1+(4-2))+3"
Output: 7
```
The inner parentheses give 1 + 2 = 3, and 7 − 3 + 3 = 7.

**Example 3**
```text
Input:  s = "-(2+3)"
Output: -5
```

## Constraints
- 1 ≤ s.length ≤ 3 × 10^5
- `s` contains digits, `+`, `-`, `(`, `)` and spaces.
- The expression is valid, and numbers may have several digits.

## Hint 1
Without parentheses, keep a running `result` and the `sign` of the next number. A `-` just flips the sign of what follows.

## Hint 2
A parenthesised group is a smaller expression. When you enter it, you have to remember the outer `result` and the sign in front of the group.

## Hint 3
On `(`: push `result` and `sign`, then reset both. On `)`: finish the inner result, multiply it by the popped sign, and add the popped outer result.

## Starter
```csharp
public class Solution {
    public int Calculate(string s) {
        
    }
}
```

```java
class Solution {
    public int calculate(String s) {
        
    }
}
```

```python
class Solution:
    def calculate(self, s: str) -> int:
        pass
```

```cpp
class Solution {
public:
    int calculate(string s) {

    }
};
```

## Tests
- `Solution().calculate("2 - (5 - 3)")` => `0`
- `Solution().calculate(" 7-(1+(4-2))+3")` => `7`
- `Solution().calculate("-(2+3)")` => `-5`
- `Solution().calculate("1 + 1")` => `2`
- `Solution().calculate("(1+(4+5+2)-3)+(6+8)")` => `23`
- `Solution().calculate("- (3 + (4 + 5))")` => `-12`
- `Solution().calculate("123")` => `123`

## Understanding
With only `+` and `-`, there's no precedence to handle, just nesting. Each number gets added with a sign that's the product of its own sign and the signs in front of every group it's inside. Unary minus needs no special case: it's a `-` with nothing (zero) before it. Numbers can have several digits, so build them digit by digit.

## Approach 1: Recursive descent
### Intuition
Write a function that evaluates from the current position until it reaches a `)` or the end. When it sees `(`, it calls itself; the returned value is treated just like a number.

```csharp
public class Solution {
    private int i;
    public int Calculate(string s) { i = 0; return Eval(s); }

    private int Eval(string s) {
        int result = 0, sign = 1, num = 0;
        while (i < s.Length) {
            char c = s[i++];
            if (char.IsDigit(c)) num = num * 10 + (c - '0');
            else if (c == '+' || c == '-') { result += sign * num; num = 0; sign = c == '+' ? 1 : -1; }
            else if (c == '(') num = Eval(s);              // the group acts like one number
            else if (c == ')') break;
        }
        return result + sign * num;
    }
}
```

```java
class Solution {
    private int i;
    public int calculate(String s) { i = 0; return eval(s); }

    private int eval(String s) {
        int result = 0, sign = 1, num = 0;
        while (i < s.length()) {
            char c = s.charAt(i++);
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            else if (c == '+' || c == '-') { result += sign * num; num = 0; sign = c == '+' ? 1 : -1; }
            else if (c == '(') num = eval(s);              // the group acts like one number
            else if (c == ')') break;
        }
        return result + sign * num;
    }
}
```

```python
class Solution:
    def calculate(self, s: str) -> int:
        i = 0

        def ev() -> int:
            nonlocal i
            result, sign, num = 0, 1, 0
            while i < len(s):
                c = s[i]
                i += 1
                if c.isdigit():
                    num = num * 10 + int(c)
                elif c in "+-":
                    result += sign * num
                    num, sign = 0, (1 if c == "+" else -1)
                elif c == "(":
                    num = ev()                       # the group acts like one number
                elif c == ")":
                    break
            return result + sign * num

        return ev()
```

```cpp
class Solution {
public:
    int calculate(string s) { i = 0; return eval(s); }
private:
    size_t i = 0;
    int eval(const string& s) {
        int result = 0, sign = 1, num = 0;
        while (i < s.size()) {
            char c = s[i++];
            if (isdigit(c)) num = num * 10 + (c - '0');
            else if (c == '+' || c == '-') { result += sign * num; num = 0; sign = c == '+' ? 1 : -1; }
            else if (c == '(') num = eval(s);      // the group acts like one number
            else if (c == ')') break;
        }
        return result + sign * num;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(depth of nesting) for the call stack. Very deep nesting can overflow it.

## Approach 2: Explicit stack of (result, sign)
### Algorithm
1. `result = 0`, `sign = 1`, `num = 0`, empty stack.
2. Digit: `num = num × 10 + d`.
3. `+` / `-`: `result += sign × num`, `num = 0`, `sign = ±1`.
4. `(`: push `result`, push `sign`; reset `result = 0`, `sign = 1`.
5. `)`: `result += sign × num`, `num = 0`; `result = result × pop()` (the sign), then `result += pop()` (the outer result).
6. Return `result + sign × num`.

```csharp
public class Solution {
    public int Calculate(string s) {
        var st = new Stack<int>();
        int result = 0, sign = 1, num = 0;
        foreach (char c in s) {
            if (char.IsDigit(c)) num = num * 10 + (c - '0');
            else if (c == '+' || c == '-') { result += sign * num; num = 0; sign = c == '+' ? 1 : -1; }
            else if (c == '(') { st.Push(result); st.Push(sign); result = 0; sign = 1; }
            else if (c == ')') {
                result += sign * num; num = 0;
                result *= st.Pop();                    // sign in front of the group
                result += st.Pop();                    // result before the group
            }
        }
        return result + sign * num;
    }
}
```

```java
class Solution {
    public int calculate(String s) {
        Deque<Integer> st = new ArrayDeque<>();
        int result = 0, sign = 1, num = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            else if (c == '+' || c == '-') { result += sign * num; num = 0; sign = c == '+' ? 1 : -1; }
            else if (c == '(') { st.push(result); st.push(sign); result = 0; sign = 1; }
            else if (c == ')') {
                result += sign * num; num = 0;
                result *= st.pop();                    // sign in front of the group
                result += st.pop();                    // result before the group
            }
        }
        return result + sign * num;
    }
}
```

```python
class Solution:
    def calculate(self, s: str) -> int:
        st = []
        result, sign, num = 0, 1, 0
        for c in s:
            if c.isdigit():
                num = num * 10 + int(c)
            elif c in "+-":
                result += sign * num
                num, sign = 0, (1 if c == "+" else -1)
            elif c == "(":
                st.append(result)
                st.append(sign)
                result, sign = 0, 1
            elif c == ")":
                result += sign * num
                num = 0
                result *= st.pop()                   # sign in front of the group
                result += st.pop()                   # result before the group
        return result + sign * num
```

```cpp
class Solution {
public:
    int calculate(string s) {
        stack<int> st;
        int result = 0, sign = 1, num = 0;
        for (char c : s) {
            if (isdigit(c)) num = num * 10 + (c - '0');
            else if (c == '+' || c == '-') { result += sign * num; num = 0; sign = c == '+' ? 1 : -1; }
            else if (c == '(') { st.push(result); st.push(sign); result = 0; sign = 1; }
            else if (c == ')') {
                result += sign * num; num = 0;
                result *= st.top(); st.pop();      // sign in front of the group
                result += st.top(); st.pop();      // result before the group
            }
        }
        return result + sign * num;
    }
};
```

### Dry run — `"2 - (5 - 3)"` (spaces skipped)
| char | result | sign | num | stack |
|------|--------|------|-----|-------|
| 2 | 0 | 1 | 2 | |
| - | 2 | −1 | 0 | |
| ( | 0 | 1 | 0 | 2, −1 |
| 5 | 0 | 1 | 5 | 2, −1 |
| - | 5 | −1 | 0 | 2, −1 |
| 3 | 5 | −1 | 3 | 2, −1 |
| ) | (5 − 3) × −1 + 2 = 0 | −1 | 0 | |
| end | 0 + (−1 × 0) = **0** | | | |

### Complexity
- **Time:** O(n)
- **Space:** O(depth of nesting)

## Explain
Give either approach. The recursive version is often the easiest to explain ("a group is just a number"), and the explicit stack avoids recursion-depth limits on very long inputs. If they add `*` and `/` (*Basic Calculator II/III*), keep the **last term** separately so a multiplication can be applied to it before it's added.
