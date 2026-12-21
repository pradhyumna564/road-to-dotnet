# 322. Coin Change
note: dp[a] = fewest coins to make amount a = 1 + min over coins c of dp[a − c].

## Problem
Given coin denominations (unlimited supply of each) and an amount, return the fewest coins that add up to the amount, or −1 if it can't be made.

## Hint 1
Greedy (largest coin first) fails, e.g. coins [1,3,4] for 6. You need to consider every option.

## Hint 2
The last coin used is one of the denominations c. Then the rest is the best way to make amount − c.

## Hint 3
Fill dp[0..amount] bottom-up with dp[0] = 0 and "infinity" elsewhere: dp[a] = min(dp[a], dp[a − c] + 1) for every coin c ≤ a.

## Starter
```csharp
public class Solution {
    public int CoinChange(int[] coins, int amount) {
        
    }
}
```

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        
    }
}
```

```python
class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int CoinChange(int[] coins, int amount) {
        var dp = new int[amount + 1];
        Array.Fill(dp, amount + 1);                       // "infinity"
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            foreach (var c in coins)
                if (c <= a) dp[a] = Math.Min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}
```

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}
```

```python
class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        INF = amount + 1
        dp = [0] + [INF] * amount
        for a in range(1, amount + 1):
            for c in coins:
                if c <= a and dp[a - c] + 1 < dp[a]:
                    dp[a] = dp[a - c] + 1
        return -1 if dp[amount] == INF else dp[amount]
```

```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        vector<int> dp(amount + 1, amount + 1);    // amount+1 means "impossible"
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
};
```

## Explain
**Time** O(amount · coins), **space** O(amount). Use amount + 1 as "infinity" to avoid overflow.
