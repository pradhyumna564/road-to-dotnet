# 540. Single Element in a Sorted Array
note: Before the single element, pairs start at even indexes; after it, at odd ones. Check the pair at an even mid and move past it or stop.
tags: Array, Binary Search

## Problem
A sorted array contains every value exactly **twice**, except one value that appears **once**. Find that value in O(log n) time and O(1) space.

## Examples
**Example 1**
```text
Input:  nums = [1, 1, 2, 3, 3, 4, 4]
Output: 2
```

**Example 2**
```text
Input:  nums = [5, 5, 6, 6, 8]
Output: 8
```

**Example 3**
```text
Input:  nums = [9]
Output: 9
```

## Constraints
- 1 ≤ nums.length ≤ 10^5 (always odd)
- 0 ≤ nums[i] ≤ 10^5

## Hint 1
XOR of everything finds it in O(n), but you need O(log n). Look at the **indexes** where each pair starts, before and after the single element.

## Hint 2
Left of the single element, pairs sit at (0,1), (2,3), …, starting at even indexes. The single element shifts everything after it by one, so pairs there start at odd indexes.

## Hint 3
Search over even indexes only. At an even `mid`: if `nums[mid] == nums[mid + 1]`, the pair is intact and the single element is further right (`lo = mid + 2`); otherwise it's at `mid` or to its left (`hi = mid`).

## Starter
```csharp
public class Solution {
    public int SingleNonDuplicate(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int singleNonDuplicate(int[] nums) {
        
    }
}
```

```python
class Solution:
    def singleNonDuplicate(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int singleNonDuplicate(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().singleNonDuplicate([1, 1, 2, 3, 3, 4, 4])` => `2`
- `Solution().singleNonDuplicate([5, 5, 6, 6, 8])` => `8`
- `Solution().singleNonDuplicate([9])` => `9`
- `Solution().singleNonDuplicate([2, 3, 3])` => `2`
- `Solution().singleNonDuplicate([3, 3, 7, 7, 10, 11, 11])` => `10`

## Understanding
Values are sorted, but searching by value doesn't help here. The useful order is in the **index parity** of pairs, which flips at the single element. That gives a monotonic predicate over even indexes: "`nums[i] == nums[i + 1]`" is true, true, …, then false. The first even index where it's false is the answer.

## Approach 1: XOR everything
### Intuition
`x ^ x = 0` and `0 ^ y = y`, so XOR-ing all values cancels the pairs and leaves the single value. It's elegant, but O(n), and it ignores the sorting.

```csharp
public class Solution {
    public int SingleNonDuplicate(int[] nums) {
        int x = 0;
        foreach (int v in nums) x ^= v;
        return x;
    }
}
```

```java
class Solution {
    public int singleNonDuplicate(int[] nums) {
        int x = 0;
        for (int v : nums) x ^= v;
        return x;
    }
}
```

```python
class Solution:
    def singleNonDuplicate(self, nums: List[int]) -> int:
        return functools.reduce(lambda a, b: a ^ b, nums)
```

```cpp
class Solution {
public:
    int singleNonDuplicate(vector<int>& nums) {
        int x = 0;
        for (int v : nums) x ^= v;                 // pairs cancel out
        return x;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Approach 2: Binary search on even indexes
### Algorithm
1. `lo = 0`, `hi = n − 1` (the last index is even, since n is odd).
2. While `lo < hi`: `mid = lo + (hi − lo) / 2`; if `mid` is odd, `mid--` (so it's even and `mid + 1 ≤ hi`).
3. If `nums[mid] == nums[mid + 1]`, `lo = mid + 2`; else `hi = mid`.
4. Return `nums[lo]`.

```csharp
public class Solution {
    public int SingleNonDuplicate(int[] nums) {
        int lo = 0, hi = nums.Length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (mid % 2 == 1) mid--;                       // look at the start of a pair
            if (nums[mid] == nums[mid + 1]) lo = mid + 2;  // pair intact → single is right
            else hi = mid;                                 // pair broken → single at mid or left
        }
        return nums[lo];
    }
}
```

```java
class Solution {
    public int singleNonDuplicate(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (mid % 2 == 1) mid--;                       // look at the start of a pair
            if (nums[mid] == nums[mid + 1]) lo = mid + 2;  // pair intact → single is right
            else hi = mid;                                 // pair broken → single at mid or left
        }
        return nums[lo];
    }
}
```

```python
class Solution:
    def singleNonDuplicate(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if mid % 2 == 1:
                mid -= 1                                   # look at the start of a pair
            if nums[mid] == nums[mid + 1]:
                lo = mid + 2                               # pair intact → single is right
            else:
                hi = mid                                   # pair broken → single at mid or left
        return nums[lo]
```

```cpp
class Solution {
public:
    int singleNonDuplicate(vector<int>& nums) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (mid % 2 == 1) mid--;                       // look at the start of a pair
            if (nums[mid] == nums[mid + 1]) lo = mid + 2;  // pair intact → single is right
            else hi = mid;                                 // pair broken → single at mid or left
        }
        return nums[lo];
    }
};
```

### Dry run — `nums = [1, 1, 2, 3, 3, 4, 4]`
| lo | hi | mid (even) | pair | action |
|----|----|------------|------|--------|
| 0 | 6 | 2 | 2, 3 — broken | hi = 2 |
| 0 | 2 | 0 | 1, 1 — intact | lo = 2 |
| 2 | 2 | | | return nums[2] = **2** |

### Complexity
- **Time:** O(log n)
- **Space:** O(1)

## Explain
Give Approach 2 and explain the parity shift: that's the "local property" binary search works on. A compact alternative compares `nums[mid]` with `nums[mid ^ 1]` (the partner index: `mid + 1` if `mid` is even, `mid − 1` if odd) and moves `lo = mid + 1` when they're equal.
