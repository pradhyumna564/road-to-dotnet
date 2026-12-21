# 344. Reverse String
note: Swap the two ends, then reverse what's between them — recursively or with two pointers moving inwards.
tags: Two Pointers, String, Recursion

## Problem
You're given a string as an array of characters `s`. Reverse it **in place**, using O(1) extra memory, and return nothing.

## Examples
**Example 1**
```text
Input:  s = ["r","a","d","a","r","s"]
Output: ["s","r","a","d","a","r"]
```

**Example 2**
```text
Input:  s = ["H","i"]
Output: ["i","H"]
```

**Example 3**
```text
Input:  s = ["x"]
Output: ["x"]
```

## Constraints
- 1 ≤ s.length ≤ 10^5
- Each `s[i]` is a printable ASCII character.

## Hint 1
After reversing, the first and last characters have swapped places. What about the second and second-to-last?

## Hint 2
Recursively: swap the two ends, then reverse the part in between, which is a smaller version of the same problem.

## Hint 3
The recursion is O(n) deep. Two indexes moving towards each other do the same swaps with O(1) space.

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

```cpp
class Solution {
public:
    void reverseString(vector<char>& s) {

    }
};
```

## Tests
- `in_place(Solution().reverseString, list("radars"))` => `list("sradar")`
- `in_place(Solution().reverseString, ["H", "i"])` => `["i", "H"]`
- `in_place(Solution().reverseString, ["x"])` => `["x"]`
- `in_place(Solution().reverseString, list("abcde"))` => `list("edcba")`

## Understanding
"In place" means you must modify the array you were given; the tests check that same array afterwards. The recursive version is a good first recursion exercise, but note its hidden cost: O(n) stack frames, which breaks the O(1) memory requirement (and in Python, the default recursion limit of 1,000).

## Approach 1: Recursive swap of the ends
### Intuition
Base case: zero or one character between `l` and `r`, so nothing to do. Otherwise swap `s[l]` and `s[r]` and recurse on `l + 1 .. r − 1`.

```csharp
public class Solution {
    public void ReverseString(char[] s) => Rev(s, 0, s.Length - 1);
    private void Rev(char[] s, int l, int r) {
        if (l >= r) return;
        (s[l], s[r]) = (s[r], s[l]);
        Rev(s, l + 1, r - 1);
    }
}
```

```java
class Solution {
    public void reverseString(char[] s) { rev(s, 0, s.length - 1); }
    private void rev(char[] s, int l, int r) {
        if (l >= r) return;
        char t = s[l]; s[l] = s[r]; s[r] = t;
        rev(s, l + 1, r - 1);
    }
}
```

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        def rev(l, r):
            if l >= r:
                return
            s[l], s[r] = s[r], s[l]
            rev(l + 1, r - 1)
        rev(0, len(s) - 1)
```

```cpp
class Solution {
public:
    void reverseString(vector<char>& s) { rev(s, 0, (int)s.size() - 1); }
private:
    void rev(vector<char>& s, int l, int r) {
        if (l >= r) return;
        swap(s[l], s[r]);
        rev(s, l + 1, r - 1);
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) call stack (n/2 frames)

## Approach 2: Two pointers
### Algorithm
1. `l = 0`, `r = n − 1`.
2. While `l < r`: swap `s[l]` and `s[r]`, `l++`, `r--`.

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

```cpp
class Solution {
public:
    void reverseString(vector<char>& s) {
        for (int l = 0, r = (int)s.size() - 1; l < r; l++, r--) swap(s[l], s[r]);
    }
};
```

### Dry run — `a b c d e`
| l | r | after swap |
|---|---|------------|
| 0 | 4 | e b c d a |
| 1 | 3 | e d c b a |
| 2 | 2 | stop → **e d c b a** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Show the recursive version to demonstrate the "shrink from both ends" idea, then say it uses O(n) stack and give the two-pointer loop as the answer. It's tail recursion, so turning it into a loop is mechanical.
