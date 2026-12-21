## Grid DP
`dp[r][c]` = ways (or cost) to reach cell (r, c) from the top/left neighbours.

```csharp
int UniquePaths(int m, int n)
{
    var dp = new int[m, n];
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++)
        dp[r, c] = (r == 0 || c == 0) ? 1 : dp[r - 1, c] + dp[r, c - 1];
    return dp[m - 1, n - 1];
}
```

```java
int uniquePaths(int m, int n) {
    int[][] dp = new int[m][n];
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++)
        dp[r][c] = (r == 0 || c == 0) ? 1 : dp[r - 1][c] + dp[r][c - 1];
    return dp[m - 1][n - 1];
}
```

```python
def unique_paths(m, n):
    dp = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[m - 1][n - 1]
```

```cpp
int uniquePaths(int m, int n) {
    vector<vector<int>> dp(m, vector<int>(n));
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++)
        dp[r][c] = (r == 0 || c == 0) ? 1 : dp[r - 1][c] + dp[r][c - 1];
    return dp[m - 1][n - 1];
}
```

> **In real projects:** Counting or costing paths on a map grid — robot movement, warehouse picking routes.

## Two-string DP
`dp[i][j]` = answer for the first `i` chars of A and the first `j` chars of B.

```csharp
int LongestCommonSubsequence(string a, string b)
{
    var dp = new int[a.Length + 1, b.Length + 1];
    for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
            dp[i, j] = a[i - 1] == b[j - 1] ? dp[i - 1, j - 1] + 1 : Math.Max(dp[i - 1, j], dp[i, j - 1]);
    return dp[a.Length, b.Length];
}
```

```java
int longestCommonSubsequence(String a, String b) {
    int[][] dp = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++)
        for (int j = 1; j <= b.length(); j++)
            dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    return dp[a.length()][b.length()];
}
```

```python
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(dp[i - 1][j], dp[i][j - 1])
    return dp[len(a)][len(b)]
```

```cpp
int longestCommonSubsequence(const string& a, const string& b) {
    vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 1; i <= a.size(); i++)
        for (size_t j = 1; j <= b.size(); j++)
            dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
    return dp[a.size()][b.size()];
}
```

> **In real projects:** `git diff`, spell-checkers and fuzzy name matching use LCS and edit distance.

## 0/1 and unbounded knapsack
0/1: each item used once — loop capacity **downwards** in a 1D array. Unbounded: items reusable (*Coin Change II*) — loop capacity **upwards**.

> **In real projects:** Picking which ads, cargo or features fit a fixed budget to maximise value.

## Interval DP
`dp[l][r]` = best answer for the sub-array `l..r`, built from smaller intervals (*Burst Balloons*). Usually O(n³).

> **In real projects:** Optimal order of matrix multiplications in numeric libraries, or merging files at minimum cost.
