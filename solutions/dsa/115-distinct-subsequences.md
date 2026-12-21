# 115. Distinct Subsequences
note: dp[i][j] = ways to form t[:j] from s[:i]; if s[i−1] == t[j−1] you may use it (dp[i−1][j−1]) or skip it (dp[i−1][j]).

## Problem
Count how many distinct subsequences of s are equal to t (choose positions of s in order whose letters spell t).

## Hint 1
Walk through s one character at a time and ask, for each prefix of t, how many ways it can be formed so far.

## Hint 2
A character of s can always be skipped. If it equals t[j − 1], it can also be used as the last character of t[:j].

## Hint 3
With a 1-D array dp[j] (dp[0] = 1), update j from high to low: if s[i] == t[j − 1], dp[j] += dp[j − 1]. Going downward avoids reusing the same character twice.

## Starter
```csharp
public class Solution {
    public int NumDistinct(string s, string t) {
        
    }
}
```

```java
class Solution {
    public int numDistinct(String s, String t) {
        
    }
}
```

```python
class Solution:
    def numDistinct(self, s: str, t: str) -> int:
        pass
```

```cpp
class Solution {
public:
    int numDistinct(string s, string t) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int NumDistinct(string s, string t) {
        var dp = new long[t.Length + 1];
        dp[0] = 1;
        foreach (var ch in s)
            for (int j = t.Length; j >= 1; j--)
                if (t[j - 1] == ch) dp[j] += dp[j - 1];
        return (int)dp[t.Length];
    }
}
```

```java
class Solution {
    public int numDistinct(String s, String t) {
        long[] dp = new long[t.length() + 1];
        dp[0] = 1;
        for (char ch : s.toCharArray())
            for (int j = t.length(); j >= 1; j--)
                if (t.charAt(j - 1) == ch) dp[j] += dp[j - 1];
        return (int) dp[t.length()];
    }
}
```

```python
class Solution:
    def numDistinct(self, s: str, t: str) -> int:
        dp = [1] + [0] * len(t)
        for ch in s:
            for j in range(len(t), 0, -1):  # downwards: use each char of s once
                if t[j - 1] == ch:
                    dp[j] += dp[j - 1]
        return dp[len(t)]
```

```cpp
class Solution {
public:
    int numDistinct(string s, string t) {
        vector<unsigned long long> dp(t.size() + 1, 0);   // dp[j]: ways to form t[0..j)
        dp[0] = 1;
        for (char ch : s)
            for (int j = t.size(); j >= 1; j--)    // backwards so ch is used once per step
                if (t[j - 1] == ch) dp[j] += dp[j - 1];
        return (int)dp[t.size()];
    }
};
```

## Explain
**Time** O(m · n), **space** O(n).
