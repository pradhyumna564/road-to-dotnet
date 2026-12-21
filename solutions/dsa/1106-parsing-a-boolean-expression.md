# 1106. Parsing A Boolean Expression
note: Recursive descent over the grammar t | f | !(e) | &(e,…) | |(e,…) — parse one expression at a shared index, recursing into each argument.
tags: String, Stack, Recursion

## Problem
A boolean expression is one of:
- `t` (true) or `f` (false);
- `!(e)`, the NOT of one expression;
- `&(e1,e2,…)`, the AND of one or more expressions;
- `|(e1,e2,…)`, the OR of one or more expressions.

Given a valid expression string, return its value.

## Examples
**Example 1**
```text
Input:  expression = "&(|(f))"
Output: false
```
`|(f)` is false, and `&(false)` is false.

**Example 2**
```text
Input:  expression = "|(f,f,f,t)"
Output: true
```

**Example 3**
```text
Input:  expression = "!(&(f,t))"
Output: true
```
`&(f,t)` is false, and its NOT is true.

## Constraints
- 1 ≤ expression.length ≤ 2 × 10^4
- Each character is one of `( ) & | ! t f ,`
- The expression is always valid.

## Hint 1
The grammar is recursive: the arguments inside `&( … )` are themselves full expressions. A function `Parse()` that reads **one** expression starting at a shared index can call itself for each argument.

## Hint 2
In `Parse()`, look at the current character. `t`/`f`: consume it and return. Otherwise remember the operator, skip it and `(`, then parse arguments separated by `,` until `)`.

## Hint 3
Alternatively, use a stack: push every character except commas; on `)`, pop values until `(`, pop the operator, and push the single `t`/`f` result.

## Starter
```csharp
public class Solution {
    public bool ParseBoolExpr(string expression) {
        
    }
}
```

```java
class Solution {
    public boolean parseBoolExpr(String expression) {
        
    }
}
```

```python
class Solution:
    def parseBoolExpr(self, expression: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool parseBoolExpr(string expression) {

    }
};
```

## Tests
- `Solution().parseBoolExpr("&(|(f))")` => `False`
- `Solution().parseBoolExpr("|(f,f,f,t)")` => `True`
- `Solution().parseBoolExpr("!(&(f,t))")` => `True`
- `Solution().parseBoolExpr("t")` => `True`
- `Solution().parseBoolExpr("&(t,!(f),|(f,t))")` => `True`
- `Solution().parseBoolExpr("|(&(t,f,t),!(t))")` => `False`

## Understanding
This is a tiny programming language. The general tool for evaluating nested expressions is a **recursive descent parser**: one function per grammar rule, consuming characters from left to right. The stack approach does the same evaluation bottom-up, without recursion. That matters when nesting can be very deep: Python's default recursion limit is about 1,000 levels.

## Approach 1: Stack
### Algorithm
1. For each character: skip `,`. If it's not `)`, push it.
2. On `)`: pop values (`t`/`f`) until `(`, then pop `(` and the operator.
3. Compute: `!` → NOT the single value; `&` → true if no `f`; `|` → true if any `t`. Push `t` or `f`.
4. The final stack top is the answer.

```csharp
public class Solution {
    public bool ParseBoolExpr(string expression) {
        var st = new Stack<char>();
        foreach (char c in expression) {
            if (c == ',') continue;
            if (c != ')') { st.Push(c); continue; }
            bool hasT = false, hasF = false;
            while (st.Peek() != '(') { if (st.Pop() == 't') hasT = true; else hasF = true; }
            st.Pop();                                    // '('
            char op = st.Pop();
            bool v = op == '!' ? hasF : op == '&' ? !hasF : hasT;
            st.Push(v ? 't' : 'f');
        }
        return st.Peek() == 't';
    }
}
```

```java
class Solution {
    public boolean parseBoolExpr(String expression) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : expression.toCharArray()) {
            if (c == ',') continue;
            if (c != ')') { st.push(c); continue; }
            boolean hasT = false, hasF = false;
            while (st.peek() != '(') { if (st.pop() == 't') hasT = true; else hasF = true; }
            st.pop();                                    // '('
            char op = st.pop();
            boolean v = op == '!' ? hasF : op == '&' ? !hasF : hasT;
            st.push(v ? 't' : 'f');
        }
        return st.peek() == 't';
    }
}
```

