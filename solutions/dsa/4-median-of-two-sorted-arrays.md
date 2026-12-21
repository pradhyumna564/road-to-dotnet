# 4. Median of Two Sorted Arrays
note: Binary search a cut in the shorter array so the left halves of both arrays together hold half the elements and every left value ≤ every right value.
tags: Array, Binary Search, Divide and Conquer

## Problem
Given two sorted arrays `nums1` (length m) and `nums2` (length n), return the **median** of all their elements combined. For an odd total it's the middle value; for an even total it's the average of the two middle values. The required time is O(log(m + n)).

## Examples
**Example 1**
```text
Input:  nums1 = [1, 4], nums2 = [2, 7, 9]
Output: 4.0
```
Combined: [1, 2, 4, 7, 9]; the middle is 4.

**Example 2**
```text
Input:  nums1 = [1, 2], nums2 = [3, 4]
Output: 2.5
```
Combined: [1, 2, 3, 4]; (2 + 3) / 2 = 2.5.

**Example 3**
```text
Input:  nums1 = [], nums2 = [5]
Output: 5.0
```

## Constraints
- 0 ≤ m, n ≤ 1000, and 1 ≤ m + n ≤ 2000
- −10^6 ≤ values ≤ 10^6
- Both arrays are sorted ascending.

## Hint 1
The median splits the combined elements into a left half and a right half, with everything on the left ≤ everything on the right. If you take `i` elements from `nums1` for the left half, how many must come from `nums2`?

## Hint 2
`j = half − i`, where `half = (m + n + 1) / 2`. A cut `i` is correct exactly when `nums1[i−1] ≤ nums2[j]` and `nums2[j−1] ≤ nums1[i]` (use ±∞ past the ends).

## Hint 3
Binary-search `i` over `[0, m]` in the **shorter** array. If `nums1[i−1] > nums2[j]`, you took too many from `nums1` (`hi = i − 1`); otherwise too few (`lo = i + 1`). At the right cut, the median comes from the four border values.

## Starter
```csharp
public class Solution {
    public double FindMedianSortedArrays(int[] nums1, int[] nums2) {
        
    }
}
```

```java
class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        
    }
}
```

```python
class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        pass
```

```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {

    }
};
```

## Tests
- `Solution().findMedianSortedArrays([1, 4], [2, 7, 9])` => `4.0`
- `Solution().findMedianSortedArrays([1, 2], [3, 4])` => `2.5`
- `Solution().findMedianSortedArrays([], [5])` => `5.0`
- `Solution().findMedianSortedArrays([1, 3], [2])` => `2.0`
- `Solution().findMedianSortedArrays([0, 0], [0, 0])` => `0.0`
- `Solution().findMedianSortedArrays([2], [])` => `2.0`
- `Solution().findMedianSortedArrays([1, 2, 3, 4, 5], [6, 7, 8])` => `4.5`

## Understanding
Merging is O(m + n), which is easy but too slow for the stated bound. The log-time idea doesn't look for the median **value**; it searches for the **partition**: how many of the left-half elements come from `nums1`. Once that number `i` is fixed, `j` follows. The condition on the four border elements is monotonic in `i`, so binary search applies. Searching the shorter array keeps `j` within bounds and gives O(log(min(m, n))).

## Approach 1: Merge and pick the middle
```csharp
public class Solution {
    public double FindMedianSortedArrays(int[] nums1, int[] nums2) {
        int m = nums1.Length, n = nums2.Length, i = 0, j = 0, k = 0;
        var all = new int[m + n];
        while (i < m && j < n) all[k++] = nums1[i] <= nums2[j] ? nums1[i++] : nums2[j++];
        while (i < m) all[k++] = nums1[i++];
        while (j < n) all[k++] = nums2[j++];
        int t = m + n;
        return t % 2 == 1 ? all[t / 2] : (all[t / 2 - 1] + all[t / 2]) / 2.0;
    }
}
```

```java
class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        int m = nums1.length, n = nums2.length, i = 0, j = 0, k = 0;
        int[] all = new int[m + n];
        while (i < m && j < n) all[k++] = nums1[i] <= nums2[j] ? nums1[i++] : nums2[j++];
        while (i < m) all[k++] = nums1[i++];
        while (j < n) all[k++] = nums2[j++];
        int t = m + n;
        return t % 2 == 1 ? all[t / 2] : (all[t / 2 - 1] + all[t / 2]) / 2.0;
    }
}
```

```python
class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        all_ = list(heapq.merge(nums1, nums2))
        t = len(all_)
        return float(all_[t // 2]) if t % 2 else (all_[t // 2 - 1] + all_[t // 2]) / 2
```

```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        vector<int> all(nums1.size() + nums2.size());
        merge(nums1.begin(), nums1.end(), nums2.begin(), nums2.end(), all.begin());   // std::merge
        int t = all.size();
        return t % 2 == 1 ? all[t / 2] : (all[t / 2 - 1] + all[t / 2]) / 2.0;
    }
};
```

### Complexity
- **Time:** O(m + n)
- **Space:** O(m + n)

