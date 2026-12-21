# 518. Coin Change II
note: Unbounded knapsack counting combinations: loop coins on the outside, amounts on the inside, dp[a] += dp[a − coin].

## Problem
Count how many different combinations of coins (unlimited supply of each denomination) add up to the amount. Order doesn't matter.

## Hint 1
Looping over amounts first and coins second counts orderings (1+2 and 2+1 separately). You want combinations.

## Hint 2
Put the coin loop OUTSIDE: process one denomination at a time, so each combination is built in a fixed coin order.

## Hint 3
dp[0] = 1; for each coin c, for a from c to amount: dp[a] += dp[a − c]. Going upward lets a coin be reused.

## Starter
```csharp
public class Solution {
    public int Change(int amount, int[] coins) {
        
    }
}
```

```java
class Solution {
    public int change(int amount, int[] coins) {
        
    }
}
```

```python
class Solution:
    def change(self, amount: int, coins: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int change(int amount, vector<int>& coins) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int Change(int amount, int[] coins) {
        var dp = new long[amount + 1];
        dp[0] = 1;
        foreach (var c in coins)
            for (int a = c; a <= amount; a++) dp[a] += dp[a - c];
        return (int)dp[amount];
    }
}
```

```java
class Solution {
    public int change(int amount, int[] coins) {
        long[] dp = new long[amount + 1];
        dp[0] = 1;
        for (int c : coins)
            for (int a = c; a <= amount; a++) dp[a] += dp[a - c];
        return (int) dp[amount];
    }
}
```

```python
class Solution:
    def change(self, amount: int, coins: List[int]) -> int:
        dp = [1] + [0] * amount
        for c in coins:  # coins outside -> combinations, not orderings
            for a in range(c, amount + 1):
                dp[a] += dp[a - c]
        return dp[amount]
```

```cpp
class Solution {
public:
    int change(int amount, vector<int>& coins) {
        // unsigned: counts for amounts we never need can overflow; unsigned wraps safely
        vector<unsigned long long> dp(amount + 1, 0);
        dp[0] = 1;
        for (int c : coins)                        // coins outside: each combination counted once
            for (int a = c; a <= amount; a++) dp[a] += dp[a - c];
        return (int)dp[amount];
    }
};
```

## Explain
**Time** O(coins · amount), **space** O(amount).