```python
class Solution:
    def parseBoolExpr(self, expression: str) -> bool:
        st = []
        for c in expression:
            if c == ',':
                continue
            if c != ')':
                st.append(c)
                continue
            vals = set()
            while st[-1] != '(':
                vals.add(st.pop())
            st.pop()                                     # '('
            op = st.pop()
            if op == '!':
                v = 'f' in vals
            elif op == '&':
                v = 'f' not in vals
            else:
                v = 't' in vals
            st.append('t' if v else 'f')
        return st[-1] == 't'
```

```cpp
class Solution {
public:
    bool parseBoolExpr(string expression) {
        stack<char> st;
        for (char c : expression) {
            if (c == ',') continue;
            if (c != ')') { st.push(c); continue; }
            bool hasT = false, hasF = false;
            while (st.top() != '(') { if (st.top() == 't') hasT = true; else hasF = true; st.pop(); }
            st.pop();                              // '('
            char op = st.top(); st.pop();
            bool v = op == '!' ? hasF : op == '&' ? !hasF : hasT;
            st.push(v ? 't' : 'f');
        }
        return st.top() == 't';
    }
};
```

### Complexity
- **Time:** O(n) — every character is pushed and popped at most once.
- **Space:** O(n)

## Approach 2: Recursive descent
### Algorithm
1. Shared index `i`. `Parse()`: `c = s[i++]`.
2. `t` → true, `f` → false.
3. Otherwise `c` is an operator: skip `(`; repeatedly `v = Parse()`, fold it into the result (`&` / `|`, or remember it for `!`), then consume the `,` or `)` that follows; stop after `)`.
4. Return the result (negated for `!`).

```csharp
public class Solution {
    private int i;
    public bool ParseBoolExpr(string expression) { i = 0; return Parse(expression); }
    private bool Parse(string s) {
        char c = s[i++];
        if (c == 't') return true;
        if (c == 'f') return false;
        i++;                                             // '('
        bool res = c == '&';                             // identity: & → true, | → false
        bool last;
        while (true) {
            last = Parse(s);
            if (c == '&') res &= last;
            else if (c == '|') res |= last;
            if (s[i++] == ')') break;                    // consume ',' or ')'
        }
        return c == '!' ? !last : res;
    }
}
```

```java
class Solution {
    private int i;
    public boolean parseBoolExpr(String expression) { i = 0; return parse(expression); }
    private boolean parse(String s) {
        char c = s.charAt(i++);
        if (c == 't') return true;
        if (c == 'f') return false;
        i++;                                             // '('
        boolean res = c == '&';                          // identity: & → true, | → false
        boolean last;
        while (true) {
            last = parse(s);
            if (c == '&') res &= last;
            else if (c == '|') res |= last;
            if (s.charAt(i++) == ')') break;             // consume ',' or ')'
        }
        return c == '!' ? !last : res;
    }
}
```

```python
class Solution:
    def parseBoolExpr(self, expression: str) -> bool:
        s, i = expression, 0
        def parse():
            nonlocal i
            c = s[i]
            i += 1
            if c == 't':
                return True
            if c == 'f':
                return False
            i += 1                                       # '('
            res, last = c == '&', False
            while True:
                last = parse()
                if c == '&':
                    res = res and last
                elif c == '|':
                    res = res or last
                closing = s[i] == ')'
                i += 1                                   # ',' or ')'
                if closing:
                    break
            return (not last) if c == '!' else res
        return parse()
```

```cpp
class Solution {
public:
    bool parseBoolExpr(string expression) { i = 0; return parse(expression); }
private:
    size_t i = 0;
    bool parse(const string& s) {
        char c = s[i++];
        if (c == 't') return true;
        if (c == 'f') return false;
        i++;                                       // '('
        bool res = c == '&';                       // identity: & → true, | → false
        bool last;
        while (true) {
            last = parse(s);
            if (c == '&') res &= last;
            else if (c == '|') res |= last;
            if (s[i++] == ')') break;              // consume ',' or ')'
        }
        return c == '!' ? !last : res;
    }
};
```

### Dry run — `"!(&(f,t))"`
| call | reads | returns |
|------|-------|---------|
| A | `!`, `(` → calls B | |
| B | `&`, `(` → `f` (res = false), `,`, `t` (res = false), `)` | false |
| A | last = false, reads `)` | NOT false = **true** |

### Complexity
- **Time:** O(n)
- **Space:** O(nesting depth) call stack

## Explain
Present the recursive parser as the general technique and note that it maps one-to-one onto the grammar. The stack version is a good alternative when the nesting could be extremely deep. Mention short-circuiting (stop evaluating `&` after a false) only as an optimisation; you still have to consume the characters.
