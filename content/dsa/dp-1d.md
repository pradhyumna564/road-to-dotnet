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

```java
int[] memo;
int climbStairs(int n) { memo = new int[n + 1]; return go(n); }
int go(int i) {
    if (i <= 1) return 1;
    if (memo[i] != 0) return memo[i];
    return memo[i] = go(i - 1) + go(i - 2);
}
```

```python
@functools.lru_cache(maxsize=None)
def climb_stairs(n):
    return 1 if n <= 1 else climb_stairs(n - 1) + climb_stairs(n - 2)
```

```cpp
vector<int> memo;
int go(int i) {
    if (i <= 1) return 1;
    if (memo[i] != 0) return memo[i];
    return memo[i] = go(i - 1) + go(i - 2);
}
int climbStairs(int n) { memo.assign(n + 1, 0); return go(n); }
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

```java
int rob(int[] nums) {
    int[] dp = new int[nums.length + 1];
    dp[1] = nums[0];
    for (int i = 2; i <= nums.length; i++) dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i - 1]);
    return dp[nums.length];
}
```

```python
def rob(nums):
    dp = [0] * (len(nums) + 1)
    dp[1] = nums[0]
    for i in range(2, len(nums) + 1):
        dp[i] = max(dp[i - 1], dp[i - 2] + nums[i - 1])
    return dp[-1]
```

```cpp
int rob(const vector<int>& nums) {
    vector<int> dp(nums.size() + 1, 0);
    dp[1] = nums[0];
    for (size_t i = 2; i <= nums.size(); i++) dp[i] = max(dp[i - 1], dp[i - 2] + nums[i - 1]);
    return dp[nums.size()];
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
