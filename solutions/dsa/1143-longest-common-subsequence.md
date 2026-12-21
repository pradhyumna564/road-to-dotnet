# 1143. Longest Common Subsequence
note: dp[i][j] = LCS of the first i chars of a and first j of b: match → dp[i−1][j−1] + 1, else max(dp[i−1][j], dp[i][j−1]).

## Problem
Return the length of the longest subsequence (characters in order, not necessarily adjacent) that two strings have in common.

## Hint 1
Compare the last characters of the two prefixes you're looking at.

## Hint 2
If they match, that character extends the LCS of both shorter prefixes. If not, drop the last char from one string or the other and take the better result.

## Hint 3
Fill an (m + 1) × (n + 1) table where row 0 and column 0 are 0. The answer is in the bottom-right cell.

## Starter
```csharp
public class Solution {
    public int LongestCommonSubsequence(string a, string b) {
        
    }
}
```

```java
class Solution {
    public int longestCommonSubsequence(String a, String b) {
        
    }
}
```

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        pass
```

```cpp
class Solution {
public:
    int longestCommonSubsequence(string a, string b) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int LongestCommonSubsequence(string a, string b) {
        var dp = new int[a.Length + 1, b.Length + 1];
        for (int i = 1; i <= a.Length; i++)
            for (int j = 1; j <= b.Length; j++)
                dp[i, j] = a[i - 1] == b[j - 1] ? dp[i - 1, j - 1] + 1 : Math.Max(dp[i - 1, j], dp[i, j - 1]);
        return dp[a.Length, b.Length];
    }
}
```

```java
class Solution {
    public int longestCommonSubsequence(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[a.length()][b.length()];
    }
}
```

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        m, n = len(text1), len(text2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if text1[i - 1] == text2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1] + 1
                else:
                    dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]
```

```cpp
class Solution {
public:
    int longestCommonSubsequence(string a, string b) {
        int m = a.size(), n = b.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
};
```

## Explain
**Time** O(m · n), **space** O(m · n), or O(n) keeping two rows. It's the core of diff tools.
