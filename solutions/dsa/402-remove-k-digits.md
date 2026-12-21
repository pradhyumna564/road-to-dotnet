# 402. Remove K Digits
note: Greedy increasing stack: while k > 0 and the top digit is bigger than the incoming one, pop it; trim leftover k from the end and strip leading zeros.
tags: String, Stack, Greedy, Monotonic Stack

## Problem
Given a non-negative integer as a string `num` and an integer `k`, remove exactly `k` digits so that the remaining digits, kept in their original order, form the **smallest possible number**. Return it as a string without leading zeros (`"0"` if nothing or only zeros remain).

## Examples
**Example 1**
```text
Input:  num = "4325043", k = 3
Output: "2043"
```
Removing 4, 3 and 5 leaves 2, 0, 4, 3.

**Example 2**
```text
Input:  num = "30200", k = 1
Output: "200"
```
Removing the 3 leaves "0200", and the leading zero goes.

**Example 3**
```text
Input:  num = "9", k = 1
Output: "0"
```

## Constraints
- 1 ≤ k ≤ num.length ≤ 10^5
- `num` has only digits and no leading zeros (except `"0"` itself).

## Hint 1
Which digit matters most for the size of a number? Where should your first deletion go?

## Hint 2
Scan from the left. The first time a digit is **bigger than the digit after it**, deleting it makes the number smaller. Deleting anything earlier doesn't help, because the digits up to there are increasing.

## Hint 3
Do this in one pass with a stack: while `k > 0` and `top > incoming`, pop (`k--`). Push the incoming digit. If `k` is still positive at the end, drop digits from the end. Strip leading zeros.

## Starter
```csharp
public class Solution {
    public string RemoveKdigits(string num, int k) {
        
    }
}
```

```java
class Solution {
    public String removeKdigits(String num, int k) {
        
    }
}
```

```python
class Solution:
    def removeKdigits(self, num: str, k: int) -> str:
        pass
```

```cpp
class Solution {
public:
    string removeKdigits(string num, int k) {

    }
};
```

## Tests
- `Solution().removeKdigits("4325043", 3)` => `"2043"`
- `Solution().removeKdigits("30200", 1)` => `"200"`
- `Solution().removeKdigits("9", 1)` => `"0"`
- `Solution().removeKdigits("1432219", 3)` => `"1219"`
- `Solution().removeKdigits("12345", 2)` => `"123"`
- `Solution().removeKdigits("100", 1)` => `"0"`

## Understanding
All results have the same length, so the number is smaller when its **leftmost** differing digit is smaller. That makes a greedy choice safe: a bigger digit followed by a smaller one should always go. If the digits never decrease (`"12345"`), the largest digits are at the end, so remove from the end. Leading zeros and an empty result are the edge cases.

## Approach 1: Remove one digit at a time
### Intuition
Repeat `k` times: delete the first digit that is bigger than its right neighbour, or the last digit if there is none.

```csharp
public class Solution {
    public string RemoveKdigits(string num, int k) {
        var sb = new StringBuilder(num);
        for (int round = 0; round < k; round++) {
            int i = 0;
            while (i + 1 < sb.Length && sb[i] <= sb[i + 1]) i++;
            sb.Remove(i, 1);
        }
        string s = sb.ToString().TrimStart('0');
        return s.Length == 0 ? "0" : s;
    }
}
```

```java
class Solution {
    public String removeKdigits(String num, int k) {
        StringBuilder sb = new StringBuilder(num);
        for (int round = 0; round < k; round++) {
            int i = 0;
            while (i + 1 < sb.length() && sb.charAt(i) <= sb.charAt(i + 1)) i++;
            sb.deleteCharAt(i);
        }
        int z = 0;
        while (z < sb.length() && sb.charAt(z) == '0') z++;
        String s = sb.substring(z);
        return s.isEmpty() ? "0" : s;
    }
}
```

