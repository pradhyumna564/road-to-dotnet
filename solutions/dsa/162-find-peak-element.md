# 162. Find Peak Element
note: If nums[mid] < nums[mid + 1] you're climbing, so a peak exists to the right; otherwise one exists at mid or to its left.
tags: Array, Binary Search

## Problem
A **peak** is an element strictly greater than its neighbours. Treat positions outside the array as −∞, so the first and last elements only need to beat their one real neighbour. Given `nums`, where adjacent elements are never equal, return the index of **any** peak, in O(log n) time.

## Examples
**Example 1**
```text
Input:  nums = [1, 4, 2, 6, 5]
Output: 1   (or 3)
```
4 (index 1) beats 1 and 2; 6 (index 3) beats 2 and 5. Either index is accepted.

**Example 2**
```text
Input:  nums = [3, 2, 1]
Output: 0
```
3 only has one neighbour, 2, and beats it.

**Example 3**
```text
Input:  nums = [7]
Output: 0
```

## Constraints
- 1 ≤ nums.length ≤ 1000
- −2^31 ≤ nums[i] ≤ 2^31 − 1
- nums[i] ≠ nums[i + 1]

## Hint 1
The array isn't sorted, but stand at `mid` and look at `mid + 1`. If the next value is bigger, can you prove a peak exists somewhere to the right?

## Hint 2
Keep walking uphill to the right: either you find a drop (a peak) or you reach the end, which is a peak because the outside is −∞.

## Hint 3
`lo = 0`, `hi = n − 1`. While `lo < hi`: if `nums[mid] < nums[mid + 1]`, `lo = mid + 1`; else `hi = mid`. Return `lo`.

## Starter
```csharp
public class Solution {
    public int FindPeakElement(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int findPeakElement(int[] nums) {
        
    }
}
```

```python
class Solution:
    def findPeakElement(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int findPeakElement(vector<int>& nums) {

    }
};
```

## Tests
- `(lambda a: (lambda i: (i == 0 or a[i - 1] < a[i]) and (i == len(a) - 1 or a[i] > a[i + 1]))(Solution().findPeakElement(a)))([1, 4, 2, 6, 5])` => `True`
- `Solution().findPeakElement([3, 2, 1])` => `0`
- `Solution().findPeakElement([7])` => `0`
- `Solution().findPeakElement([1, 2, 3])` => `2`
- `(lambda a: (lambda i: (i == 0 or a[i - 1] < a[i]) and (i == len(a) - 1 or a[i] > a[i + 1]))(Solution().findPeakElement(a)))([5, 1, 4, 3, 8, 2, 9])` => `True`

## Understanding
This is the clearest example that binary search needs a **decision rule**, not sorted data. The rule "if the slope at `mid` goes up, a peak is on the right" is always true, so discarding the left half never discards the only peak. Because there may be several peaks, the tests check the peak property rather than one fixed index.

## Approach 1: Linear scan for the first drop
### Intuition
Walk from the left. The first `i` with `nums[i] > nums[i + 1]` is a peak: everything before it was rising, so `nums[i] > nums[i − 1]`. If there's no drop, the last element is a peak.

```csharp
public class Solution {
    public int FindPeakElement(int[] nums) {
        for (int i = 0; i + 1 < nums.Length; i++)
            if (nums[i] > nums[i + 1]) return i;
        return nums.Length - 1;
    }
}
```

```java
class Solution {
    public int findPeakElement(int[] nums) {
        for (int i = 0; i + 1 < nums.length; i++)
            if (nums[i] > nums[i + 1]) return i;
        return nums.length - 1;
    }
}
```

```python
class Solution:
    def findPeakElement(self, nums: List[int]) -> int:
        for i in range(len(nums) - 1):
            if nums[i] > nums[i + 1]:
                return i
        return len(nums) - 1
```

```cpp
class Solution {
public:
    int findPeakElement(vector<int>& nums) {
        for (size_t i = 0; i + 1 < nums.size(); i++)
            if (nums[i] > nums[i + 1]) return i;
        return nums.size() - 1;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Approach 2: Binary search on the slope
### Algorithm
1. `lo = 0`, `hi = n − 1`.
2. While `lo < hi`: `mid = lo + (hi − lo) / 2` (so `mid + 1 ≤ hi` exists). If `nums[mid] < nums[mid + 1]`, `lo = mid + 1`; else `hi = mid`.
3. Return `lo`.

```csharp
public class Solution {
    public int FindPeakElement(int[] nums) {
        int lo = 0, hi = nums.Length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < nums[mid + 1]) lo = mid + 1;   // uphill → peak on the right
            else hi = mid;                                 // downhill → peak at mid or left
        }
        return lo;
    }
}
```

```java
class Solution {
    public int findPeakElement(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < nums[mid + 1]) lo = mid + 1;   // uphill → peak on the right
            else hi = mid;                                 // downhill → peak at mid or left
        }
        return lo;
    }
}
```

```python
class Solution:
    def findPeakElement(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < nums[mid + 1]:
                lo = mid + 1                               # uphill → peak on the right
            else:
                hi = mid                                   # downhill → peak at mid or left
        return lo
```

```cpp
class Solution {
public:
    int findPeakElement(vector<int>& nums) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < nums[mid + 1]) lo = mid + 1;   // uphill → peak on the right
            else hi = mid;                                 // downhill → peak at mid or left
        }
        return lo;
    }
};
```

### Dry run — `nums = [1, 4, 2, 6, 5]`
| lo | hi | mid | nums[mid] vs nums[mid+1] | action |
|----|----|-----|--------------------------|--------|
| 0 | 4 | 2 | 2 < 6 (uphill) | lo = 3 |
| 3 | 4 | 3 | 6 > 5 (downhill) | hi = 3 |
| 3 | 3 | | | return **3** (6 is a peak) |

### Complexity
- **Time:** O(log n)
- **Space:** O(1)

## Explain
Give Approach 2 and state the invariant: "the range `[lo, hi]` always contains a peak". It holds at the start (the edges are −∞) and every step keeps it. Since `mid` rounds down, `mid + 1` never goes past `hi`, so there's no bounds check. The 2D version (*Find a Peak Element II*, 1901) binary-searches columns using the column maximum.
