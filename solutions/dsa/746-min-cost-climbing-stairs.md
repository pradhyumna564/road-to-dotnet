# 746. Min Cost Climbing Stairs
note: cost to reach step i = min(reach(i − 1) + cost[i − 1], reach(i − 2) + cost[i − 2]); the top is step n.

## Problem
Each step has a cost you pay when you leave it, climbing 1 or 2 steps at a time. You may start on step 0 or step 1. Return the minimum cost to get past the last step.

## Hint 1
Let best[i] = cheapest cost to stand on step i (before paying its cost). Starting on step 0 or 1 is free.

## Hint 2
To stand on step i you came from i − 1 (paying cost[i − 1]) or from i − 2 (paying cost[i − 2]).

## Hint 3
The "top" is step n, one past the end. Only the previous two values are needed.

## Starter
```csharp
public class Solution {
    public int MinCostClimbingStairs(int[] cost) {
        
    }
}
```

```java
class Solution {
    public int minCostClimbingStairs(int[] cost) {
        
    }
}
```

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MinCostClimbingStairs(int[] cost) {
        int a = 0, b = 0;                    // best[i-2], best[i-1]
        for (int i = 2; i <= cost.Length; i++)
            (a, b) = (b, Math.Min(b + cost[i - 1], a + cost[i - 2]));
        return b;
    }
}
```

```java
class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int a = 0, b = 0;
        for (int i = 2; i <= cost.length; i++) {
            int c = Math.min(b + cost[i - 1], a + cost[i - 2]);
            a = b; b = c;
        }
        return b;
    }
}
```

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        a = b = 0  # best cost to stand on step i-2 and i-1
        for i in range(2, len(cost) + 1):
            a, b = b, min(b + cost[i - 1], a + cost[i - 2])
        return b
```

```cpp
class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        int a = 0, b = 0;                          // cheapest cost to stand on step i-2 and i-1
        for (int i = 2; i <= (int)cost.size(); i++) {
            int c = min(b + cost[i - 1], a + cost[i - 2]);
            a = b; b = c;
        }
        return b;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
