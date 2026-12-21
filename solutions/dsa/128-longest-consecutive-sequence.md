# 128. Longest Consecutive Sequence
note: Put everything in a hash set; only start counting at numbers whose predecessor (x − 1) is missing, so each run is walked once — O(n).
tags: Array, Hash Table, Union Find

## Problem
Given an **unsorted** integer array `nums`, return the length of the longest run of consecutive integers (`x, x+1, x+2, …`) whose values all appear in the array. The values can be in any order in the array, and duplicates count once.

Your algorithm must run in O(n) time.

## Examples
**Example 1**
```text
Input:  nums = [10, 4, 20, 1, 3, 2]
Output: 4
```
The run 1, 2, 3, 4 is the longest.

**Example 2**
```text
Input:  nums = [0, -1, 5, 1, 1, 6]
Output: 3
```
-1, 0, 1 (the duplicate 1 doesn't make the run longer).

**Example 3**
```text
Input:  nums = []
Output: 0
```

## Constraints
- 0 ≤ nums.length ≤ 10^5
- -10^9 ≤ nums[i] ≤ 10^9

## Hint 1
Sorting makes it easy but costs O(n log n). What gives you "is x + 1 present?" in O(1)?

## Hint 2
With a set, you can walk up from any `x`: x+1, x+2, … But starting a walk from **every** number can be O(n²) on a long run.

## Hint 3
Only start a walk at `x` if `x − 1` is **not** in the set, which means `x` is the start of its run. Every number is then visited by at most one walk.

## Starter
```csharp
public class Solution {
    public int LongestConsecutive(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        
    }
}
```

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int longestConsecutive(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().longestConsecutive([10, 4, 20, 1, 3, 2])` => `4`
- `Solution().longestConsecutive([0, -1, 5, 1, 1, 6])` => `3`
- `Solution().longestConsecutive([])` => `0`
- `Solution().longestConsecutive([9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6])` => `7`
- `Solution().longestConsecutive([5])` => `1`

## Understanding
"Consecutive" refers to **values**, not positions: `[3, 1, 2]` holds the run 1, 2, 3. Watch out for duplicates (they mustn't extend or break a run), negative numbers and the empty array. The O(n) trick is a neat bit of amortised analysis: each element is touched a constant number of times overall, even though there's a loop inside a loop.

## Approach 1: Sort and scan
### Intuition
After sorting, a run is a stretch where each value is the previous value + 1. Equal neighbours are skipped.

```csharp
public class Solution {
    public int LongestConsecutive(int[] nums) {
        if (nums.Length == 0) return 0;
        Array.Sort(nums);
        int best = 1, cur = 1;
        for (int i = 1; i < nums.Length; i++) {
            if (nums[i] == nums[i - 1]) continue;
            cur = nums[i] == nums[i - 1] + 1 ? cur + 1 : 1;
            best = Math.Max(best, cur);
        }
        return best;
    }
}
```

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        if (nums.length == 0) return 0;
        Arrays.sort(nums);
        int best = 1, cur = 1;
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] == nums[i - 1]) continue;
            cur = nums[i] == nums[i - 1] + 1 ? cur + 1 : 1;
            best = Math.max(best, cur);
        }
        return best;
    }
}
```

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        if not nums:
            return 0
        nums.sort()
        best = cur = 1
        for i in range(1, len(nums)):
            if nums[i] == nums[i - 1]:
                continue
            cur = cur + 1 if nums[i] == nums[i - 1] + 1 else 1
            best = max(best, cur)
        return best
```

```cpp
class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        if (nums.empty()) return 0;
        sort(nums.begin(), nums.end());
        int best = 1, cur = 1;
        for (size_t i = 1; i < nums.size(); i++) {
            if (nums[i] == nums[i - 1]) continue;
            cur = nums[i] == nums[i - 1] + 1 ? cur + 1 : 1;
            best = max(best, cur);
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(1) extra (in-place sort).

## Approach 2: Hash set, start only at run beginnings
### Intuition
Put all the values into a set. A number `x` **starts** a run exactly when `x − 1` isn't in the set. From each start, count upward while `x + 1, x + 2, …` exist. Each value belongs to exactly one run and is stepped over only by that run's walk, so all the walks together take O(n).

### Algorithm
1. `set` = all values.
2. For each `x` in the set: if `x − 1` is in the set, skip it. Otherwise count `len` while `x + len` is in the set, and update `best`.
3. Return `best`.

```csharp
public class Solution {
    public int LongestConsecutive(int[] nums) {
        var set = new HashSet<int>(nums);
        int best = 0;
        foreach (int x in set) {
            if (set.Contains(x - 1)) continue;          // not the start of a run
            int len = 1;
            while (set.Contains(x + len)) len++;
            best = Math.Max(best, len);
        }
        return best;
    }
}
```

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;          // not the start of a run
            int len = 1;
            while (set.contains(x + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }
}
```

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        values = set(nums)
        best = 0
        for x in values:
            if x - 1 in values:
                continue                                 # not the start of a run
            length = 1
            while x + length in values:
                length += 1
            best = max(best, length)
        return best
```

```cpp
class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> set(nums.begin(), nums.end());
        int best = 0;
        for (int x : set) {
            if (set.count(x - 1)) continue;            // not the start of a run
            int len = 1;
            while (set.count(x + len)) len++;
            best = max(best, len);
        }
        return best;
    }
};
```

### Dry run — `nums = [10, 4, 20, 1, 3, 2]`
| x | x − 1 in set? | walk | len |
|---|---------------|------|-----|
| 10 | no (9) | 11? no | 1 |
| 4 | yes (3) | skip | — |
| 20 | no | 21? no | 1 |
| 1 | no (0) | 2 ✓ 3 ✓ 4 ✓ 5 ✗ | **4** |
| 3 | yes | skip | — |
| 2 | yes | skip | — |

### Complexity
- **Time:** O(n) — every value is checked as a possible start once and walked over once.
- **Space:** O(n) for the set.

## Explain
Approach 2 meets the O(n) requirement. Interviewers often ask why a `while` inside a `for` is still O(n). The answer is that the inner loop only runs from run starts, and the runs don't overlap, so the total inner steps are at most n. Union-Find is another way to solve it, but it's overkill here.
