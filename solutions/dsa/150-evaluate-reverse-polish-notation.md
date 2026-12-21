# 150. Evaluate Reverse Polish Notation
note: Push numbers; on an operator pop b then a, push a op b; division truncates toward zero.
tags: Array, Math, Stack

## Problem
You're given an arithmetic expression in **Reverse Polish Notation** (postfix) as a list of tokens. Each token is an integer or one of `+ - * /`. An operator applies to the two values just before it. Evaluate the expression and return the result. Division between integers **truncates toward zero**. The input is always a valid expression, and no division by zero happens.

## Examples
**Example 1**
```text
Input:  tokens = ["3", "4", "+", "2", "*"]
Output: 14
```
(3 + 4) × 2 = 14.

**Example 2**
```text
Input:  tokens = ["7", "2", "-", "3", "/"]
Output: 1
```
(7 − 2) / 3 = 5 / 3, which truncates to 1.

**Example 3**
```text
Input:  tokens = ["-7", "2", "/"]
Output: -3
```
−7 / 2 = −3.5, which truncates toward zero to −3 (not −4).

## Constraints
- 1 ≤ tokens.length ≤ 10^4
- Each token is an operator or an integer in [−200, 200].
- Every intermediate result fits in a 32-bit integer.

## Hint 1
When you meet an operator, its two operands are the two most recent values not yet used. Which structure gives you "most recent" for free?

## Hint 2
Push numbers onto a stack. On an operator, pop two values, compute, and push the result back.

## Hint 3
The **first** value you pop is the **right** operand. And in Python, `//` floors, so use `int(a / b)` to truncate.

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

```cpp
class Solution {
public:
    int evalRPN(vector<string>& tokens) {

    }
};
```

## Tests
- `Solution().evalRPN(["3", "4", "+", "2", "*"])` => `14`
- `Solution().evalRPN(["7", "2", "-", "3", "/"])` => `1`
- `Solution().evalRPN(["-7", "2", "/"])` => `-3`
- `Solution().evalRPN(["42"])` => `42`
- `Solution().evalRPN(["5", "1", "2", "+", "4", "*", "+", "3", "-"])` => `14`

## Understanding
Postfix needs no parentheses and no precedence rules, because the order of the tokens *is* the order of evaluation. Two traps: operand order for `-` and `/`, and negative numbers such as `"-7"`, which are numbers, not operators. Checking `tok == "-"` (the whole token), not `tok[0]`, avoids that.

## Approach 1: Collapse the list in place
### Intuition
Find the first operator. The two tokens right before it are its operands. Replace those three tokens with the result and repeat until one token is left.

```csharp
public class Solution {
    public int EvalRPN(string[] tokens) {
        var t = new List<string>(tokens);
        while (t.Count > 1) {
            int i = t.FindIndex(x => x is "+" or "-" or "*" or "/");
            int a = int.Parse(t[i - 2]), b = int.Parse(t[i - 1]);
            int r = t[i] switch { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b };
            t.RemoveRange(i - 2, 3);
            t.Insert(i - 2, r.ToString());
        }
        return int.Parse(t[0]);
    }
}
```

```java
class Solution {
    public int evalRPN(String[] tokens) {
        List<String> t = new ArrayList<>(Arrays.asList(tokens));
        while (t.size() > 1) {
            int i = 0;
            while (!"+-*/".contains(t.get(i)) || t.get(i).length() != 1) i++;
            int a = Integer.parseInt(t.get(i - 2)), b = Integer.parseInt(t.get(i - 1));
            int r = switch (t.get(i)) { case "+" -> a + b; case "-" -> a - b; case "*" -> a * b; default -> a / b; };
            for (int k = 0; k < 3; k++) t.remove(i - 2);
            t.add(i - 2, String.valueOf(r));
        }
        return Integer.parseInt(t.get(0));
    }
}
```

```python
class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        t = list(tokens)
        while len(t) > 1:
            i = next(k for k, x in enumerate(t) if x in ("+", "-", "*", "/"))
            a, b = int(t[i - 2]), int(t[i - 1])
            r = {"+": a + b, "-": a - b, "*": a * b}.get(t[i]) if t[i] != "/" else int(a / b)
            t[i - 2:i + 1] = [str(r)]
        return int(t[0])
```

```cpp
class Solution {
public:
    int evalRPN(vector<string>& tokens) {
        vector<string> t = tokens;
        auto isOp = [](const string& x) { return x.size() == 1 && string("+-*/").find(x) != string::npos; };
        while (t.size() > 1) {
            size_t i = 0;
            while (!isOp(t[i])) i++;                // first operator
            int a = stoi(t[i - 2]), b = stoi(t[i - 1]);
            int r = t[i] == "+" ? a + b : t[i] == "-" ? a - b : t[i] == "*" ? a * b : a / b;
            t.erase(t.begin() + i - 2, t.begin() + i + 1);
            t.insert(t.begin() + i - 2, to_string(r));
        }
        return stoi(t[0]);
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(n)

## Approach 2: Stack
### Algorithm
1. For each token: if it's an operator, pop `b`, pop `a`, push `a op b`; otherwise push the number.
2. Return the single remaining value.

```csharp
public class Solution {
    public int EvalRPN(string[] tokens) {
        var st = new Stack<int>();
        foreach (var tok in tokens) {
            if (tok is "+" or "-" or "*" or "/") {
                int b = st.Pop(), a = st.Pop();
                st.Push(tok switch { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b });
            } else st.Push(int.Parse(tok));
        }
        return st.Pop();
    }
}
```

```java
class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String tok : tokens) {
            switch (tok) {
                case "+" -> st.push(st.pop() + st.pop());
                case "*" -> st.push(st.pop() * st.pop());
                case "-" -> { int b = st.pop(), a = st.pop(); st.push(a - b); }
                case "/" -> { int b = st.pop(), a = st.pop(); st.push(a / b); }
                default -> st.push(Integer.parseInt(tok));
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
        for tok in tokens:
            if tok in ("+", "-", "*", "/"):
                b, a = st.pop(), st.pop()
                if tok == "+":
                    st.append(a + b)
                elif tok == "-":
                    st.append(a - b)
                elif tok == "*":
                    st.append(a * b)
                else:
                    st.append(int(a / b))     # truncate toward zero
            else:
                st.append(int(tok))
        return st.pop()
```

```cpp
class Solution {
public:
    int evalRPN(vector<string>& tokens) {
        stack<int> st;
        for (const string& tok : tokens) {
            if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
                int b = st.top(); st.pop();
                int a = st.top(); st.pop();
                if (tok == "+") st.push(a + b);
                else if (tok == "-") st.push(a - b);
                else if (tok == "*") st.push(a * b);
                else st.push(a / b);               // truncates toward zero, as required
            } else st.push(stoi(tok));
        }
        return st.top();
    }
};
```

### Dry run — `["7", "2", "-", "3", "/"]`
| token | action | stack |
|-------|--------|-------|
| 7 | push | 7 |
| 2 | push | 7 2 |
| - | b=2, a=7 → 5 | 5 |
| 3 | push | 5 3 |
| / | b=3, a=5 → 1 | **1** |

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Explain
Give Approach 2. Mention the two traps (operand order, truncation) before you code; interviewers look for them. If they ask how infix becomes postfix, that's Dijkstra's shunting-yard algorithm, which uses an operator stack and precedence. *Basic Calculator* in this lesson evaluates infix directly.
