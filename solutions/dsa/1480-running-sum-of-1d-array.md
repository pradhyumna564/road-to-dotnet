# 1480. Running Sum of 1d Array
note: Each running total is the previous running total plus the current element — one pass, and it can be done in place.
tags: Array, Prefix Sum

## Problem
Given an array `nums`, return an array where position `i` holds the sum `nums[0] + nums[1] + … + nums[i]`. This is the **running sum** (or cumulative sum).

## Examples
**Example 1**
```text
Input:  nums = [2, 5, 1, 4]
Output: [2, 7, 8, 12]
```
2, then 2 + 5, then 2 + 5 + 1, then 2 + 5 + 1 + 4.

**Example 2**
```text
Input:  nums = [1, 1, 1]
Output: [1, 2, 3]
```

**Example 3**
```text
Input:  nums = [6, -6, 3]
Output: [6, 0, 3]
```

## Constraints
- 1 ≤ nums.length ≤ 1000
- -10^6 ≤ nums[i] ≤ 10^6

## Hint 1
How is position `i` of the answer related to position `i − 1`?

## Hint 2
`answer[i] = answer[i − 1] + nums[i]`. You never need to add up from the start again.

## Hint 3
You can even overwrite `nums` itself: `nums[i] += nums[i − 1]` for `i` from 1 upward.

## Starter
```csharp
public class Solution {
    public int[] RunningSum(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int[] runningSum(int[] nums) {
        
    }
}
```

```python
class Solution:
    def runningSum(self, nums: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> runningSum(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().runningSum([2, 5, 1, 4])` => `[2, 7, 8, 12]`
- `Solution().runningSum([1, 1, 1])` => `[1, 2, 3]`
- `Solution().runningSum([6, -6, 3])` => `[6, 0, 3]`
- `Solution().runningSum([9])` => `[9]`

## Understanding
This is the building block of the whole lesson. Every other problem here either computes running totals or subtracts two of them. Note that this is the **inclusive** version (`answer[i]` includes `nums[i]`), unlike the n + 1 "exclusive" prefix array used for range queries.

## Approach 1: Re-add from the start
```csharp
public class Solution {
    public int[] RunningSum(int[] nums) {
        var res = new int[nums.Length];
        for (int i = 0; i < nums.Length; i++)
            for (int j = 0; j <= i; j++) res[i] += nums[j];
        return res;
    }
}
```

```java
class Solution {
    public int[] runningSum(int[] nums) {
        int[] res = new int[nums.length];
        for (int i = 0; i < nums.length; i++)
            for (int j = 0; j <= i; j++) res[i] += nums[j];
        return res;
    }
}
```

```python
class Solution:
    def runningSum(self, nums: List[int]) -> List[int]:
        return [sum(nums[:i + 1]) for i in range(len(nums))]
```

```cpp
class Solution {
public:
    vector<int> runningSum(vector<int>& nums) {
        vector<int> res(nums.size(), 0);
        for (size_t i = 0; i < nums.size(); i++)
            for (size_t j = 0; j <= i; j++) res[i] += nums[j];
        return res;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1) besides the output.

## Approach 2: Carry the total forward
### Intuition
Each answer reuses the previous one: add just the new element.

### Algorithm
For `i` from 1 to n − 1: `nums[i] += nums[i − 1]`. Return `nums`.

```csharp
public class Solution {
    public int[] RunningSum(int[] nums) {
        for (int i = 1; i < nums.Length; i++) nums[i] += nums[i - 1];
        return nums;
    }
}
```

```java
class Solution {
    public int[] runningSum(int[] nums) {
        for (int i = 1; i < nums.length; i++) nums[i] += nums[i - 1];
        return nums;
    }
}
```

```python
class Solution:
    def runningSum(self, nums: List[int]) -> List[int]:
        for i in range(1, len(nums)):
            nums[i] += nums[i - 1]
        return nums
```

```cpp
class Solution {
public:
    vector<int> runningSum(vector<int>& nums) {
        for (size_t i = 1; i < nums.size(); i++) nums[i] += nums[i - 1];
        return nums;
    }
};
```

### Dry run — `nums = [2, 5, 1, 4]`
| i | nums[i] before | + nums[i−1] | nums after |
|---|----------------|-------------|------------|
| 1 | 5 | 2 | [2, 7, 1, 4] |
| 2 | 1 | 7 | [2, 7, 8, 4] |
| 3 | 4 | 8 | [2, 7, 8, 12] |

### Complexity
- **Time:** O(n)
- **Space:** O(1) — it works in place.

## Explain
Approach 2 is optimal. Library one-liners: Python `list(itertools.accumulate(nums))`; C# has no built-in scan, so use a loop. In an interview, mention that you're modifying the input in place, and offer to copy it first if the caller still needs the original.
