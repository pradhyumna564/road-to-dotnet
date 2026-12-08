## Top-down memoization
Write the recursion, then cache it.

```csharp
int ClimbStairs(int n)
{
    var memo = new int[n + 1];
    int Go(int i) => i <= 1 ? 1 : memo[i] != 0 ? memo[i] : memo[i] = Go(i - 1) + Go(i - 2);
    return Go(n);
}
```

> **In real projects:** Caching results of an expensive pricing calculation per input — same idea as memoizing recursion.

## Bottom-up tabulation
Fill a table from the smallest subproblem upward.

```csharp
int Rob(int[] nums)
{
    var dp = new int[nums.Length + 1];
    dp[1] = nums[0];
    for (int i = 2; i <= nums.Length; i++) dp[i] = Math.Max(dp[i - 1], dp[i - 2] + nums[i - 1]);
    return dp[nums.Length];
}
```

> **In real projects:** Computing the cheapest way to make change for a payment, building from small amounts up.

## State and transition
1. **State**: what does `dp[i]` mean? ("best money robbing the first i houses")
2. **Transition**: how does `dp[i]` come from smaller states? (skip house i, or rob it)
3. **Base cases** and **answer** location.

> **In real projects:** Modelling "best profit by day i" in stock-trading and scheduling problems.

## Space optimization
If `dp[i]` only needs the last two values, keep two variables instead of an array → O(1) space.

> Pattern hint: "number of ways", "min/max cost", "can you reach" with overlapping choices → DP.

> **In real projects:** Keeping only the last two values turns a memory-hungry solution into one that fits in a tight service.
