# 312. Burst Balloons
note: Interval DP on which balloon bursts LAST in (i, j): dp[i][j] = max over k of dp[i][k] + dp[k][j] + v[i]·v[k]·v[j].

## Problem
Bursting balloon i earns nums[left] × nums[i] × nums[right], where left and right are its current neighbours (missing neighbours count as 1). Return the most coins you can collect by bursting all balloons.

## Hint 1
Choosing which balloon to burst FIRST is messy, because the neighbours keep changing.

## Hint 2
Flip it: choose which balloon k bursts LAST inside an open interval (i, j). At that moment its neighbours are exactly i and j, and the two sides are independent.

## Hint 3
Pad the array with 1 on both ends. dp[i][j] = max over i < k < j of dp[i][k] + dp[k][j] + v[i]·v[k]·v[j]. Fill by increasing interval length.

## Starter
```csharp
public class Solution {
    public int MaxCoins(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int maxCoins(int[] nums) {
        
    }
}
```

```python
class Solution:
    def maxCoins(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int maxCoins(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MaxCoins(int[] nums) {
        int n = nums.Length + 2;
        var v = new int[n];
        v[0] = v[n - 1] = 1;
        for (int i = 0; i < nums.Length; i++) v[i + 1] = nums[i];
        var dp = new int[n, n];
        for (int len = 2; len < n; len++)
            for (int i = 0; i + len < n; i++) {
                int j = i + len;
                for (int k = i + 1; k < j; k++)
                    dp[i, j] = Math.Max(dp[i, j], dp[i, k] + dp[k, j] + v[i] * v[k] * v[j]);
            }
        return dp[0, n - 1];
    }
}
```

```java
class Solution {
    public int maxCoins(int[] nums) {
        int n = nums.length + 2;
        int[] v = new int[n];
        v[0] = v[n - 1] = 1;
        for (int i = 0; i < nums.length; i++) v[i + 1] = nums[i];
        int[][] dp = new int[n][n];
        for (int len = 2; len < n; len++)
            for (int i = 0; i + len < n; i++) {
                int j = i + len;
                for (int k = i + 1; k < j; k++)
                    dp[i][j] = Math.max(dp[i][j], dp[i][k] + dp[k][j] + v[i] * v[k] * v[j]);
            }
        return dp[0][n - 1];
    }
}
```

```python
class Solution:
    def maxCoins(self, nums: List[int]) -> int:
        v = [1] + nums + [1]
        n = len(v)
        dp = [[0] * n for _ in range(n)]
        for length in range(2, n):
            for i in range(n - length):
                j = i + length
                dp[i][j] = max(dp[i][k] + dp[k][j] + v[i] * v[k] * v[j] for k in range(i + 1, j))
        return dp[0][n - 1]
```

```cpp
class Solution {
public:
    int maxCoins(vector<int>& nums) {
        int n = nums.size() + 2;
        vector<int> v(n, 1);                       // pad with 1 on both ends
        for (size_t i = 0; i < nums.size(); i++) v[i + 1] = nums[i];
        vector<vector<int>> dp(n, vector<int>(n, 0));   // dp[i][j]: best for balloons strictly between i and j
        for (int len = 2; len < n; len++)
            for (int i = 0; i + len < n; i++) {
                int j = i + len;
                for (int k = i + 1; k < j; k++)    // k = the last balloon to burst in (i, j)
                    dp[i][j] = max(dp[i][j], dp[i][k] + dp[k][j] + v[i] * v[k] * v[j]);
            }
        return dp[0][n - 1];
    }
};
```

## Explain
**Time** O(n³), **space** O(n²). "Think about the last step instead of the first" is the key trick for interval DP.
