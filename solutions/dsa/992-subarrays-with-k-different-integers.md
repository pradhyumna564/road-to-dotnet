# 992. Subarrays with K Different Integers
note: exactly(k) = atMost(k) − atMost(k − 1); atMost is a longest-window sweep that adds (r − l + 1) at each r.
tags: Array, Hash Table, Sliding Window, Counting

## Problem
Given an integer array `nums` and an integer `k`, count the contiguous subarrays that contain **exactly `k` distinct** values.

## Examples
**Example 1**
```text
Input:  nums = [1, 2, 1, 3], k = 2
Output: 4
```
[1,2], [2,1], [1,3] and [1,2,1]. [2,1,3] has three distinct values, so it doesn't count.

**Example 2**
```text
Input:  nums = [3, 3, 3], k = 1
Output: 6
```
Every subarray has exactly one distinct value, and an array of length 3 has 6 subarrays.

**Example 3**
```text
Input:  nums = [1, 2, 3], k = 3
Output: 1
```

## Constraints
- 1 ≤ nums.length ≤ 2 × 10^4
- 1 ≤ nums[i] ≤ nums.length
- 1 ≤ k ≤ nums.length

## Hint 1
Try a normal sliding window for "exactly k". When the window has exactly k distinct values, should `l` move or not? Neither choice works for every case.

## Hint 2
"At most k distinct" **is** monotonic, so a sliding window can count it: at each `r`, every subarray ending at `r` and starting in `[l, r]` qualifies, and there are `r − l + 1` of them.

## Hint 3
Subarrays with exactly k distinct = (at most k) − (at most k − 1).

## Starter
```csharp
public class Solution {
    public int SubarraysWithKDistinct(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def subarraysWithKDistinct(self, nums: List[int], k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int subarraysWithKDistinct(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().subarraysWithKDistinct([1, 2, 1, 3], 2)` => `4`
- `Solution().subarraysWithKDistinct([3, 3, 3], 1)` => `6`
- `Solution().subarraysWithKDistinct([1, 2, 3], 3)` => `1`
- `Solution().subarraysWithKDistinct([1, 2, 1, 2, 3], 2)` => `7`
- `Solution().subarraysWithKDistinct([1, 2, 1, 3, 4], 3)` => `3`
- `Solution().subarraysWithKDistinct([1, 2], 3)` => `0`

## Understanding
"Exactly k" breaks the sliding window. With exactly k distinct values in the window, a shorter window ending at the same `r` might still have k distinct values, or might have fewer, so there is no single right `l`. "At most k" fixes that: shrinking never adds distinct values, so for each `r` there is one smallest valid `l`, and **every** start in `[l, r]` works. That's the counting trick from *Binary Subarrays with Sum* in the Prefix Sum lesson.

## Approach 1: Every start, extend
### Intuition
From each start `i`, extend `j` while tracking the distinct count. Count each `j` where it's exactly `k`, and stop once it goes above `k` (it can never come back down).

```csharp
public class Solution {
    public int SubarraysWithKDistinct(int[] nums, int k) {
        int total = 0;
        for (int i = 0; i < nums.Length; i++) {
            var seen = new HashSet<int>();
            for (int j = i; j < nums.Length; j++) {
                seen.Add(nums[j]);
                if (seen.Count > k) break;
                if (seen.Count == k) total++;
            }
        }
        return total;
    }
}
```

```java
class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        int total = 0;
        for (int i = 0; i < nums.length; i++) {
            Set<Integer> seen = new HashSet<>();
            for (int j = i; j < nums.length; j++) {
                seen.add(nums[j]);
                if (seen.size() > k) break;
                if (seen.size() == k) total++;
            }
        }
        return total;
    }
}
```

```python
class Solution:
    def subarraysWithKDistinct(self, nums: List[int], k: int) -> int:
        total = 0
        for i in range(len(nums)):
            seen = set()
            for j in range(i, len(nums)):
                seen.add(nums[j])
                if len(seen) > k:
                    break
                if len(seen) == k:
                    total += 1
        return total
```

