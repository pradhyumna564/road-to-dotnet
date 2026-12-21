# 16. 3Sum Closest
note: Same skeleton as 3Sum — sort, fix one, two-pointer the rest — but track the sum with the smallest distance to the target instead of collecting hits.
tags: Two Pointers, Array, Sorting

## Problem
Given an integer array `nums` and an integer `target`, pick three numbers from three different positions so that their sum is **as close as possible** to `target`. Return that sum (not the three numbers).

You may assume exactly one closest sum exists.

## Examples
**Example 1**
```text
Input:  nums = [-3, 1, 2, 5], target = 2
Output: 3
```
The possible sums are 0, 3, 4 and 8. The closest to 2 is 3 (-3 + 1 + 5); its distance is 1, and 0 is 2 away.

**Example 2**
```text
Input:  nums = [1, 1, 1], target = 100
Output: 3
```
There's only one choice.

## Constraints
- 3 ≤ nums.length ≤ 500
- -1000 ≤ nums[i] ≤ 1000
- -10^4 ≤ target ≤ 10^4

## Hint 1
How does 3Sum find triplets? Which part of that changes when you want "closest" instead of "exactly equal"?

## Hint 2
Sort, fix `nums[i]`, and run left/right pointers on the rest. After every sum, check whether it beats your best distance so far.

## Hint 3
To move: if the sum is below the target, `l++` (you need bigger); if it's above, `r--`. If it equals the target, return straight away — nothing can be closer.

## Starter
```csharp
public class Solution {
    public int ThreeSumClosest(int[] nums, int target) {
        
    }
}
```

```java
class Solution {
    public int threeSumClosest(int[] nums, int target) {
        
    }
}
```

```python
class Solution:
    def threeSumClosest(self, nums: List[int], target: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int threeSumClosest(vector<int>& nums, int target) {

    }
};
```

## Tests
- `Solution().threeSumClosest([-3, 1, 2, 5], 2)` => `3`
- `Solution().threeSumClosest([1, 1, 1], 100)` => `3`
- `Solution().threeSumClosest([-1, 2, 1, -4], 1)` => `2`
- `Solution().threeSumClosest([0, 0, 0], 1)` => `0`
- `Solution().threeSumClosest([4, 0, 5, -5, 3, 3, 0, -4, -5], -2)` => `-2`

## Understanding
This is an optimisation, not a search: every triplet is a candidate, and you want the one with the smallest `|sum - target|`. The two-pointer step is still safe on a sorted array. When the sum is too small, any triplet with the same `i` and `l` but a smaller `r` is even smaller, so it can't be closer. Dropping `l` is therefore safe, and the mirror argument works for `r`.

## Approach 1: Try every triplet
```csharp
public class Solution {
    public int ThreeSumClosest(int[] nums, int target) {
        int best = nums[0] + nums[1] + nums[2];
        for (int i = 0; i < nums.Length; i++)
            for (int j = i + 1; j < nums.Length; j++)
                for (int k = j + 1; k < nums.Length; k++) {
                    int s = nums[i] + nums[j] + nums[k];
                    if (Math.Abs(s - target) < Math.Abs(best - target)) best = s;
                }
        return best;
    }
}
```

```java
class Solution {
    public int threeSumClosest(int[] nums, int target) {
        int best = nums[0] + nums[1] + nums[2];
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                for (int k = j + 1; k < nums.length; k++) {
                    int s = nums[i] + nums[j] + nums[k];
                    if (Math.abs(s - target) < Math.abs(best - target)) best = s;
                }
        return best;
    }
}
```

```python
class Solution:
    def threeSumClosest(self, nums: List[int], target: int) -> int:
        return min((a + b + c for a, b, c in itertools.combinations(nums, 3)),
                   key=lambda s: abs(s - target))
```

```cpp
class Solution {
public:
    int threeSumClosest(vector<int>& nums, int target) {
        int n = nums.size(), best = nums[0] + nums[1] + nums[2];
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                for (int k = j + 1; k < n; k++) {
                    int s = nums[i] + nums[j] + nums[k];
                    if (abs(s - target) < abs(best - target)) best = s;
                }
        return best;
    }
};
```

