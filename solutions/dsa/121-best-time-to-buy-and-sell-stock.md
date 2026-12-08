# 121. Best Time to Buy and Sell Stock
note: Track the cheapest price so far; each day's best profit is price − that minimum.

## Problem
Given daily stock prices, pick one day to buy and a later day to sell for the biggest profit. Return 0 if no profit is possible.

## Hint 1
For a fixed sell day, which buy day is best? Always the cheapest one before it.

## Hint 2
So walk through the days keeping the minimum price seen so far.

## Hint 3
At each day, price − minSoFar is the best profit for selling today. Keep the maximum of those.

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

## Solution
```csharp
public class Solution {
    public int MaxProfit(int[] prices) {
        int min = int.MaxValue, best = 0;
        foreach (var p in prices) {
            min = Math.Min(min, p);
            best = Math.Max(best, p - min);
        }
        return best;
    }
}
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int min = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            min = Math.min(min, p);
            best = Math.max(best, p - min);
        }
        return best;
    }
}
```

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        lowest, best = float("inf"), 0
        for p in prices:
            lowest = min(lowest, p)
            best = max(best, p - lowest)
        return best
```

## Explain
**Time** O(n), **space** O(1). This is the simplest sliding window: the left edge jumps to any new minimum.
