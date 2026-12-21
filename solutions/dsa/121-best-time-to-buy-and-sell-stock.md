# 121. Best Time to Buy and Sell Stock
note: Walk once, remembering the cheapest price so far; selling today earns price − minSoFar, and the best of those is the answer.
tags: Array, Dynamic Programming, Sliding Window

## Problem
`prices[i]` is a stock's price on day `i`. You may buy **one** share on one day and sell it on a **later** day. Return the maximum profit you can make. If no trade makes money, return `0`.

## Examples
**Example 1**
```text
Input:  prices = [8, 3, 6, 2, 7, 4]
Output: 5
```
Buy at 2 (day 3) and sell at 7 (day 4).

**Example 2**
```text
Input:  prices = [9, 7, 4, 1]
Output: 0
```
The price only falls, so don't trade.

**Example 3**
```text
Input:  prices = [2, 9, 1, 3]
Output: 7
```
The lowest price (1) comes too late. The best trade is buy at 2, sell at 9.

## Constraints
- 1 ≤ prices.length ≤ 10^5
- 0 ≤ prices[i] ≤ 10^4

## Hint 1
If you knew you were selling on day `i`, which day would you want to have bought on?

## Hint 2
The cheapest day **before** `i`. Can you keep that value up to date as you walk forward?

## Hint 3
Track `minSoFar`. On each day the candidate profit is `price − minSoFar`; keep the maximum, then update `minSoFar`.

## Starter
```csharp
public class Solution {
    public int MaxProfit(int[] prices) {
        
    }
}
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        
    }
}
```

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {

    }
};
```

## Tests
- `Solution().maxProfit([8, 3, 6, 2, 7, 4])` => `5`
- `Solution().maxProfit([9, 7, 4, 1])` => `0`
- `Solution().maxProfit([2, 9, 1, 3])` => `7`
- `Solution().maxProfit([5])` => `0`
- `Solution().maxProfit([1, 2, 3, 4, 5])` => `4`

## Understanding
The order matters: you must buy before you sell, so "max − min" of the whole array is wrong whenever the minimum comes after the maximum (Example 3). You can see this as a window `[buy, sell]` where the left edge jumps to any new lowest price. It's also the simplest dynamic-programming problem: "best answer for days 0..i" built from "the min of days 0..i−1".

## Approach 1: Try every buy/sell pair
```csharp
public class Solution {
    public int MaxProfit(int[] prices) {
        int best = 0;
        for (int b = 0; b < prices.Length; b++)
            for (int s = b + 1; s < prices.Length; s++)
                best = Math.Max(best, prices[s] - prices[b]);
        return best;
    }
}
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int best = 0;
        for (int b = 0; b < prices.length; b++)
            for (int s = b + 1; s < prices.length; s++)
                best = Math.max(best, prices[s] - prices[b]);
        return best;
    }
}
```

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        best = 0
        for b in range(len(prices)):
            for s in range(b + 1, len(prices)):
                best = max(best, prices[s] - prices[b])
        return best
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int best = 0, n = prices.size();
        for (int b = 0; b < n; b++)
            for (int s = b + 1; s < n; s++)
                best = max(best, prices[s] - prices[b]);
        return best;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Track the cheapest price so far
### Intuition
For each day treated as the sell day, the best buy day is the cheapest one before it. Keep that minimum as you go. Equivalently, the window's left edge (buy) jumps forward whenever a lower price appears, because any later sale is better from the lower price.

### Algorithm
1. `minSoFar = prices[0]`, `best = 0`.
2. For each `p`: `best = max(best, p − minSoFar)`; `minSoFar = min(minSoFar, p)`.

```csharp
public class Solution {
    public int MaxProfit(int[] prices) {
        int minSoFar = int.MaxValue, best = 0;
        foreach (int p in prices) {
            best = Math.Max(best, p - minSoFar);
            minSoFar = Math.Min(minSoFar, p);
        }
        return best;
    }
}
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int minSoFar = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            best = Math.max(best, p - minSoFar);
            minSoFar = Math.min(minSoFar, p);
        }
        return best;
    }
}
```

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        min_so_far, best = float("inf"), 0
        for p in prices:
            best = max(best, p - min_so_far)
            min_so_far = min(min_so_far, p)
        return best
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int minSoFar = INT_MAX, best = 0;
        for (int p : prices) {
            if (minSoFar != INT_MAX) best = max(best, p - minSoFar);   // avoid INT_MAX overflow
            minSoFar = min(minSoFar, p);
        }
        return best;
    }
};
```

`p − int.MaxValue` on the first day is a large negative number, never above `best = 0`, and it can't overflow because `p ≥ 0`.

### Dry run — `prices = [8, 3, 6, 2, 7, 4]`
| p | p − minSoFar | best | minSoFar after |
|---|--------------|------|----------------|
| 8 | — | 0 | 8 |
| 3 | −5 | 0 | 3 |
| 6 | 3 | 3 | 3 |
| 2 | −1 | 3 | 2 |
| 7 | 5 | **5** | 2 |
| 4 | 2 | 5 | 2 |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Approach 2 is optimal. This problem starts a famous series. *Stock II* allows unlimited trades (add every rise). *Stock III* and *IV* allow at most 2 or k trades (DP with states). Then there are versions with cooldown and fees. All of them build on "best so far" thinking.
