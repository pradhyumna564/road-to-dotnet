# 97. Interleaving String
note: dp[i][j] = can the first i chars of s1 and first j of s2 form the first i + j chars of s3.

## Problem
Decide whether s3 can be formed by interleaving s1 and s2 — merging their characters while keeping each string's own order.

## Hint 1
If the lengths don't add up, the answer is immediately false.

## Hint 2
At any point you've used some i characters of s1 and j of s2. The next character of s3 must come from one of them.

## Hint 3
dp[i][j] is true if (dp[i−1][j] and s1[i−1] == s3[i+j−1]) or (dp[i][j−1] and s2[j−1] == s3[i+j−1]), with dp[0][0] = true.

## Starter
```csharp
public class Solution {
    public bool IsInterleave(string s1, string s2, string s3) {
        
    }
}
```

```java
class Solution {
    public boolean isInterleave(String s1, String s2, String s3) {
        
    }
}
```

```python
class Solution:
    def isInterleave(self, s1: str, s2: str, s3: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isInterleave(string s1, string s2, string s3) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool IsInterleave(string s1, string s2, string s3) {
        int m = s1.Length, n = s2.Length;
        if (m + n != s3.Length) return false;
        var dp = new bool[n + 1];
        for (int i = 0; i <= m; i++)
            for (int j = 0; j <= n; j++) {
                if (i == 0 && j == 0) { dp[0] = true; continue; }
                bool fromS1 = i > 0 && dp[j] && s1[i - 1] == s3[i + j - 1];        // dp[j] is still row i-1
                bool fromS2 = j > 0 && dp[j - 1] && s2[j - 1] == s3[i + j - 1];
                dp[j] = fromS1 || fromS2;
            }
        return dp[n];
    }
}
```

```java
class Solution {
    public boolean isInterleave(String s1, String s2, String s3) {
        int m = s1.length(), n = s2.length();
        if (m + n != s3.length()) return false;
        boolean[] dp = new boolean[n + 1];
        for (int i = 0; i <= m; i++)
            for (int j = 0; j <= n; j++) {
                if (i == 0 && j == 0) { dp[0] = true; continue; }
                boolean fromS1 = i > 0 && dp[j] && s1.charAt(i - 1) == s3.charAt(i + j - 1);
                boolean fromS2 = j > 0 && dp[j - 1] && s2.charAt(j - 1) == s3.charAt(i + j - 1);
                dp[j] = fromS1 || fromS2;
            }
        return dp[n];
    }
}
```

```python
class Solution:
    def isInterleave(self, s1: str, s2: str, s3: str) -> bool:
        m, n = len(s1), len(s2)
        if m + n != len(s3):
            return False
        dp = [False] * (n + 1)
        for i in range(m + 1):
            for j in range(n + 1):
                if i == 0 and j == 0:
                    dp[0] = True
                    continue
                from_s1 = i > 0 and dp[j] and s1[i - 1] == s3[i + j - 1]  # dp[j] is still row i-1
                from_s2 = j > 0 and dp[j - 1] and s2[j - 1] == s3[i + j - 1]
                dp[j] = from_s1 or from_s2
        return dp[n]
```

```cpp
class Solution {
public:
    bool isInterleave(string s1, string s2, string s3) {
        int m = s1.size(), n = s2.size();
        if (m + n != (int)s3.size()) return false;
        vector<bool> dp(n + 1, false);             // one row of the (m+1) x (n+1) table
        for (int i = 0; i <= m; i++)
            for (int j = 0; j <= n; j++) {
                if (i == 0 && j == 0) { dp[0] = true; continue; }
                bool fromS1 = i > 0 && dp[j] && s1[i - 1] == s3[i + j - 1];
                bool fromS2 = j > 0 && dp[j - 1] && s2[j - 1] == s3[i + j - 1];
                dp[j] = fromS1 || fromS2;
            }
        return dp[n];
    }
};
```

## Explain
**Time** O(m · n), **space** O(n) with a single row.