## Approach 2: Binary search on the partition
### Algorithm
1. Make `A` the shorter array and `B` the longer one; `half = (m + n + 1) / 2`.
2. `lo = 0`, `hi = m`. While `lo ≤ hi`: `i = (lo + hi) / 2`, `j = half − i`.
3. Border values: `aL = A[i−1]` (−∞ if `i = 0`), `aR = A[i]` (+∞ if `i = m`), and `bL`, `bR` likewise for `B` at `j`.
4. If `aL ≤ bR` and `bL ≤ aR`: odd total → `max(aL, bL)`; even total → `(max(aL, bL) + min(aR, bR)) / 2`.
5. Else if `aL > bR`: `hi = i − 1`; else `lo = i + 1`.

```csharp
public class Solution {
    public double FindMedianSortedArrays(int[] nums1, int[] nums2) {
        if (nums1.Length > nums2.Length) return FindMedianSortedArrays(nums2, nums1);
        int[] a = nums1, b = nums2;
        int m = a.Length, n = b.Length, half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (lo <= hi) {
            int i = (lo + hi) / 2, j = half - i;
            int aL = i == 0 ? int.MinValue : a[i - 1], aR = i == m ? int.MaxValue : a[i];
            int bL = j == 0 ? int.MinValue : b[j - 1], bR = j == n ? int.MaxValue : b[j];
            if (aL <= bR && bL <= aR) {
                if ((m + n) % 2 == 1) return Math.Max(aL, bL);
                return ((double)Math.Max(aL, bL) + Math.Min(aR, bR)) / 2.0;
            }
            if (aL > bR) hi = i - 1;
            else lo = i + 1;
        }
        throw new ArgumentException("inputs are not sorted");
    }
}
```

```java
class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
        int[] a = nums1, b = nums2;
        int m = a.length, n = b.length, half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (lo <= hi) {
            int i = (lo + hi) / 2, j = half - i;
            int aL = i == 0 ? Integer.MIN_VALUE : a[i - 1], aR = i == m ? Integer.MAX_VALUE : a[i];
            int bL = j == 0 ? Integer.MIN_VALUE : b[j - 1], bR = j == n ? Integer.MAX_VALUE : b[j];
            if (aL <= bR && bL <= aR) {
                if ((m + n) % 2 == 1) return Math.max(aL, bL);
                return ((double) Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
            }
            if (aL > bR) hi = i - 1;
            else lo = i + 1;
        }
        throw new IllegalArgumentException("inputs are not sorted");
    }
}
```

```python
class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        a, b = (nums1, nums2) if len(nums1) <= len(nums2) else (nums2, nums1)
        m, n = len(a), len(b)
        half = (m + n + 1) // 2
        lo, hi = 0, m
        INF = float("inf")
        while lo <= hi:
            i = (lo + hi) // 2
            j = half - i
            a_l = a[i - 1] if i > 0 else -INF
            a_r = a[i] if i < m else INF
            b_l = b[j - 1] if j > 0 else -INF
            b_r = b[j] if j < n else INF
            if a_l <= b_r and b_l <= a_r:
                if (m + n) % 2:
                    return float(max(a_l, b_l))
                return (max(a_l, b_l) + min(a_r, b_r)) / 2
            if a_l > b_r:
                hi = i - 1
            else:
                lo = i + 1
        raise ValueError("inputs are not sorted")
```

```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);
        vector<int>& a = nums1;
        vector<int>& b = nums2;
        int m = a.size(), n = b.size(), half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (lo <= hi) {
            int i = (lo + hi) / 2, j = half - i;  // i from a, j from b on the left side
            int aL = i == 0 ? INT_MIN : a[i - 1], aR = i == m ? INT_MAX : a[i];
            int bL = j == 0 ? INT_MIN : b[j - 1], bR = j == n ? INT_MAX : b[j];
            if (aL <= bR && bL <= aR) {
                if ((m + n) % 2 == 1) return max(aL, bL);
                return ((double)max(aL, bL) + min(aR, bR)) / 2.0;
            }
            if (aL > bR) hi = i - 1;
            else lo = i + 1;
        }
        throw invalid_argument("inputs are not sorted");
    }
};
```

### Dry run — `A = [1, 4]`, `B = [2, 7, 9]` (m = 2, n = 3, half = 3)
| lo | hi | i | j | aL, aR | bL, bR | check | action |
|----|----|---|---|--------|--------|-------|--------|
| 0 | 2 | 1 | 2 | 1, 4 | 7, 9 | bL 7 > aR 4 | too few from A → lo = 2 |
| 2 | 2 | 2 | 1 | 4, +∞ | 2, 7 | 4 ≤ 7 and 2 ≤ +∞ ✓ | odd → max(4, 2) = **4** |

### Complexity
- **Time:** O(log(min(m, n)))
- **Space:** O(1)

## Explain
Give Approach 2, but explain it in this order: (1) the median is about splitting into halves; (2) choosing `i` fixes `j`; (3) the cross-condition `aL ≤ bR` and `bL ≤ aR`; (4) which way to move. The ±∞ sentinels remove all the edge cases. Approach 1 is the honest first answer to give before optimising. A related O(log(m + n)) alternative finds the k-th smallest element by discarding k/2 elements per step.
