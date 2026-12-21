# 416. Partition Equal Subset Sum
note: 0/1 knapsack: can some subset reach total/2? Track reachable sums, iterating sums downwards so each number is used once.

## Problem
Decide whether an array of positive integers can be split into two groups with equal sums.

## Hint 1
If the total is odd, it's impossible. Otherwise you need a subset that sums to exactly total / 2.

## Hint 2
That's subset-sum. Keep a boolean array can[s] = "some subset of the numbers seen so far sums to s".

## Hint 3
For each number x, update can[s] |= can[s − x] for s from target down to x. Going downwards stops x from being used twice.

## Starter
```csharp
public class Solution {
    public bool CanPartition(int[] nums) {
        
    }
}
```

```java
class Solution {
    public boolean canPartition(int[] nums) {
        
    }
}
```

```python
class Solution:
    def canPartition(self, nums: List[int]) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool canPartition(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool CanPartition(int[] nums) {
        int total = nums.Sum();
        if (total % 2 == 1) return false;
        int target = total / 2;
        var can = new bool[target + 1];
        can[0] = true;
        foreach (var x in nums)
            for (int s = target; s >= x; s--)
                can[s] |= can[s - x];
        return can[target];
    }
}
```

```java
class Solution {
    public boolean canPartition(int[] nums) {
        int total = 0;
        for (int x : nums) total += x;
        if (total % 2 == 1) return false;
        int target = total / 2;
        boolean[] can = new boolean[target + 1];
        can[0] = true;
        for (int x : nums)
            for (int s = target; s >= x; s--)
                can[s] |= can[s - x];
        return can[target];
    }
}
```

```python
class Solution:
    def canPartition(self, nums: List[int]) -> bool:
        total = sum(nums)
        if total % 2:
            return False
        target = total // 2
        can = [True] + [False] * target
        for x in nums:
            for s in range(target, x - 1, -1):  # downwards: each number used once
                can[s] = can[s] or can[s - x]
        return can[target]
```

```cpp
class Solution {
public:
    bool canPartition(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % 2 == 1) return false;
        int target = total / 2;
        vector<bool> can(target + 1, false);       // can[s]: some subset sums to s
        can[0] = true;
        for (int x : nums)
            for (int s = target; s >= x; s--)      // backwards so each number is used once
                if (can[s - x]) can[s] = true;
        return can[target];
    }
};
```

## Explain
**Time** O(n · target), **space** O(target). A bitset (shift-and-or) makes this very fast in practice.
