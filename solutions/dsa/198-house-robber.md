# 198. House Robber
note: best(i) = max(skip house i → best(i − 1), rob it → best(i − 2) + nums[i]).

## Problem
Houses on a street hold some money each. You can't rob two adjacent houses. Return the most money you can take.

## Hint 1
For each house, you either rob it or you don't. What does each choice allow for the house before it?

## Hint 2
Rob house i → you couldn't rob i − 1, so add nums[i] to the best up to i − 2. Skip it → the best up to i − 1.

## Hint 3
best(i) = max(best(i − 1), best(i − 2) + nums[i]). Two rolling variables are enough.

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
        int prev2 = 0, prev1 = 0;
        foreach (var x in nums) (prev2, prev1) = (prev1, Math.Max(prev1, prev2 + x));
        return prev1;
    }
}
```

```java
class Solution {
    public int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;
        for (int x : nums) {
            int cur = Math.max(prev1, prev2 + x);
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }
}
```

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        prev2 = prev1 = 0
        for x in nums:
            prev2, prev1 = prev1, max(prev1, prev2 + x)
        return prev1
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        int prev2 = 0, prev1 = 0;
        for (int x : nums) {
            int cur = max(prev1, prev2 + x);       // skip this house, or rob it
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
