# 410. Split Array Largest Sum
note: Binary search the largest part sum in [max, total]; feasible(limit) greedily cuts a new part whenever adding the next number would exceed the limit, and checks parts ≤ k.
tags: Array, Binary Search, Dynamic Programming, Greedy, Prefix Sum

## Problem
Given an integer array `nums` of non-negative numbers and an integer `k`, split `nums` into exactly `k` **non-empty contiguous** parts so that the **largest part sum** is as small as possible. Return that smallest possible largest sum.

## Examples
**Example 1**
```text
Input:  nums = [3, 1, 4, 1, 5], k = 2
Output: 8
```
Split into [3, 1, 4] (sum 8) and [1, 5] (sum 6). Every other split has a part of at least 9.

**Example 2**
```text
Input:  nums = [1, 4, 4], k = 3
Output: 4
```
Each number is its own part.

**Example 3**
```text
Input:  nums = [7, 2, 5, 10, 8], k = 2
Output: 18
```
[7, 2, 5] and [10, 8].

## Constraints
- 1 ≤ nums.length ≤ 1000
- 0 ≤ nums[i] ≤ 10^6
- 1 ≤ k ≤ min(50, nums.length)

## Hint 1
Flip the question: given a limit `L`, can you split the array into at most `k` parts with every part sum ≤ `L`?

## Hint 2
To check a limit, cut greedily: keep adding numbers to the current part and start a new part only when the next number would push it over `L`. This uses the fewest parts possible. A larger `L` never needs more parts.

## Hint 3
Binary-search `L` in `[max(nums), sum(nums)]` for the smallest feasible value. If the greedy uses fewer than `k` parts, you can always split further without raising the maximum, so "≤ k parts" is the right test.

## Starter
```csharp
public class Solution {
    public int SplitArray(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int splitArray(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def splitArray(self, nums: List[int], k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().splitArray([3, 1, 4, 1, 5], 2)` => `8`
- `Solution().splitArray([1, 4, 4], 3)` => `4`
- `Solution().splitArray([7, 2, 5, 10, 8], 2)` => `18`
- `Solution().splitArray([1, 2, 3, 4, 5], 2)` => `9`
- `Solution().splitArray([5], 1)` => `5`
- `Solution().splitArray([0, 0, 0], 2)` => `0`

## Understanding
"**Minimise the maximum**" is the textbook signal for binary search on the answer. Optimising the split directly needs DP, but *checking* a candidate maximum is a simple greedy pass. The answer can't be below `max(nums)` (some part holds the biggest element) or above `sum(nums)` (one part holds everything). It's the same problem as *Capacity To Ship Packages*: capacity = limit, days = k.

## Approach 1: Dynamic programming
### Intuition
`dp[j][i]` = the best largest sum when splitting the first `i` numbers into `j` parts. To compute it, try every position `p` where the last part starts: `dp[j][i] = min over p of max(dp[j−1][p], sum(p..i−1))`. Prefix sums make each part sum O(1).

```csharp
public class Solution {
    public int SplitArray(int[] nums, int k) {
        int n = nums.Length;
        var pre = new long[n + 1];
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
        var dp = new long[k + 1, n + 1];
        for (int j = 0; j <= k; j++) for (int i = 0; i <= n; i++) dp[j, i] = long.MaxValue;
        dp[0, 0] = 0;
        for (int j = 1; j <= k; j++)
            for (int i = j; i <= n; i++)
                for (int p = j - 1; p < i; p++)
                    if (dp[j - 1, p] != long.MaxValue)
                        dp[j, i] = Math.Min(dp[j, i], Math.Max(dp[j - 1, p], pre[i] - pre[p]));
        return (int)dp[k, n];
    }
}
```

```java
class Solution {
    public int splitArray(int[] nums, int k) {
        int n = nums.length;
        long[] pre = new long[n + 1];
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
        long[][] dp = new long[k + 1][n + 1];
        for (long[] row : dp) Arrays.fill(row, Long.MAX_VALUE);
        dp[0][0] = 0;
        for (int j = 1; j <= k; j++)
            for (int i = j; i <= n; i++)
                for (int p = j - 1; p < i; p++)
                    if (dp[j - 1][p] != Long.MAX_VALUE)
                        dp[j][i] = Math.min(dp[j][i], Math.max(dp[j - 1][p], pre[i] - pre[p]));
        return (int) dp[k][n];
    }
}
```

