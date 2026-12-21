# 678. Valid Parenthesis String
note: Track the range [lo, hi] of possible open-bracket counts; '*' widens it. Fail if hi < 0; succeed if lo can be 0 at the end.

## Problem
A string has '(', ')' and '*', where '*' can act as '(' or ')' or nothing. Decide whether some choice makes the brackets balanced.

## Hint 1
Trying all 3^k choices for the stars is far too slow. Instead, track what's possible.

## Hint 2
Keep the minimum and maximum number of unmatched '(' you could have so far. '(' raises both, ')' lowers both, '*' lowers lo and raises hi.

## Hint 3
If hi drops below 0, too many ')' — fail. Never let lo go below 0 (clamp it). At the end, balanced is possible if lo == 0.

## Starter
```csharp
public class Solution {
    public bool CheckValidString(string s) {
        
    }
}
```

```java
class Solution {
    public boolean checkValidString(String s) {
        
    }
}
```

```python
class Solution:
    def checkValidString(self, s: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool checkValidString(string s) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool CheckValidString(string s) {
        int lo = 0, hi = 0;
        foreach (var c in s) {
            if (c == '(') { lo++; hi++; }
            else if (c == ')') { lo--; hi--; }
            else { lo--; hi++; }
            if (hi < 0) return false;
            lo = Math.Max(lo, 0);
        }
        return lo == 0;
    }
}
```

```java
class Solution {
    public boolean checkValidString(String s) {
        int lo = 0, hi = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') { lo++; hi++; }
            else if (c == ')') { lo--; hi--; }
            else { lo--; hi++; }
            if (hi < 0) return false;
            lo = Math.max(lo, 0);
        }
        return lo == 0;
    }
}
```

```python
class Solution:
    def checkValidString(self, s: str) -> bool:
        lo = hi = 0  # range of possible open-bracket counts
        for c in s:
            if c == "(":
                lo, hi = lo + 1, hi + 1
            elif c == ")":
                lo, hi = lo - 1, hi - 1
            else:
                lo, hi = lo - 1, hi + 1
            if hi < 0:
                return False
            lo = max(lo, 0)
        return lo == 0
```

```cpp
class Solution {
public:
    bool checkValidString(string s) {
        int lo = 0, hi = 0;                        // range of possible open counts
        for (char c : s) {
            if (c == '(') { lo++; hi++; }
            else if (c == ')') { lo--; hi--; }
            else { lo--; hi++; }                   // '*' can be ')' or '('
            if (hi < 0) return false;
            lo = max(lo, 0);
        }
        return lo == 0;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
