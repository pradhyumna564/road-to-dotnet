# 238. Product of Array Except Self
note: answer[i] = (product of everything left of i) × (product of everything right of i) — one pass from the left, one from the right, no division.
tags: Array, Prefix Sum

## Problem
Given an integer array `nums`, return an array `answer` where `answer[i]` is the product of **every element except `nums[i]`**.

You must not use division, and the algorithm must run in O(n) time. Every such product is guaranteed to fit in a 32-bit integer.

## Examples
**Example 1**
```text
Input:  nums = [2, 3, 4, 5]
Output: [60, 40, 30, 24]
```
For index 0: 3 × 4 × 5 = 60. For index 1: 2 × 4 × 5 = 40, and so on.

**Example 2**
```text
Input:  nums = [-1, 2, 0, 3]
Output: [0, 0, -6, 0]
```
Every product that includes the 0 is 0; only index 2 skips it: −1 × 2 × 3 = −6.

## Constraints
- 2 ≤ nums.length ≤ 10^5
- -30 ≤ nums[i] ≤ 30
- Every prefix and suffix product fits in a 32-bit integer.

## Follow-up
Can you do it with O(1) extra space? The output array doesn't count.

## Hint 1
Dividing the total product by `nums[i]` is banned, and it breaks when a 0 is present anyway. What two pieces make up "everything except i"?

## Hint 2
Everything except `i` = everything **left** of `i` times everything **right** of `i`. Both can be built up as running products.

## Hint 3
First pass, left to right: `answer[i]` = product of `nums[0..i-1]`. Second pass, right to left: keep a running `right` product and multiply it into `answer[i]`.

## Starter
```csharp
public class Solution {
    public int[] ProductExceptSelf(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        
    }
}
```

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().productExceptSelf([2, 3, 4, 5])` => `[60, 40, 30, 24]`
- `Solution().productExceptSelf([-1, 2, 0, 3])` => `[0, 0, -6, 0]`
- `Solution().productExceptSelf([0, 0, 4])` => `[0, 0, 0]`
- `Solution().productExceptSelf([7, 1])` => `[1, 7]`

## Understanding
Division would be the obvious trick (total ÷ nums[i]), but it's forbidden and it also fails on zeros. The real lesson is **decomposition**: "all except i" splits into a left part and a right part, and each part can be built with a running product (the multiplication version of a prefix sum).

## Approach 1: Recompute for each index
```csharp
public class Solution {
    public int[] ProductExceptSelf(int[] nums) {
        var res = new int[nums.Length];
        for (int i = 0; i < nums.Length; i++) {
            int p = 1;
            for (int j = 0; j < nums.Length; j++) if (j != i) p *= nums[j];
            res[i] = p;
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int[] res = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            int p = 1;
            for (int j = 0; j < nums.length; j++) if (j != i) p *= nums[j];
            res[i] = p;
        }
        return res;
    }
}
```

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        res = []
        for i in range(len(nums)):
            p = 1
            for j, x in enumerate(nums):
                if j != i:
                    p *= x
            res.append(p)
        return res
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> res(n);
        for (int i = 0; i < n; i++) {
            int p = 1;
            for (int j = 0; j < n; j++) if (j != i) p *= nums[j];
            res[i] = p;
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1) besides the output.

## Approach 2: Prefix and suffix arrays
### Intuition
Precompute `left[i]` (the product of everything before `i`) and `right[i]` (the product of everything after `i`). Then `answer[i] = left[i] × right[i]`.

```csharp
public class Solution {
    public int[] ProductExceptSelf(int[] nums) {
        int n = nums.Length;
        int[] left = new int[n], right = new int[n], res = new int[n];
        left[0] = 1; right[n - 1] = 1;
        for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
        for (int i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
        for (int i = 0; i < n; i++) res[i] = left[i] * right[i];
        return res;
    }
}
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] left = new int[n], right = new int[n], res = new int[n];
        left[0] = 1; right[n - 1] = 1;
        for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
        for (int i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
        for (int i = 0; i < n; i++) res[i] = left[i] * right[i];
        return res;
    }
}
```

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums)
        left, right = [1] * n, [1] * n
        for i in range(1, n):
            left[i] = left[i - 1] * nums[i - 1]
        for i in range(n - 2, -1, -1):
            right[i] = right[i + 1] * nums[i + 1]
        return [l * r for l, r in zip(left, right)]
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> left(n, 1), right(n, 1), res(n);
        for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
        for (int i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
        for (int i = 0; i < n; i++) res[i] = left[i] * right[i];
        return res;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) for the two helper arrays.

## Approach 3: Left products in the output, right product on the fly
### Intuition
Store the left products directly in the output array. Then walk from the right with a single variable `right` (the product of everything after `i`) and multiply it in. That removes both helper arrays.

### Algorithm
1. `res[0] = 1`; for `i` = 1..n−1: `res[i] = res[i−1] × nums[i−1]`.
2. `right = 1`; for `i` = n−1 down to 0: `res[i] *= right`, then `right *= nums[i]`.

```csharp
public class Solution {
    public int[] ProductExceptSelf(int[] nums) {
        int n = nums.Length;
        var res = new int[n];
        res[0] = 1;
        for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];
        int right = 1;
        for (int i = n - 1; i >= 0; i--) { res[i] *= right; right *= nums[i]; }
        return res;
    }
}
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        res[0] = 1;
        for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];
        int right = 1;
        for (int i = n - 1; i >= 0; i--) { res[i] *= right; right *= nums[i]; }
        return res;
    }
}
```

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums)
        res = [1] * n
        for i in range(1, n):
            res[i] = res[i - 1] * nums[i - 1]
        right = 1
        for i in range(n - 1, -1, -1):
            res[i] *= right
            right *= nums[i]
        return res
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> res(n);
        res[0] = 1;
        for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];   // left products
        int right = 1;
        for (int i = n - 1; i >= 0; i--) { res[i] *= right; right *= nums[i]; }
        return res;
    }
};
```

### Dry run — `nums = [2, 3, 4, 5]`
| i | res after left pass | right (before) | res[i] final | right (after) |
|---|---------------------|----------------|--------------|---------------|
| 3 | 24 | 1 | 24 | 5 |
| 2 | 6 | 5 | 30 | 20 |
| 1 | 2 | 20 | 40 | 60 |
| 0 | 1 | 60 | 60 | 120 |

### Complexity
- **Time:** O(n) — two passes.
- **Space:** O(1) besides the output array.

## Explain
Approach 3 answers the follow-up. Interviewers like to ask why you don't just divide. Division is banned here, and with a zero in the array the total product is 0, so you'd need special cases for one zero versus two or more. The left × right decomposition handles zeros naturally.
