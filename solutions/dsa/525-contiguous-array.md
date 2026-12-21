# 525. Contiguous Array
note: Treat 0 as −1; "equal 0s and 1s" becomes "sum 0" — store the first index of each running sum (seeded {0: −1}) and maximise i − first[sum].
tags: Array, Hash Table, Prefix Sum

## Problem
Given a binary array `nums` (only 0s and 1s), return the length of the **longest contiguous subarray** that contains an equal number of 0s and 1s. Return 0 if there is none.

## Examples
**Example 1**
```text
Input:  nums = [0, 1, 1, 0, 1]
Output: 4
```
[0, 1, 1, 0] has two of each.

**Example 2**
```text
Input:  nums = [1, 1, 1]
Output: 0
```

**Example 3**
```text
Input:  nums = [1, 0]
Output: 2
```

## Constraints
- 1 ≤ nums.length ≤ 10^5
- nums[i] is 0 or 1.

## Hint 1
"Equal number of 0s and 1s" is awkward to track directly. Can you change the values so that "balanced" becomes a sum you already know how to find?

## Hint 2
Count each 1 as +1 and each 0 as −1. A balanced subarray then has sum **0**.

## Hint 3
Sum 0 means two equal prefix sums. Remember the **first** index of each running sum (seeded `{0: −1}`); when it shows up again at `i`, the subarray has length `i − first`.

## Starter
```csharp
public class Solution {
    public int FindMaxLength(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int findMaxLength(int[] nums) {
        
    }
}
```

```python
class Solution:
    def findMaxLength(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int findMaxLength(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().findMaxLength([0, 1, 1, 0, 1])` => `4`
- `Solution().findMaxLength([1, 1, 1])` => `0`
- `Solution().findMaxLength([1, 0])` => `2`
- `Solution().findMaxLength([0, 0, 1, 0, 0, 0, 1, 1])` => `6`
- `Solution().findMaxLength([0, 1, 0, 1, 0, 1])` => `6`

## Understanding
The ±1 **transformation** is the whole idea. Once 0 becomes −1, the running sum measures "ones minus zeros so far". A balanced stretch leaves the running sum unchanged, so you're looking for the farthest-apart pair of equal running sums.

## Approach 1: Every subarray
```csharp
public class Solution {
    public int FindMaxLength(int[] nums) {
        int best = 0;
        for (int i = 0; i < nums.Length; i++) {
            int bal = 0;
            for (int j = i; j < nums.Length; j++) {
                bal += nums[j] == 1 ? 1 : -1;
                if (bal == 0) best = Math.Max(best, j - i + 1);
            }
        }
        return best;
    }
}
```

```java
class Solution {
    public int findMaxLength(int[] nums) {
        int best = 0;
        for (int i = 0; i < nums.length; i++) {
            int bal = 0;
            for (int j = i; j < nums.length; j++) {
                bal += nums[j] == 1 ? 1 : -1;
                if (bal == 0) best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }
}
```

```python
class Solution:
    def findMaxLength(self, nums: List[int]) -> int:
        best = 0
        for i in range(len(nums)):
            bal = 0
            for j in range(i, len(nums)):
                bal += 1 if nums[j] else -1
                if bal == 0:
                    best = max(best, j - i + 1)
        return best
```

```cpp
class Solution {
public:
    int findMaxLength(vector<int>& nums) {
        int best = 0, n = nums.size();
        for (int i = 0; i < n; i++) {
            int bal = 0;
            for (int j = i; j < n; j++) {
                bal += nums[j] == 1 ? 1 : -1;
                if (bal == 0) best = max(best, j - i + 1);
            }
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: ±1 prefix sum + first-index map
### Intuition
Walk with `bal` (ones minus zeros so far). If `bal` had the same value at an earlier index `j`, then `nums[j+1..i]` is balanced. To get the **longest** such subarray, keep only the first index of each balance. The balance always lies between −n and n, so an array of size 2n + 1 can replace the map.

### Algorithm
1. `first = {0: −1}`, `bal = 0`, `best = 0`.
2. For `i`, `x`: `bal += x == 1 ? 1 : −1`. If `bal` is in `first`, set `best = max(best, i − first[bal])`; otherwise `first[bal] = i`.
3. Return `best`.

```csharp
public class Solution {
    public int FindMaxLength(int[] nums) {
        int n = nums.Length, bal = 0, best = 0;
        var first = new int[2 * n + 1];
        Array.Fill(first, -2);                 // -2 = not seen yet
        first[n] = -1;                         // balance 0 at "index −1"
        for (int i = 0; i < n; i++) {
            bal += nums[i] == 1 ? 1 : -1;
            if (first[bal + n] != -2) best = Math.Max(best, i - first[bal + n]);
            else first[bal + n] = i;
        }
        return best;
    }
}
```

```java
class Solution {
    public int findMaxLength(int[] nums) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);
        int bal = 0, best = 0;
        for (int i = 0; i < nums.length; i++) {
            bal += nums[i] == 1 ? 1 : -1;
            Integer j = first.get(bal);
            if (j != null) best = Math.max(best, i - j);
            else first.put(bal, i);
        }
        return best;
    }
}
```

```python
class Solution:
    def findMaxLength(self, nums: List[int]) -> int:
        first = {0: -1}
        bal = best = 0
        for i, x in enumerate(nums):
            bal += 1 if x else -1
            if bal in first:
                best = max(best, i - first[bal])
            else:
                first[bal] = i
        return best
```

```cpp
class Solution {
public:
    int findMaxLength(vector<int>& nums) {
        unordered_map<int, int> first{{0, -1}};    // balance -> first index it appeared
        int bal = 0, best = 0;
        for (int i = 0; i < (int)nums.size(); i++) {
            bal += nums[i] == 1 ? 1 : -1;
            auto it = first.find(bal);
            if (it != first.end()) best = max(best, i - it->second);
            else first[bal] = i;
        }
        return best;
    }
};
```

### Dry run — `nums = [0, 1, 1, 0, 1]`
| i | x | bal | first before | best |
|---|---|-----|--------------|------|
| 0 | 0 | −1 | {0:−1} | store −1→0 |
| 1 | 1 | 0 | 0 → −1 | 1 − (−1) = 2 |
| 2 | 1 | 1 | — | store 1→2 |
| 3 | 0 | 0 | 0 → −1 | 3 − (−1) = **4** |
| 4 | 1 | 1 | 1 → 2 | 4 − 2 = 2 |

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Explain
Approach 2 is optimal. The ±1 trick generalises: "equal numbers of two kinds of thing" can always become "sum zero". The C# version uses an offset array instead of a dictionary, which is faster and a nice detail to mention.
