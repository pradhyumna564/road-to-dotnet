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

> **In real projects:** `git diff`, spell-checkers and fuzzy name matching use LCS and edit distance.

## 0/1 and unbounded knapsack
0/1: each item used once — loop capacity **downwards** in a 1D array. Unbounded: items reusable (*Coin Change II*) — loop capacity **upwards**.

> **In real projects:** Picking which ads, cargo or features fit a fixed budget to maximise value.

## Interval DP
`dp[l][r]` = best answer for the sub-array `l..r`, built from smaller intervals (*Burst Balloons*). Usually O(n³).

> **In real projects:** Optimal order of matrix multiplications in numeric libraries, or merging files at minimum cost.
