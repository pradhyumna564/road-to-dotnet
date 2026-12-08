# 20. Valid Parentheses
note: Push openers; every closer must match the opener on top of the stack.

## Problem
A string holds only the brackets ()[]{}. Decide whether every bracket is closed by the right type in the right order.

## Hint 1
The most recently opened bracket must be the first one closed. Which data structure gives you "most recent first"?

## Hint 2
Push each opening bracket onto a stack. On a closing bracket, the top of the stack must be its partner.

## Hint 3
Fail if the stack is empty when a closer arrives or the top doesn't match. At the end the stack must be empty.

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

## Solution
```csharp
public class Solution {
    public bool IsValid(string s) {
        var stack = new Stack<char>();
        foreach (var c in s) {
            if (c == '(') stack.Push(')');
            else if (c == '[') stack.Push(']');
            else if (c == '{') stack.Push('}');
            else if (stack.Count == 0 || stack.Pop() != c) return false;
        }
        return stack.Count == 0;
    }
}
```

```java
class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '[') stack.push(']');
            else if (c == '{') stack.push('}');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }
}
```

```python
class Solution:
    def isValid(self, s: str) -> bool:
        pairs = {"(": ")", "[": "]", "{": "}"}
        stack = []
        for c in s:
            if c in pairs:
                stack.append(pairs[c])  # remember the closer we expect
            elif not stack or stack.pop() != c:
                return False
        return not stack
```

## Explain
**Time** O(n), **space** O(n). A neat trick: push the expected closer instead of the opener, then just compare.
