# 152. Maximum Product Subarray
note: Track both the max and min product ending here — a negative number swaps them.

## Problem
Find the contiguous subarray with the largest product and return that product.

## Hint 1
Unlike sums, a very negative product can become the biggest after multiplying by another negative.

## Hint 2
So at each index keep two values: the largest and the smallest product of a subarray ending there.

## Hint 3
For x: newMax = max(x, x·max, x·min), newMin = min(x, x·max, x·min). Compute both from the OLD values, then update the answer.

## Starter
```csharp
public class Solution {
    public int MaxProduct(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int maxProduct(int[] nums) {
        
    }
}
```

```python
class Solution:
    def maxProduct(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int maxProduct(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MaxProduct(int[] nums) {
        int hi = nums[0], lo = nums[0], best = nums[0];
        for (int i = 1; i < nums.Length; i++) {
            int x = nums[i];
            (hi, lo) = (Math.Max(x, Math.Max(x * hi, x * lo)), Math.Min(x, Math.Min(x * hi, x * lo)));
            best = Math.Max(best, hi);
        }
        return best;
    }
}
```

```java
class Solution {
    public int maxProduct(int[] nums) {
        int hi = nums[0], lo = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            int x = nums[i];
            int newHi = Math.max(x, Math.max(x * hi, x * lo));
            lo = Math.min(x, Math.min(x * hi, x * lo));
            hi = newHi;
            best = Math.max(best, hi);
        }
        return best;
    }
}
```

```python
class Solution:
    def maxProduct(self, nums: List[int]) -> int:
        hi = lo = best = nums[0]
        for x in nums[1:]:
            hi, lo = max(x, x * hi, x * lo), min(x, x * hi, x * lo)
            best = max(best, hi)
        return best
```

```cpp
class Solution {
public:
    int maxProduct(vector<int>& nums) {
        // double: an intermediate product can overflow even when the answer fits in int
        double hi = nums[0], lo = nums[0], best = nums[0];
        for (size_t i = 1; i < nums.size(); i++) {
            double x = nums[i];
            double newHi = max({x, x * hi, x * lo});   // a negative x swaps the roles of hi and lo
            lo = min({x, x * hi, x * lo});
            hi = newHi;
            best = max(best, hi);
        }
        return (int)best;
    }
};
```

## Explain
**Time** O(n), **space** O(1). Starting fresh at x (the plain "x" option) handles zeros.
