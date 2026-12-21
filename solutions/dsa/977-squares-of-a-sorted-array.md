# 977. Squares of a Sorted Array
note: The biggest square is always at one of the two ends — compare the ends and fill the result from the back.
tags: Two Pointers, Array, Sorting

## Problem
`nums` is sorted in non-decreasing order and may include negative numbers. Return a new array containing the square of every element, also sorted in non-decreasing order.

## Examples
**Example 1**
```text
Input:  nums = [-5, -2, 0, 3, 4]
Output: [0, 4, 9, 16, 25]
```
The squares are [25, 4, 0, 9, 16]; sorted they become [0, 4, 9, 16, 25].

**Example 2**
```text
Input:  nums = [-3, -3, 1, 6]
Output: [1, 9, 9, 36]
```

## Constraints
- 1 ≤ nums.length ≤ 10^4
- -10^4 ≤ nums[i] ≤ 10^4
- `nums` is sorted in non-decreasing order.

## Follow-up
Squaring and then sorting is O(n log n). Can you do it in O(n)?

## Hint 1
Squaring would keep the order if there were no negatives. What do negatives do to the order?

## Hint 2
The squares get smaller toward the "zero point" and larger toward both ends. So the largest square is at the far left or the far right.

## Hint 3
Compare `|nums[l]|` and `|nums[r]|`, put the larger square at the **end** of the result, move that pointer inward, and fill the result backwards.

## Starter
```csharp
public class Solution {
    public int[] SortedSquares(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int[] sortedSquares(int[] nums) {
        
    }
}
```

```python
class Solution:
    def sortedSquares(self, nums: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> sortedSquares(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().sortedSquares([-5, -2, 0, 3, 4])` => `[0, 4, 9, 16, 25]`
- `Solution().sortedSquares([-3, -3, 1, 6])` => `[1, 9, 9, 36]`
- `Solution().sortedSquares([-7, -3, -1])` => `[1, 9, 49]`
- `Solution().sortedSquares([2])` => `[4]`

## Understanding
Squaring a negative number makes it positive, so `-5` (the smallest input) becomes `25` (the largest output). The squared values form a "valley": they fall as you move toward zero and rise toward both ends. Merging the two slopes of that valley gives a sorted array in linear time.

## Approach 1: Square, then sort
### Intuition
Do exactly what the statement says.

```csharp
public class Solution {
    public int[] SortedSquares(int[] nums) {
        var res = nums.Select(x => x * x).ToArray();
        Array.Sort(res);
        return res;
    }
}
```

```java
class Solution {
    public int[] sortedSquares(int[] nums) {
        int[] res = new int[nums.length];
        for (int i = 0; i < nums.length; i++) res[i] = nums[i] * nums[i];
        Arrays.sort(res);
        return res;
    }
}
```

```python
class Solution:
    def sortedSquares(self, nums: List[int]) -> List[int]:
        return sorted(x * x for x in nums)
```

```cpp
class Solution {
public:
    vector<int> sortedSquares(vector<int>& nums) {
        vector<int> res;
        for (int x : nums) res.push_back(x * x);
        sort(res.begin(), res.end());
        return res;
    }
};
```

### Complexity
- **Time:** O(n log n) — the sort.
- **Space:** O(n) for the output (plus the sort's own space).

## Approach 2: Two pointers from the ends
### Intuition
The largest remaining square is always at `l` or `r`. Write it into the last free slot of the result and move that pointer inward. Repeat until the pointers cross. This is a merge of two sorted runs, done from the outside in.

### Algorithm
1. `l = 0`, `r = n - 1`, `pos = n - 1`.
2. While `l <= r`: if `|nums[l]| > |nums[r]|`, set `res[pos] = nums[l]²`, `l++`; else set `res[pos] = nums[r]²`, `r--`. Then `pos--`.

```csharp
public class Solution {
    public int[] SortedSquares(int[] nums) {
        int n = nums.Length, l = 0, r = n - 1;
        var res = new int[n];
        for (int pos = n - 1; pos >= 0; pos--) {
            if (Math.Abs(nums[l]) > Math.Abs(nums[r])) { res[pos] = nums[l] * nums[l]; l++; }
            else { res[pos] = nums[r] * nums[r]; r--; }
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] sortedSquares(int[] nums) {
        int n = nums.length, l = 0, r = n - 1;
        int[] res = new int[n];
        for (int pos = n - 1; pos >= 0; pos--) {
            if (Math.abs(nums[l]) > Math.abs(nums[r])) { res[pos] = nums[l] * nums[l]; l++; }
            else { res[pos] = nums[r] * nums[r]; r--; }
        }
        return res;
    }
}
```

```python
class Solution:
    def sortedSquares(self, nums: List[int]) -> List[int]:
        n = len(nums)
        res = [0] * n
        l, r = 0, n - 1
        for pos in range(n - 1, -1, -1):
            if abs(nums[l]) > abs(nums[r]):
                res[pos] = nums[l] * nums[l]
                l += 1
            else:
                res[pos] = nums[r] * nums[r]
                r -= 1
        return res
```

```cpp
class Solution {
public:
    vector<int> sortedSquares(vector<int>& nums) {
        int n = nums.size(), l = 0, r = n - 1;
        vector<int> res(n);
        for (int pos = n - 1; pos >= 0; pos--) {   // fill from the biggest square down
            if (abs(nums[l]) > abs(nums[r])) { res[pos] = nums[l] * nums[l]; l++; }
            else { res[pos] = nums[r] * nums[r]; r--; }
        }
        return res;
    }
};
```

### Dry run — `nums = [-5, -2, 0, 3, 4]`
| l | r | compare | write | res |
|---|---|---------|-------|-----|
| 0 | 4 | 5 vs 4 | 25 at 4 | [_, _, _, _, 25] |
| 1 | 4 | 2 vs 4 | 16 at 3 | [_, _, _, 16, 25] |
| 1 | 3 | 2 vs 3 | 9 at 2 | [_, _, 9, 16, 25] |
| 1 | 2 | 2 vs 0 | 4 at 1 | [_, 4, 9, 16, 25] |
| 2 | 2 | 0 vs 0 | 0 at 0 | [0, 4, 9, 16, 25] |

### Complexity
- **Time:** O(n) — every element is written once.
- **Space:** O(1) extra (the output array doesn't count).

## Explain
Approach 2 answers the follow-up. Filling from the **back** matters: from the outside you always know the largest remaining square, never the smallest.

The same trick (merge from the end) solves *Merge Sorted Array* (LeetCode 88) in place.
