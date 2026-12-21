# 53. Maximum Subarray
note: Kadane: extend the current run if its sum is positive, otherwise start a new run at this element.

## Problem
Find the contiguous subarray with the largest sum and return the sum.

## Hint 1
Think about the best subarray that ENDS at index i. How does it relate to the best one ending at i − 1?

## Hint 2
Either you extend that previous run by nums[i], or you start fresh at nums[i] — whichever is larger.

## Hint 3
cur = max(nums[i], cur + nums[i]); best = max(best, cur). A negative running sum is never worth keeping.

## Starter
```csharp
public class Solution {
    public int MaxSubArray(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int maxSubArray(int[] nums) {
        
    }
}
```

```python
class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int maxSubArray(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MaxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.Length; i++) {
            cur = Math.Max(nums[i], cur + nums[i]);
            best = Math.Max(best, cur);
        }
        return best;
    }
}
```

```java
class Solution {
    public int maxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
}
```

```python
class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        cur = best = nums[0]
        for x in nums[1:]:
            cur = max(x, cur + x)  # extend or start fresh
            best = max(best, cur)
        return best
```

```cpp
class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int cur = nums[0], best = nums[0];
        for (size_t i = 1; i < nums.size(); i++) {
            cur = max(nums[i], cur + nums[i]);     // extend the run, or start fresh here
            best = max(best, cur);
        }
        return best;
    }
};
```

## Explain
**Time** O(n), **space** O(1). Initialise with nums[0] so arrays of all negatives work.
