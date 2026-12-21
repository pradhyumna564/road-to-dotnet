# 309. Best Time to Buy and Sell Stock with Cooldown
note: Three states per day — holding, just sold (cooldown next), resting — each updated from yesterday's states.

## Problem
Maximise stock profit with as many buy/sell transactions as you like, holding at most one share, but after selling you must wait one day before buying again.

## Hint 1
Describe where you can be at the end of each day: holding a share, having just sold today, or resting (no share, free to buy).

## Hint 2
hold = max(hold, rest − price); sold = hold + price; rest = max(rest, sold). Use YESTERDAY's values on the right-hand side.

## Hint 3
You can only buy from "rest", which is what enforces the one-day cooldown after "sold". Answer = max(sold, rest).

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

## Solution
```csharp
public class Solution {
    public int MaxProfit(int[] prices) {
        int hold = int.MinValue / 2, sold = 0, rest = 0;
        foreach (var p in prices)
            (hold, sold, rest) = (Math.Max(hold, rest - p), hold + p, Math.Max(rest, sold));
        return Math.Max(sold, rest);
    }
}
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int hold = Integer.MIN_VALUE / 2, sold = 0, rest = 0;
        for (int p : prices) {
            int newHold = Math.max(hold, rest - p), newSold = hold + p, newRest = Math.max(rest, sold);
            hold = newHold; sold = newSold; rest = newRest;
        }
        return Math.max(sold, rest);
    }
}
```

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        hold, sold, rest = float("-inf"), 0, 0
        for p in prices:
            hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
        return max(sold, rest)
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int hold = INT_MIN / 2, sold = 0, rest = 0;   // best profit in each state
        for (int p : prices) {
            int newHold = max(hold, rest - p), newSold = hold + p, newRest = max(rest, sold);
            hold = newHold; sold = newSold; rest = newRest;
        }
        return max(sold, rest);
    }
};
```

## Explain
**Time** O(n), **space** O(1). Drawing the three states as a little state machine makes the transitions obvious.