```cpp
class Solution {
public:
    int subarraysWithKDistinct(vector<int>& nums, int k) {
        int total = 0, n = nums.size();
        for (int i = 0; i < n; i++) {
            unordered_set<int> seen;
            for (int j = i; j < n; j++) {
                seen.insert(nums[j]);
                if ((int)seen.size() > k) break;
                if ((int)seen.size() == k) total++;
            }
        }
        return total;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(n)

## Approach 2: atMost(k) − atMost(k − 1)
### Algorithm
1. `atMost(k)`: a window with a count per value and `distinct`. For each `r`: add `nums[r]` (if its count goes 0 → 1, `distinct++`). While `distinct > k`: remove `nums[l]` (if its count goes 1 → 0, `distinct--`), `l++`. Add `r − l + 1` to the total.
2. Return `atMost(k) − atMost(k − 1)`.

```csharp
public class Solution {
    public int SubarraysWithKDistinct(int[] nums, int k) => AtMost(nums, k) - AtMost(nums, k - 1);

    private int AtMost(int[] nums, int k) {
        var count = new int[nums.Length + 1];            // values are 1..n
        int l = 0, distinct = 0, total = 0;
        for (int r = 0; r < nums.Length; r++) {
            if (count[nums[r]]++ == 0) distinct++;
            while (distinct > k) {
                if (--count[nums[l]] == 0) distinct--;
                l++;
            }
            total += r - l + 1;
        }
        return total;
    }
}
```

```java
class Solution {
    public int subarraysWithKDistinct(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }

    private int atMost(int[] nums, int k) {
        int[] count = new int[nums.length + 1];          // values are 1..n
        int l = 0, distinct = 0, total = 0;
        for (int r = 0; r < nums.length; r++) {
            if (count[nums[r]]++ == 0) distinct++;
            while (distinct > k) {
                if (--count[nums[l]] == 0) distinct--;
                l++;
            }
            total += r - l + 1;
        }
        return total;
    }
}
```

```python
class Solution:
    def subarraysWithKDistinct(self, nums: List[int], k: int) -> int:
        def at_most(k: int) -> int:
            count = defaultdict(int)
            l = distinct = total = 0
            for r, x in enumerate(nums):
                if count[x] == 0:
                    distinct += 1
                count[x] += 1
                while distinct > k:
                    count[nums[l]] -= 1
                    if count[nums[l]] == 0:
                        distinct -= 1
                    l += 1
                total += r - l + 1
            return total

        return at_most(k) - at_most(k - 1)
```

```cpp
class Solution {
public:
    int subarraysWithKDistinct(vector<int>& nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
private:
    int atMost(const vector<int>& nums, int k) {
        vector<int> count(nums.size() + 1, 0);     // values are 1..n
        int l = 0, distinct = 0, total = 0;
        for (int r = 0; r < (int)nums.size(); r++) {
            if (count[nums[r]]++ == 0) distinct++;
            while (distinct > k) {
                if (--count[nums[l]] == 0) distinct--;
                l++;
            }
            total += r - l + 1;
        }
        return total;
    }
};
```

### Dry run — `nums = [1, 2, 1, 3]`, `k = 2`
| r | x | atMost(2): window, adds | atMost(1): window, adds |
|---|---|-------------------------|-------------------------|
| 0 | 1 | [1] → +1 | [1] → +1 |
| 1 | 2 | [1,2] → +2 | [2] → +1 |
| 2 | 1 | [1,2,1] → +3 | [1] → +1 |
| 3 | 3 | shrink to [1,3] → +2 | [3] → +1 |
| total | | 8 | 4 |

The answer is 8 − 4 = **4**.

### Complexity
- **Time:** O(n) — two linear sweeps.
- **Space:** O(n) for the counts.

## Explain
Give Approach 2 and say the identity out loud: "exactly k = at most k − at most k−1". It's the standard way to count "exactly" windows, and it also solves *Count Number of Nice Subarrays* (1248) and *Binary Subarrays with Sum* (930). A one-pass alternative keeps two left pointers (one for "at most k", one for "at most k − 1") and adds their difference at each `r`. It's the same idea, fused into one loop.