### Complexity
- **Time:** O(n³) — about 2 × 10^7 triplets for n = 500. That's borderline, and fine in C# or Java but slow in Python.
- **Space:** O(1)

## Approach 2: Sort + two pointers
### Intuition
This is 3Sum's loop with a running "best". Every sum the pointers visit is a candidate. Moving the pointer toward the target is safe for the reason given in *Understanding*. An exact match can be returned at once.

### Algorithm
1. Sort. `best = nums[0] + nums[1] + nums[2]`.
2. For each `i`: `l = i + 1`, `r = n - 1`. While `l < r`:
   - `s = nums[i] + nums[l] + nums[r]`; if `|s - target| < |best - target|`, set `best = s`;
   - if `s < target`, do `l++`; else if `s > target`, do `r--`; else return `s`.
3. Return `best`.

```csharp
public class Solution {
    public int ThreeSumClosest(int[] nums, int target) {
        Array.Sort(nums);
        int best = nums[0] + nums[1] + nums[2];
        for (int i = 0; i < nums.Length - 2; i++) {
            int l = i + 1, r = nums.Length - 1;
            while (l < r) {
                int s = nums[i] + nums[l] + nums[r];
                if (Math.Abs(s - target) < Math.Abs(best - target)) best = s;
                if (s < target) l++;
                else if (s > target) r--;
                else return s;
            }
        }
        return best;
    }
}
```

```java
class Solution {
    public int threeSumClosest(int[] nums, int target) {
        Arrays.sort(nums);
        int best = nums[0] + nums[1] + nums[2];
        for (int i = 0; i < nums.length - 2; i++) {
            int l = i + 1, r = nums.length - 1;
            while (l < r) {
                int s = nums[i] + nums[l] + nums[r];
                if (Math.abs(s - target) < Math.abs(best - target)) best = s;
                if (s < target) l++;
                else if (s > target) r--;
                else return s;
            }
        }
        return best;
    }
}
```

```python
class Solution:
    def threeSumClosest(self, nums: List[int], target: int) -> int:
        nums.sort()
        best = nums[0] + nums[1] + nums[2]
        for i in range(len(nums) - 2):
            l, r = i + 1, len(nums) - 1
            while l < r:
                s = nums[i] + nums[l] + nums[r]
                if abs(s - target) < abs(best - target):
                    best = s
                if s < target:
                    l += 1
                elif s > target:
                    r -= 1
                else:
                    return s
        return best
```

```cpp
class Solution {
public:
    int threeSumClosest(vector<int>& nums, int target) {
        sort(nums.begin(), nums.end());
        int n = nums.size(), best = nums[0] + nums[1] + nums[2];
        for (int i = 0; i < n - 2; i++) {
            int l = i + 1, r = n - 1;
            while (l < r) {
                int s = nums[i] + nums[l] + nums[r];
                if (abs(s - target) < abs(best - target)) best = s;
                if (s < target) l++;
                else if (s > target) r--;
                else return s;
            }
        }
        return best;
    }
};
```

### Dry run — `nums = [-3, 1, 2, 5]`, `target = 2`
| i | l | r | sum | best | move |
|---|---|---|-----|------|------|
| 0 (-3) | 1 | 3 | -3+1+5 = 3 | 3 (dist 1) | 3 > 2 → r-- |
| 0 (-3) | 1 | 2 | -3+1+2 = 0 | 3 (0 is dist 2) | 0 < 2 → l++ → stop |
| 1 (1) | 2 | 3 | 1+2+5 = 8 | 3 | 8 > 2 → r-- → stop |

Answer **3**.

### Complexity
- **Time:** O(n²)
- **Space:** O(1) extra (ignoring the sort).

## Explain
Approach 2 is optimal. You don't need to skip duplicates here: repeats only recompute sums you've already seen, which can't break the answer. Skipping equal `nums[i]` values is still a nice small speed-up.
