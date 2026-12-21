# 41. First Missing Positive
note: The answer is in 1..n+1, so use the array itself as the hash table — swap each value v into index v−1, then the first index i with nums[i] ≠ i+1 gives the answer.
tags: Array, Hash Table

## Problem
Given an **unsorted** integer array `nums`, return the smallest positive integer (1, 2, 3, …) that does **not** appear in it.

Your algorithm must run in O(n) time and use O(1) extra space. You may modify the array.

## Examples
**Example 1**
```text
Input:  nums = [2, 1, 0]
Output: 3
```
1 and 2 are present, so 3 is the first missing positive.

**Example 2**
```text
Input:  nums = [5, 3, -2, 1]
Output: 2
```

**Example 3**
```text
Input:  nums = [8, 9, 10]
Output: 1
```

## Constraints
- 1 ≤ nums.length ≤ 10^5
- -2^31 ≤ nums[i] ≤ 2^31 - 1

## Hint 1
With n numbers, what's the **largest** the answer can possibly be?

## Hint 2
The answer is always in `1..n+1`. Numbers ≤ 0 or > n can never matter. A hash set would solve it in O(n) space, but can the array itself serve as that set?

## Hint 3
Value `v` (1 ≤ v ≤ n) has a natural home: index `v − 1`. Swap values into their homes until every slot holds its own value or junk. Then scan for the first index `i` where `nums[i] != i + 1`.

## Starter
```csharp
public class Solution {
    public int FirstMissingPositive(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int firstMissingPositive(int[] nums) {
        
    }
}
```

```python
class Solution:
    def firstMissingPositive(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int firstMissingPositive(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().firstMissingPositive([2, 1, 0])` => `3`
- `Solution().firstMissingPositive([5, 3, -2, 1])` => `2`
- `Solution().firstMissingPositive([8, 9, 10])` => `1`
- `Solution().firstMissingPositive([1, 1])` => `2`
- `Solution().firstMissingPositive([3, 4, -1, 1])` => `2`
- `Solution().firstMissingPositive([1, 2, 3])` => `4`

## Understanding
The key observation is a counting one. n slots can hold at most the values 1..n, so the answer is somewhere in `1..n+1`. That turns an unbounded search into "which of 1..n is missing?", and those n flags can be stored in the n slots of the array itself. The O(1)-space rule is what makes this problem Hard.

## Approach 1: Hash set
```csharp
public class Solution {
    public int FirstMissingPositive(int[] nums) {
        var set = new HashSet<int>(nums);
        int k = 1;
        while (set.Contains(k)) k++;
        return k;
    }
}
```

```java
class Solution {
    public int firstMissingPositive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int k = 1;
        while (set.contains(k)) k++;
        return k;
    }
}
```

```python
class Solution:
    def firstMissingPositive(self, nums: List[int]) -> int:
        values = set(nums)
        k = 1
        while k in values:
            k += 1
        return k
```

```cpp
class Solution {
public:
    int firstMissingPositive(vector<int>& nums) {
        unordered_set<int> set(nums.begin(), nums.end());
        int k = 1;
        while (set.count(k)) k++;
        return k;
    }
};
```

### Complexity
- **Time:** O(n) — `k` can climb at most n + 1 times.
- **Space:** O(n) — this breaks the O(1) requirement.

## Approach 2: Cyclic placement (array as hash table)
### Intuition
Try to make `nums[i] == i + 1` everywhere. For each slot, while it holds a value `v` in `1..n` that isn't already at its home `v − 1`, swap it home. Every swap puts one value in its final place, so there are at most n swaps in total. Afterwards, the first slot that doesn't hold its own value tells you which number is missing. If every slot is correct, the answer is `n + 1`.

### Algorithm
1. For `i` in 0..n−1: while `1 ≤ nums[i] ≤ n` and `nums[nums[i] − 1] != nums[i]`, swap `nums[i]` with `nums[nums[i] − 1]`.
2. For `i` in 0..n−1: if `nums[i] != i + 1`, return `i + 1`.
3. Return `n + 1`.

The condition `nums[nums[i] − 1] != nums[i]` (rather than `nums[i] != i + 1`) prevents an infinite loop when the same value appears twice, as in `[1, 1]`.

```csharp
public class Solution {
    public int FirstMissingPositive(int[] nums) {
        int n = nums.Length;
        for (int i = 0; i < n; i++)
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int j = nums[i] - 1;
                (nums[i], nums[j]) = (nums[j], nums[i]);
            }
        for (int i = 0; i < n; i++)
            if (nums[i] != i + 1) return i + 1;
        return n + 1;
    }
}
```

```java
class Solution {
    public int firstMissingPositive(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++)
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int j = nums[i] - 1;
                int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
            }
        for (int i = 0; i < n; i++)
            if (nums[i] != i + 1) return i + 1;
        return n + 1;
    }
}
```

```python
class Solution:
    def firstMissingPositive(self, nums: List[int]) -> int:
        n = len(nums)
        for i in range(n):
            while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
                j = nums[i] - 1
                nums[i], nums[j] = nums[j], nums[i]
        for i in range(n):
            if nums[i] != i + 1:
                return i + 1
        return n + 1
```

```cpp
class Solution {
public:
    int firstMissingPositive(vector<int>& nums) {
        int n = nums.size();
        for (int i = 0; i < n; i++)
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
                swap(nums[i], nums[nums[i] - 1]);      // put value v at index v - 1
        for (int i = 0; i < n; i++)
            if (nums[i] != i + 1) return i + 1;
        return n + 1;
    }
};
```

The C# tuple swap is safe here because `j` is computed **before** the swap. Writing `(nums[i], nums[nums[i] - 1]) = …` directly would re-read `nums[i]` midway and corrupt the swap.

### Dry run — `nums = [3, 4, -1, 1]`
| i | action | array |
|---|--------|-------|
| 0 | 3 → home 2: swap with −1 | [−1, 4, 3, 1] |
| 0 | −1 is junk, stop | |
| 1 | 4 → home 3: swap with 1 | [−1, 1, 3, 4] |
| 1 | 1 → home 0: swap with −1 | [1, −1, 3, 4] |
| 1 | −1 junk, stop | |
| 2, 3 | already home | |
| scan | index 1 holds −1 ≠ 2 | **2** |

### Complexity
- **Time:** O(n) — at most n swaps overall plus two linear passes.
- **Space:** O(1)

## Explain
Approach 2 meets the requirements. Another O(1)-space variant marks presence with **signs**. Replace every value outside 1..n with n + 1, then for each value `v` make `nums[|v| − 1]` negative, and the first positive slot is the answer. Both rest on the same insight: the answer is in 1..n+1, so the n indexes are enough to hold the flags.