```python
class Solution:
    def splitArray(self, nums: List[int], k: int) -> int:
        n = len(nums)
        pre = list(itertools.accumulate(nums, initial=0))
        INF = float("inf")
        dp = [[INF] * (n + 1) for _ in range(k + 1)]
        dp[0][0] = 0
        for j in range(1, k + 1):
            for i in range(j, n + 1):
                for p in range(j - 1, i):
                    if dp[j - 1][p] < INF:
                        dp[j][i] = min(dp[j][i], max(dp[j - 1][p], pre[i] - pre[p]))
        return dp[k][n]
```

```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int k) {
        int n = nums.size();
        vector<long long> pre(n + 1, 0);
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
        vector<vector<long long>> dp(k + 1, vector<long long>(n + 1, LLONG_MAX));
        dp[0][0] = 0;
        for (int j = 1; j <= k; j++)
            for (int i = j; i <= n; i++)
                for (int p = j - 1; p < i; p++)
                    if (dp[j - 1][p] != LLONG_MAX)
                        dp[j][i] = min(dp[j][i], max(dp[j - 1][p], pre[i] - pre[p]));
        return dp[k][n];
    }
};
```

### Complexity
- **Time:** O(k · n²), up to 50 × 10^6. That's acceptable, but heavy.
- **Space:** O(k · n)

## Approach 2: Binary search on the largest sum
### Algorithm
1. `lo = max(nums)`, `hi = sum(nums)`.
2. `parts(L)`: `count = 1`, `cur = 0`; for each `x`, if `cur + x > L`, then `count++` and `cur = 0`; then `cur += x`.
3. While `lo < hi`: `mid`; if `parts(mid) ≤ k`, `hi = mid`; else `lo = mid + 1`. Return `lo`.

```csharp
public class Solution {
    public int SplitArray(int[] nums, int k) {
        long lo = nums.Max(), hi = 0;
        foreach (int x in nums) hi += x;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (Parts(nums, mid) <= k) hi = mid;
            else lo = mid + 1;
        }
        return (int)lo;
    }

    private static int Parts(int[] nums, long limit) {
        int count = 1;
        long cur = 0;
        foreach (int x in nums) {
            if (cur + x > limit) { count++; cur = 0; }
            cur += x;
        }
        return count;
    }
}
```

```java
class Solution {
    public int splitArray(int[] nums, int k) {
        long lo = 0, hi = 0;
        for (int x : nums) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (parts(nums, mid) <= k) hi = mid;
            else lo = mid + 1;
        }
        return (int) lo;
    }

    private static int parts(int[] nums, long limit) {
        int count = 1;
        long cur = 0;
        for (int x : nums) {
            if (cur + x > limit) { count++; cur = 0; }
            cur += x;
        }
        return count;
    }
}
```

```python
class Solution:
    def splitArray(self, nums: List[int], k: int) -> int:
        def parts(limit: int) -> int:
            count, cur = 1, 0
            for x in nums:
                if cur + x > limit:
                    count, cur = count + 1, 0
                cur += x
            return count

        lo, hi = max(nums), sum(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if parts(mid) <= k:
                hi = mid
            else:
                lo = mid + 1
        return lo
```

```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int k) {
        long long lo = 0, hi = 0;
        for (int x : nums) { lo = max(lo, (long long)x); hi += x; }
        while (lo < hi) {
            long long mid = lo + (hi - lo) / 2;
            if (parts(nums, mid) <= k) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
private:
    int parts(const vector<int>& nums, long long limit) {
        int count = 1;
        long long cur = 0;
        for (int x : nums) {
            if (cur + x > limit) { count++; cur = 0; }
            cur += x;
        }
        return count;
    }
};
```

### Dry run — `nums = [3, 1, 4, 1, 5]`, `k = 2`
| lo | hi | mid | greedy parts | count ≤ 2? | action |
|----|----|-----|--------------|------------|--------|
| 5 | 14 | 9 | [3,1,4,1] [5] | 2 yes | hi = 9 |
| 5 | 9 | 7 | [3,1] [4,1] [5] | 3 no | lo = 8 |
| 8 | 9 | 8 | [3,1,4] [1,5] | 2 yes | hi = 8 |
| 8 | 8 | | | | return **8** |

### Complexity
- **Time:** O(n · log(sum))
- **Space:** O(1)

## Explain
Give Approach 2 and explain the two key facts: greedy gives the minimum number of parts for a limit, and that count never increases as the limit grows (monotonic). Mention that "≤ k parts" is enough, because any part with 2+ elements can be split further without increasing the maximum (needs k ≤ n). The DP is the fallback if the interviewer asks for the split itself under other constraints.
