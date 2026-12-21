# 72. Edit Distance
note: dp[i][j] = edits to turn a[:i] into b[:j]; equal last chars cost nothing, else 1 + min(insert, delete, replace).

## Problem
Return the minimum number of single-character inserts, deletes or replacements needed to turn one word into another.

## Hint 1
Compare the last characters of the two prefixes. If they're equal, they can be left alone.

## Hint 2
If not, the last edit was one of three: delete from a (dp[i−1][j]), insert into a (dp[i][j−1]), or replace (dp[i−1][j−1]) — each plus 1.

## Hint 3
Base cases: turning a prefix of length i into "" takes i deletions, and "" into length j takes j inserts.

## Starter
```csharp
public class Solution {
    public int MinDistance(string a, string b) {
        
    }
}
```

```java
class Solution {
    public int minDistance(String a, String b) {
        
    }
}
```

```python
class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        pass
```

```cpp
class Solution {
public:
    int minDistance(string a, string b) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MinDistance(string a, string b) {
        int m = a.Length, n = b.Length;
        var dp = new int[m + 1, n + 1];
        for (int i = 0; i <= m; i++) dp[i, 0] = i;
        for (int j = 0; j <= n; j++) dp[0, j] = j;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i, j] = a[i - 1] == b[j - 1]
                    ? dp[i - 1, j - 1]
                    : 1 + Math.Min(dp[i - 1, j - 1], Math.Min(dp[i - 1, j], dp[i, j - 1]));
        return dp[m, n];
    }
}
```

```java
class Solution {
    public int minDistance(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                    ? dp[i - 1][j - 1]
                    : 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
        return dp[m][n];
    }
}
```

```python
class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        m, n = len(word1), len(word2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(m + 1):
            dp[i][0] = i
        for j in range(n + 1):
            dp[0][j] = j
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if word1[i - 1] == word2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1]
                else:
                    dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]
```

```cpp
class Solution {
public:
    int minDistance(string a, string b) {
        int m = a.size(), n = b.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1));
        for (int i = 0; i <= m; i++) dp[i][0] = i;  // delete everything
        for (int j = 0; j <= n; j++) dp[0][j] = j;  // insert everything
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = a[i - 1] == b[j - 1]
                    ? dp[i - 1][j - 1]
                    : 1 + min({dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]});   // replace, delete, insert
        return dp[m][n];
    }
};
```

## Explain
**Time** O(m · n), **space** O(m · n) (O(n) with two rows). This is the Levenshtein distance used in spell-checkers and fuzzy search.
