# 26. Remove Duplicates from Sorted Array
note: Sorted means duplicates sit next to each other — keep a write pointer and only write a value when it differs from the last one written.
tags: Two Pointers, Array

## Problem
`nums` is sorted in non-decreasing order and may contain repeats. Rearrange it **in place** so that the first `k` slots hold each distinct value exactly once, still in sorted order, and return `k`.

Whatever is left in the slots after index `k - 1` doesn't matter. Use O(1) extra memory.

## Examples
**Example 1**
```text
Input:  nums = [1, 1, 2]
Output: 2, nums starts with [1, 2]
```

**Example 2**
```text
Input:  nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]
Output: 5, nums starts with [0, 1, 2, 3, 4]
```
The values after the first five slots can be anything.

**Example 3**
```text
Input:  nums = [-3, -1, 7]
Output: 3, nums starts with [-3, -1, 7]
```
No duplicates, so nothing changes.

## Constraints
- 1 ≤ nums.length ≤ 3 × 10^4
- -100 ≤ nums[i] ≤ 100
- `nums` is sorted in non-decreasing order.

## Hint 1
Because the array is sorted, where can a copy of `nums[i]` be? Only right next to it.

## Hint 2
Keep a pointer `k` to the end of the "unique so far" prefix. Scan the array with a second pointer.

## Hint 3
When the scanned value differs from `nums[k - 1]` (the last kept value), copy it to `nums[k]` and do `k++`. The first element is always kept.

## Starter
```csharp
public class Solution {
    public int RemoveDuplicates(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int removeDuplicates(int[] nums) {
        
    }
}
```

```python
class Solution:
    def removeDuplicates(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int removeDuplicates(vector<int>& nums) {

    }
};
```

## Tests
- `first_k(Solution().removeDuplicates, [1, 1, 2])` => `[1, 2]`
- `first_k(Solution().removeDuplicates, [0, 0, 1, 1, 1, 2, 2, 3, 3, 4])` => `[0, 1, 2, 3, 4]`
- `first_k(Solution().removeDuplicates, [-3, -1, 7])` => `[-3, -1, 7]`
- `first_k(Solution().removeDuplicates, [5, 5, 5, 5])` => `[5]`
- `Solution().removeDuplicates([1, 2, 2, 3])` => `3`

## Understanding
The output is the count `k` plus the edited prefix of `nums`. The judge only reads the first `k` slots. "Sorted" is the key fact: equal values always sit next to each other, so you only ever compare a value with the last one you kept.

## Approach 1: Set, then write back
### Intuition
Collect the distinct values in order (a sorted set, or a set plus the sorted order), then write them into the front of `nums`.

### Algorithm
1. Walk `nums`; add each value to an ordered list if it's not in the seen-set.
2. Copy the list into `nums[0..k-1]`; return `k`.

```csharp
public class Solution {
    public int RemoveDuplicates(int[] nums) {
        var seen = new HashSet<int>(); var order = new List<int>();
        foreach (int x in nums) if (seen.Add(x)) order.Add(x);
        for (int i = 0; i < order.Count; i++) nums[i] = order[i];
        return order.Count;
    }
}
```

```java
class Solution {
    public int removeDuplicates(int[] nums) {
        Set<Integer> seen = new HashSet<>(); List<Integer> order = new ArrayList<>();
        for (int x : nums) if (seen.add(x)) order.add(x);
        for (int i = 0; i < order.size(); i++) nums[i] = order.get(i);
        return order.size();
    }
}
```

```python
class Solution:
    def removeDuplicates(self, nums: List[int]) -> int:
        order = list(dict.fromkeys(nums))   # keeps first-seen order
        nums[:len(order)] = order
        return len(order)
```

```cpp
class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        unordered_set<int> seen;
        vector<int> order;
        for (int x : nums) if (seen.insert(x).second) order.push_back(x);
        for (size_t i = 0; i < order.size(); i++) nums[i] = order[i];
        return order.size();
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) — breaks the O(1) memory rule.

## Approach 2: Read/write pointers
### Intuition
`k` is the length of the clean prefix. `nums[0]` is always kept, so start at `k = 1`. Scan `i` from 1. If `nums[i]` differs from `nums[k - 1]`, it's a new value: write it at `nums[k]` and grow the prefix. Otherwise it's a repeat, so skip it.

### Algorithm
1. `k = 1`.
2. For `i` in 1..n-1: if `nums[i] != nums[k - 1]`, set `nums[k] = nums[i]`, `k++`.
3. Return `k`.

```csharp
public class Solution {
    public int RemoveDuplicates(int[] nums) {
        int k = 1;
        for (int i = 1; i < nums.Length; i++)
            if (nums[i] != nums[k - 1]) nums[k++] = nums[i];
        return k;
    }
}
```

```java
class Solution {
    public int removeDuplicates(int[] nums) {
        int k = 1;
        for (int i = 1; i < nums.length; i++)
            if (nums[i] != nums[k - 1]) nums[k++] = nums[i];
        return k;
    }
}
```

```python
class Solution:
    def removeDuplicates(self, nums: List[int]) -> int:
        k = 1
        for i in range(1, len(nums)):
            if nums[i] != nums[k - 1]:
                nums[k] = nums[i]
                k += 1
        return k
```

```cpp
class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        int k = 1;                                 // nums[0..k-1] holds the unique values
        for (size_t i = 1; i < nums.size(); i++)
            if (nums[i] != nums[k - 1]) nums[k++] = nums[i];
        return k;
    }
};
```

### Dry run — `nums = [1, 1, 2, 2, 3]`
| i | nums[i] | nums[k-1] | action | prefix | k |
|---|---------|-----------|--------|--------|---|
| 1 | 1 | 1 | repeat, skip | [1] | 1 |
| 2 | 2 | 1 | write at 1 | [1, 2] | 2 |
| 3 | 2 | 2 | repeat, skip | [1, 2] | 2 |
| 4 | 3 | 2 | write at 2 | [1, 2, 3] | 3 |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Approach 2 is optimal. A useful generalisation: to allow each value **at most m times**, compare with `nums[k - m]` instead of `nums[k - 1]` (this is LeetCode 80 with m = 2). Same loop, different look-back.
