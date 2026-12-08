# 344. Reverse String
note: Swap the ends and walk inward — recursively it's "swap outer pair, then reverse the inside".

## Problem
Reverse an array of characters in place using O(1) extra memory.

## Hint 1
The first and last characters trade places. What's left in the middle is a smaller version of the same problem.

## Hint 2
Recursion: swap s[l] and s[r], then reverse(l + 1, r − 1). Stop when l ≥ r.

## Hint 3
The loop version with two pointers does the same work with no call stack.

## Starter
```csharp
public class Solution {
    public void ReverseString(char[] s) {
        
    }
}
```

```java
class Solution {
    public void reverseString(char[] s) {
        
    }
}
```

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        pass
```

## Solution
```csharp
public class Solution {
    public void ReverseString(char[] s) {
        for (int l = 0, r = s.Length - 1; l < r; l++, r--)
            (s[l], s[r]) = (s[r], s[l]);
    }
}
```

```java
class Solution {
    public void reverseString(char[] s) {
        for (int l = 0, r = s.length - 1; l < r; l++, r--) {
            char t = s[l]; s[l] = s[r]; s[r] = t;
        }
    }
}
```

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        l, r = 0, len(s) - 1
        while l < r:
            s[l], s[r] = s[r], s[l]
            l, r = l + 1, r - 1
```

## Explain
**Time** O(n), **space** O(1) with the loop (O(n) stack for the recursive version).