```python
class Solution:
    def removeKdigits(self, num: str, k: int) -> str:
        for _ in range(k):
            i = 0
            while i + 1 < len(num) and num[i] <= num[i + 1]:
                i += 1
            num = num[:i] + num[i + 1:]
        return num.lstrip("0") or "0"
```

```cpp
class Solution {
public:
    string removeKdigits(string num, int k) {
        for (int round = 0; round < k; round++) {
            size_t i = 0;
            while (i + 1 < num.size() && num[i] <= num[i + 1]) i++;
            num.erase(i, 1);                       // first digit bigger than the next one
        }
        size_t z = num.find_first_not_of('0');
        return z == string::npos ? "0" : num.substr(z);
    }
};
```

### Complexity
- **Time:** O(n · k)
- **Space:** O(n)

## Approach 2: Greedy monotonic stack
### Algorithm
1. For each digit `d`: while `k > 0`, the stack is non-empty and `top > d`: pop, `k--`. Push `d`.
2. While `k > 0`: pop, `k--` (remove from the end).
3. Strip leading zeros; return `"0"` if nothing is left.

```csharp
public class Solution {
    public string RemoveKdigits(string num, int k) {
        var st = new StringBuilder();                    // used as a stack
        foreach (char d in num) {
            while (k > 0 && st.Length > 0 && st[st.Length - 1] > d) { st.Length--; k--; }
            st.Append(d);
        }
        st.Length -= k;                                  // still have deletions: cut from the end
        int z = 0;
        while (z < st.Length && st[z] == '0') z++;
        return z == st.Length ? "0" : st.ToString(z, st.Length - z);
    }
}
```

```java
class Solution {
    public String removeKdigits(String num, int k) {
        StringBuilder st = new StringBuilder();          // used as a stack
        for (char d : num.toCharArray()) {
            while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > d) { st.deleteCharAt(st.length() - 1); k--; }
            st.append(d);
        }
        st.setLength(st.length() - k);                   // still have deletions: cut from the end
        int z = 0;
        while (z < st.length() && st.charAt(z) == '0') z++;
        return z == st.length() ? "0" : st.substring(z);
    }
}
```

```python
class Solution:
    def removeKdigits(self, num: str, k: int) -> str:
        st = []
        for d in num:
            while k and st and st[-1] > d:
                st.pop()
                k -= 1
            st.append(d)
        if k:
            st = st[:-k]                          # still have deletions: cut from the end
        return "".join(st).lstrip("0") or "0"
```

```cpp
class Solution {
public:
    string removeKdigits(string num, int k) {
        string st;                                 // used as a stack
        for (char d : num) {
            while (k > 0 && !st.empty() && st.back() > d) { st.pop_back(); k--; }
            st.push_back(d);
        }
        st.resize(st.size() - k);                  // still have deletions: cut from the end
        size_t z = st.find_first_not_of('0');
        return z == string::npos ? "0" : st.substr(z);
    }
};
```

### Dry run — `num = "4325043"`, `k = 3`
| d | pops | k | stack |
|---|------|---|-------|
| 4 | | 3 | 4 |
| 3 | 4 | 2 | 3 |
| 2 | 3 | 1 | 2 |
| 5 | | 1 | 2 5 |
| 0 | 5 | 0 | 2 0 |
| 4 | | 0 | 2 0 4 |
| 3 | (k = 0) | 0 | 2 0 4 3 |

The result is **"2043"**.

### Complexity
- **Time:** O(n) — each digit is pushed and popped at most once.
- **Space:** O(n)

## Explain
Give Approach 2 and justify the greedy: the leftmost position where a digit can be made smaller decides the comparison. Don't forget the three edge cases: leftover `k` (cut from the end), leading zeros, and an empty result. The same stack solves *Remove Duplicate Letters* (316) and *Smallest Subsequence of Distinct Characters* (1081), with an extra "does this letter appear later?" check.
