# 643. Maximum Average Subarray I
note: Fixed window of size k — add the entering element, subtract the leaving one, track the best sum, divide by k once at the end.
tags: Array, Sliding Window

## Problem
Given an integer array `nums` and an integer `k`, find the contiguous subarray of **exactly length `k`** with the largest average, and return that average. Answers within 10^-5 of the correct value are accepted.

## Examples
**Example 1**
```text
Input:  nums = [3, -1, 4, 6, -2, 5], k = 3
Output: 3.0
```
The windows have sums 6, 9, 8 and 9. The best is 9, and 9 / 3 = 3.0.

**Example 2**
```text
Input:  nums = [7], k = 1
Output: 7.0
```

## Constraints
- 1 ≤ k ≤ n ≤ 10^5
- -10^4 ≤ nums[i] ≤ 10^4

## Hint 1
The largest average among windows of the same length is the one with the largest **sum**. Don't divide until the end.

## Hint 2
Recomputing each window's sum costs O(k). How do two neighbouring windows differ?

## Hint 3
Moving the window one step adds `nums[r]` and removes `nums[r − k]`. Keep one running sum and the best sum seen.

## Starter
```csharp
public class Solution {
    public double FindMaxAverage(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public double findMaxAverage(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def findMaxAverage(self, nums: List[int], k: int) -> float:
        pass
```

```cpp
class Solution {
public:
    double findMaxAverage(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().findMaxAverage([3, -1, 4, 6, -2, 5], 3)` => `3.0`
- `Solution().findMaxAverage([7], 1)` => `7.0`
- `Solution().findMaxAverage([-5, -3, -9], 2)` => `-4.0`
- `Solution().findMaxAverage([1, 12, -5, -6, 50, 3], 4)` => `12.75`

## Understanding
This is the simplest sliding window: the size is fixed and the state is one number. The trap is initialising `best` to 0. With all-negative input (the third test), every window sum is below 0, so `best` must start at the first window's sum (or at −∞).

## Approach 1: Sum every window
```csharp
public class Solution {
    public double FindMaxAverage(int[] nums, int k) {
        long best = long.MinValue;
        for (int i = 0; i + k <= nums.Length; i++) {
            long s = 0;
            for (int j = i; j < i + k; j++) s += nums[j];
            best = Math.Max(best, s);
        }
        return (double)best / k;
    }
}
```

```java
class Solution {
    public double findMaxAverage(int[] nums, int k) {
        long best = Long.MIN_VALUE;
        for (int i = 0; i + k <= nums.length; i++) {
            long s = 0;
            for (int j = i; j < i + k; j++) s += nums[j];
            best = Math.max(best, s);
        }
        return (double) best / k;
    }
}
```

```python
class Solution:
    def findMaxAverage(self, nums: List[int], k: int) -> float:
        return max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1)) / k
```

```cpp
class Solution {
public:
    double findMaxAverage(vector<int>& nums, int k) {
        long long best = LLONG_MIN;
        for (int i = 0; i + k <= (int)nums.size(); i++) {
            long long s = 0;
            for (int j = i; j < i + k; j++) s += nums[j];
            best = max(best, s);
        }
        return (double)best / k;
    }
};
```

### Complexity
- **Time:** O(n · k) — up to 10^10 when k is near n/2.
- **Space:** O(1)

## Approach 2: Sliding window sum
### Intuition
Two consecutive windows share k − 1 elements. Add the element entering on the right and subtract the one leaving on the left: one addition and one subtraction per step.

### Algorithm
1. `sum` = sum of the first k elements; `best = sum`.
2. For `r` from k to n − 1: `sum += nums[r] − nums[r − k]`; `best = max(best, sum)`.
3. Return `best / k`.

```csharp
public class Solution {
    public double FindMaxAverage(int[] nums, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += nums[i];
        int best = sum;
        for (int r = k; r < nums.Length; r++) {
            sum += nums[r] - nums[r - k];
            best = Math.Max(best, sum);
        }
        return (double)best / k;
    }
}
```

```java
class Solution {
    public double findMaxAverage(int[] nums, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += nums[i];
        int best = sum;
        for (int r = k; r < nums.length; r++) {
            sum += nums[r] - nums[r - k];
            best = Math.max(best, sum);
        }
        return (double) best / k;
    }
}
```

```python
class Solution:
    def findMaxAverage(self, nums: List[int], k: int) -> float:
        s = sum(nums[:k])
        best = s
        for r in range(k, len(nums)):
            s += nums[r] - nums[r - k]
            best = max(best, s)
        return best / k
```

```cpp
class Solution {
public:
    double findMaxAverage(vector<int>& nums, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += nums[i];
        int best = sum;
        for (int r = k; r < (int)nums.size(); r++) {
            sum += nums[r] - nums[r - k];          // one enters, one leaves
            best = max(best, sum);
        }
        return (double)best / k;
    }
};
```

### Dry run — `nums = [3, -1, 4, 6, -2, 5]`, `k = 3`
| r | enters | leaves | sum | best |
|---|--------|--------|-----|------|
| (first window) | 3, −1, 4 | | 6 | 6 |
| 3 | 6 | 3 | 9 | 9 |
| 4 | −2 | −1 | 8 | 9 |
| 5 | 5 | 4 | 9 | 9 → **3.0** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Approach 2 is the fixed-window template. The sum fits in an `int` here (at most 10^5 × 10^4 = 10^9), but in general prefer `long` for running sums. Divide only once at the end, so floating-point error doesn't build up over many steps.
