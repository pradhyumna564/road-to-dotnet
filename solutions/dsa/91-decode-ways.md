# 91. Decode Ways
note: ways(i) = ways(i − 1) if s[i − 1] isn't '0', plus ways(i − 2) if s[i−2..i−1] is 10–26.

## Problem
Letters A–Z are encoded as 1–26. Given a string of digits, count how many ways it can be decoded back into letters.

## Hint 1
Look at the end of the prefix of length i: the last letter used either one digit or two digits.

## Hint 2
One digit works if it's 1–9 (not '0'). Two digits work if they form a number from 10 to 26.

## Hint 3
dp[i] = (one-digit ok ? dp[i − 1] : 0) + (two-digit ok ? dp[i − 2] : 0), with dp[0] = 1. Keep only two variables.

## Starter
```csharp
public class Solution {
    public int NumDecodings(string s) {
        
    }
}
```

```java
class Solution {
    public int numDecodings(String s) {
        
    }
}
```

```python
class Solution:
    def numDecodings(self, s: str) -> int:
        pass
```

```cpp
class Solution {
public:
    int numDecodings(string s) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int NumDecodings(string s) {
        int prev2 = 1, prev1 = s[0] == '0' ? 0 : 1;     // dp[i-2], dp[i-1]
        for (int i = 2; i <= s.Length; i++) {
            int cur = 0;
            if (s[i - 1] != '0') cur += prev1;
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) cur += prev2;
            (prev2, prev1) = (prev1, cur);
        }
        return prev1;
    }
}
```

```java
class Solution {
    public int numDecodings(String s) {
        int prev2 = 1, prev1 = s.charAt(0) == '0' ? 0 : 1;
        for (int i = 2; i <= s.length(); i++) {
            int cur = 0;
            if (s.charAt(i - 1) != '0') cur += prev1;
            int two = Integer.parseInt(s.substring(i - 2, i));
            if (two >= 10 && two <= 26) cur += prev2;
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }
}
```

```python
class Solution:
    def numDecodings(self, s: str) -> int:
        prev2, prev1 = 1, 0 if s[0] == "0" else 1  # dp[i-2], dp[i-1]
        for i in range(2, len(s) + 1):
            cur = 0
            if s[i - 1] != "0":
                cur += prev1
            if 10 <= int(s[i - 2:i]) <= 26:
                cur += prev2
            prev2, prev1 = prev1, cur
        return prev1
```

```cpp
class Solution {
public:
    int numDecodings(string s) {
        int prev2 = 1, prev1 = s[0] == '0' ? 0 : 1;
        for (int i = 2; i <= (int)s.size(); i++) {
            int cur = 0;
            if (s[i - 1] != '0') cur += prev1;     // last digit on its own
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) cur += prev2;   // last two digits together
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }
};
```

## Explain
**Time** O(n), **space** O(1). Zeros are the tricky part: "06" is not a valid code.
