# 150. Evaluate Reverse Polish Notation
note: Numbers go on a stack; an operator pops two (right first), applies itself, and pushes the result.

## Problem
Evaluate an arithmetic expression written in postfix (Reverse Polish) notation given as a list of tokens. Division truncates toward zero.

## Hint 1
In postfix, an operator always applies to the two most recent values that haven't been used yet.

## Hint 2
Push numbers onto a stack. On an operator, pop b then a (order matters for − and ÷) and push a op b.

## Hint 3
Watch division: it must truncate toward zero. In Python use int(a / b), not a // b.

## Starter
```csharp
public class Solution {
    public int EvalRPN(string[] tokens) {
        
    }
}
```

```java
class Solution {
    public int evalRPN(String[] tokens) {
        
    }
}
```

```python
class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int EvalRPN(string[] tokens) {
        var st = new Stack<int>();
        foreach (var t in tokens) {
            if (t is "+" or "-" or "*" or "/") {
                int b = st.Pop(), a = st.Pop();
                st.Push(t switch { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b });
            } else st.Push(int.Parse(t));
        }
        return st.Pop();
    }
}
```

```java
class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String t : tokens) {
            switch (t) {
                case "+" -> st.push(st.pop() + st.pop());
                case "*" -> st.push(st.pop() * st.pop());
                case "-" -> { int b = st.pop(), a = st.pop(); st.push(a - b); }
                case "/" -> { int b = st.pop(), a = st.pop(); st.push(a / b); }
                default -> st.push(Integer.parseInt(t));
            }
        }
        return st.pop();
    }
}
```

```python
class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        st = []
        for t in tokens:
            if t in "+-*/" and len(t) == 1:
                b, a = st.pop(), st.pop()
                if t == "+": st.append(a + b)
                elif t == "-": st.append(a - b)
                elif t == "*": st.append(a * b)
                else: st.append(int(a / b))  # truncate toward zero
            else:
                st.append(int(t))
        return st[0]
```

## Explain
**Time** O(n), **space** O(n). The single value left on the stack is the result.
