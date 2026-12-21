# 213. House Robber II
note: The houses form a circle, so the first and last can't both be robbed: answer = max(rob without first, rob without last).

## Problem
Same as House Robber, but the houses are arranged in a circle, so the first and last houses are neighbours.

## Hint 1
The only new constraint: you can't rob both house 0 and house n − 1.

## Hint 2
So either house 0 is excluded or house n − 1 is excluded (or both). Each case is the plain linear problem.

## Hint 3
Run House Robber on nums[1..n−1] and on nums[0..n−2] and take the larger. Handle n == 1 separately.

## Starter
```csharp
public class Solution {
    public int Rob(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int rob(int[] nums) {
        
    }
}
```

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int Rob(int[] nums) {
        if (nums.Length == 1) return nums[0];
        return Math.Max(Line(nums, 0, nums.Length - 2), Line(nums, 1, nums.Length - 1));
    }

    private int Line(int[] nums, int lo, int hi) {
        int prev2 = 0, prev1 = 0;
        for (int i = lo; i <= hi; i++) (prev2, prev1) = (prev1, Math.Max(prev1, prev2 + nums[i]));
        return prev1;
    }
}
```

```java
class Solution {
    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];
        return Math.max(line(nums, 0, nums.length - 2), line(nums, 1, nums.length - 1));
    }

    private int line(int[] nums, int lo, int hi) {
        int prev2 = 0, prev1 = 0;
        for (int i = lo; i <= hi; i++) {
            int cur = Math.max(prev1, prev2 + nums[i]);
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }
}
```

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        def line(houses):
            prev2 = prev1 = 0
            for x in houses:
                prev2, prev1 = prev1, max(prev1, prev2 + x)
            return prev1
        if len(nums) == 1:
            return nums[0]
        return max(line(nums[1:]), line(nums[:-1]))
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        int n = nums.size();
        if (n == 1) return nums[0];
        return max(line(nums, 0, n - 2), line(nums, 1, n - 1));   // drop the first or the last house
    }
private:
    int line(const vector<int>& nums, int lo, int hi) {
        int prev2 = 0, prev1 = 0;
        for (int i = lo; i <= hi; i++) {
            int cur = max(prev1, prev2 + nums[i]);
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
