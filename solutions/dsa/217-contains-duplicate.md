# 217. Contains Duplicate
note: Add each value to a hash set; if it's already there, you found a duplicate — one pass, O(n).
tags: Array, Hash Table, Sorting

## Problem
Given an integer array `nums`, return `true` if some value appears **at least twice**, and `false` if every value is different.

## Examples
**Example 1**
```text
Input:  nums = [7, 2, 9, 2]
Output: true
```
2 appears at index 1 and index 3.

**Example 2**
```text
Input:  nums = [5, 1, 8]
Output: false
```

**Example 3**
```text
Input:  nums = [4, 4, 4, 1, 1]
Output: true
```

## Constraints
- 1 ≤ nums.length ≤ 10^5
- -10^9 ≤ nums[i] ≤ 10^9

## Hint 1
The obvious way compares every pair. How many comparisons is that for 10^5 numbers?

## Hint 2
If the array were sorted, where would two equal values end up?

## Hint 3
Even better: walk once and keep a set of values seen so far. A value that's already in the set is a duplicate.

## Starter
```csharp
public class Solution {
    public bool ContainsDuplicate(int[] nums) {
        
    }
}
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        
    }
}
```

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().containsDuplicate([7, 2, 9, 2])` => `True`
- `Solution().containsDuplicate([5, 1, 8])` => `False`
- `Solution().containsDuplicate([4, 4, 4, 1, 1])` => `True`
- `Solution().containsDuplicate([0])` => `False`
- `Solution().containsDuplicate([-1, 1, -1])` => `True`

## Understanding
This is the "have I seen this before?" question in its purest form. The three approaches show the classic trade-off: O(n²) time with O(1) space, O(n log n) time with O(1) extra space after sorting, or O(n) time with O(n) space using a hash set.

## Approach 1: Compare every pair
### Intuition
Check each pair `(i, j)` with `i < j`.

```csharp
public class Solution {
    public bool ContainsDuplicate(int[] nums) {
        for (int i = 0; i < nums.Length; i++)
            for (int j = i + 1; j < nums.Length; j++)
                if (nums[i] == nums[j]) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                if (nums[i] == nums[j]) return true;
        return false;
    }
}
```

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        n = len(nums)
        return any(nums[i] == nums[j] for i in range(n) for j in range(i + 1, n))
```

```cpp
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        for (size_t i = 0; i < nums.size(); i++)
            for (size_t j = i + 1; j < nums.size(); j++)
                if (nums[i] == nums[j]) return true;
        return false;
    }
};
```

### Complexity
- **Time:** O(n²) — about 5 × 10^9 comparisons for n = 10^5, which times out.
- **Space:** O(1)

## Approach 2: Sort, then check neighbours
### Intuition
After sorting, equal values sit next to each other, so you only need to compare each element with the one before it.

```csharp
public class Solution {
    public bool ContainsDuplicate(int[] nums) {
        Array.Sort(nums);
        for (int i = 1; i < nums.Length; i++)
            if (nums[i] == nums[i - 1]) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        Arrays.sort(nums);
        for (int i = 1; i < nums.length; i++)
            if (nums[i] == nums[i - 1]) return true;
        return false;
    }
}
```

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        nums.sort()
        return any(nums[i] == nums[i - 1] for i in range(1, len(nums)))
```

```cpp
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        for (size_t i = 1; i < nums.size(); i++)
            if (nums[i] == nums[i - 1]) return true;
        return false;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(1) extra (plus the sort's own stack), but it changes the input.

## Approach 3: Hash set
### Intuition
Keep a set of values seen so far. For each value, if it's already in the set, return `true`; otherwise add it. `Add` in C# and Java returns `false` when the value was already present, so one call does both the check and the insert.

### Algorithm
1. `seen` = empty set.
2. For each `x`: if `x` is in `seen`, return `true`; otherwise add it.
3. Return `false`.

```csharp
public class Solution {
    public bool ContainsDuplicate(int[] nums) {
        var seen = new HashSet<int>();
        foreach (int x in nums)
            if (!seen.Add(x)) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums)
            if (!seen.add(x)) return true;
        return false;
    }
}
```

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        seen = set()
        for x in nums:
            if x in seen:
                return True
            seen.add(x)
        return False
```

```cpp
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int x : nums)
            if (!seen.insert(x).second) return true;   // .second is false when x was already there
        return false;
    }
};
```

### Dry run — `nums = [7, 2, 9, 2]`
| x | seen before | action |
|---|-------------|--------|
| 7 | {} | add → {7} |
| 2 | {7} | add → {7, 2} |
| 9 | {7, 2} | add → {7, 2, 9} |
| 2 | {7, 2, 9} | already there → **true** |

### Complexity
- **Time:** O(n) on average.
- **Space:** O(n) for the set.

## Explain
Give Approach 3 by default and mention Approach 2 when memory matters. The one-liner `len(set(nums)) < len(nums)` (C#: `nums.Distinct().Count() < nums.Length`) is also O(n), but it always processes the whole array, while the loop stops at the first repeat.
