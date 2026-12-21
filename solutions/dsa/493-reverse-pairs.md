# 493. Reverse Pairs
note: Merge sort; before merging two sorted halves, for each left element advance a pointer over right elements with nums[i] > 2·nums[j] (using long) and add how many it passed.
tags: Array, Binary Search, Divide and Conquer, Binary Indexed Tree, Segment Tree, Merge Sort

## Problem
Given an integer array `nums`, count the **reverse pairs**: index pairs `(i, j)` with `i < j` and `nums[i] > 2 · nums[j]`.

## Examples
**Example 1**
```text
Input:  nums = [1,3,2,3,1]
Output: 2
```
(3 at index 1, 1 at index 4) and (3 at index 3, 1 at index 4).

**Example 2**
```text
Input:  nums = [2,4,3,5,1]
Output: 3
```
The pairs are (4, 1), (3, 1) and (5, 1).

**Example 3**
```text
Input:  nums = [-5,-5]
Output: 1
```
−5 > 2 · (−5) = −10.

## Constraints
- 1 ≤ nums.length ≤ 5 × 10^4
- −2^31 ≤ nums[i] ≤ 2^31 − 1

## Hint 1
O(n²) pair checking is too slow. This looks like counting inversions, but with a different condition.

## Hint 2
In merge sort, once the left half and right half are each sorted, you can count the cross pairs with two pointers before merging. For larger left elements, the matching prefix of the right half only grows.

## Hint 3
For each `i` in the left half, move `j` forward while `nums[i] > 2 · nums[j]` (computed as `long`). Add `j − (mid + 1)`. Then merge the halves normally.

## Starter
```csharp
public class Solution {
    public int ReversePairs(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int reversePairs(int[] nums) {
        
    }
}
```

```python
class Solution:
    def reversePairs(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int reversePairs(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().reversePairs([1, 3, 2, 3, 1])` => `2`
- `Solution().reversePairs([2, 4, 3, 5, 1])` => `3`
- `Solution().reversePairs([-5, -5])` => `1`
- `Solution().reversePairs([5, 4, 3, 2, 1])` => `4`
- `Solution().reversePairs([2147483647, 2147483647, 2147483647, 2147483647, 2147483647, 2147483647])` => `0`

## Understanding
Unlike plain inversions, the counting condition (`a > 2b`) differs from the sorting condition (`a > b`), so you **count first, then merge**, as two separate passes over the halves. `2 · nums[j]` overflows a 32-bit int for large values, so compute it in 64 bits.

## Approach 1: Check every pair
```csharp
public class Solution {
    public int ReversePairs(int[] nums) {
        int count = 0;
        for (int i = 0; i < nums.Length; i++)
            for (int j = i + 1; j < nums.Length; j++)
                if (nums[i] > 2L * nums[j]) count++;
        return count;
    }
}
```

```java
class Solution {
    public int reversePairs(int[] nums) {
        int count = 0;
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                if (nums[i] > 2L * nums[j]) count++;
        return count;
    }
}
```

```python
class Solution:
    def reversePairs(self, nums: List[int]) -> int:
        n = len(nums)
        return sum(nums[i] > 2 * nums[j] for i in range(n) for j in range(i + 1, n))
```

```cpp
class Solution {
public:
    int reversePairs(vector<int>& nums) {
        int count = 0, n = nums.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (nums[i] > 2LL * nums[j]) count++;
        return count;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Merge sort with a counting pass
### Algorithm
1. `Sort(lo, hi)` returns the number of pairs inside `[lo, hi]` and sorts it.
2. `count = Sort(lo, mid) + Sort(mid + 1, hi)`.
3. `j = mid + 1`; for each `i` in `[lo, mid]`: while `j ≤ hi` and `nums[i] > 2·nums[j]`: `j++`; `count += j − (mid + 1)`.
4. Merge the two sorted halves; return `count`.

```csharp
public class Solution {
    private int[] tmp;
    public int ReversePairs(int[] nums) {
        tmp = new int[nums.Length];
        return Sort(nums, 0, nums.Length - 1);
    }
    private int Sort(int[] a, int lo, int hi) {
        if (lo >= hi) return 0;
        int mid = lo + (hi - lo) / 2;
        int count = Sort(a, lo, mid) + Sort(a, mid + 1, hi);
        for (int i = lo, j = mid + 1; i <= mid; i++) {
            while (j <= hi && a[i] > 2L * a[j]) j++;
            count += j - (mid + 1);
        }
        int p = lo, q = mid + 1, k = lo;
        while (p <= mid && q <= hi) tmp[k++] = a[p] <= a[q] ? a[p++] : a[q++];
        while (p <= mid) tmp[k++] = a[p++];
        while (q <= hi) tmp[k++] = a[q++];
        Array.Copy(tmp, lo, a, lo, hi - lo + 1);
        return count;
    }
}
```

```java
class Solution {
    private int[] tmp;
    public int reversePairs(int[] nums) {
        tmp = new int[nums.length];
        return sort(nums, 0, nums.length - 1);
    }
    private int sort(int[] a, int lo, int hi) {
        if (lo >= hi) return 0;
        int mid = lo + (hi - lo) / 2;
        int count = sort(a, lo, mid) + sort(a, mid + 1, hi);
        for (int i = lo, j = mid + 1; i <= mid; i++) {
            while (j <= hi && a[i] > 2L * a[j]) j++;
            count += j - (mid + 1);
        }
        int p = lo, q = mid + 1, k = lo;
        while (p <= mid && q <= hi) tmp[k++] = a[p] <= a[q] ? a[p++] : a[q++];
        while (p <= mid) tmp[k++] = a[p++];
        while (q <= hi) tmp[k++] = a[q++];
        System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
        return count;
    }
}
```

```python
class Solution:
    def reversePairs(self, nums: List[int]) -> int:
        def sort(lo, hi):
            if lo >= hi:
                return 0
            mid = (lo + hi) // 2
            count = sort(lo, mid) + sort(mid + 1, hi)
            j = mid + 1
            for i in range(lo, mid + 1):
                while j <= hi and nums[i] > 2 * nums[j]:
                    j += 1
                count += j - (mid + 1)
            nums[lo:hi + 1] = sorted(nums[lo:hi + 1])   # merge (Timsort merges two runs in O(n))
            return count
        return sort(0, len(nums) - 1)
```

```cpp
class Solution {
public:
    int reversePairs(vector<int>& nums) {
        tmp.assign(nums.size(), 0);
        return sort(nums, 0, (int)nums.size() - 1);
    }
private:
    vector<int> tmp;
    int sort(vector<int>& a, int lo, int hi) {
        if (lo >= hi) return 0;
        int mid = lo + (hi - lo) / 2;
        int count = sort(a, lo, mid) + sort(a, mid + 1, hi);
        for (int i = lo, j = mid + 1; i <= mid; i++) {      // both halves sorted: count with two pointers
            while (j <= hi && a[i] > 2LL * a[j]) j++;
            count += j - (mid + 1);
        }
        int p = lo, q = mid + 1, k = lo;
        while (p <= mid && q <= hi) tmp[k++] = a[p] <= a[q] ? a[p++] : a[q++];
        while (p <= mid) tmp[k++] = a[p++];
        while (q <= hi) tmp[k++] = a[q++];
        copy(tmp.begin() + lo, tmp.begin() + hi + 1, a.begin() + lo);
        return count;
    }
};
```

### Dry run — `[2, 4, 3, 5, 1]`
| merge | left (sorted) | right (sorted) | cross pairs |
|-------|---------------|----------------|-------------|
| [2] + [4] | 2 | 4 | 0 |
| [2,4] + [3] | 2, 4 | 3 | 0 (4 > 6? no) |
| [5] + [1] | 5 | 1 | 5 > 2 → 1 |
| [2,3,4] + [1,5] | 2, 3, 4 | 1, 5 | 2 > 2? no → 0; 3 > 2 → 1; 4 > 2 → 1 (and 4 > 10? no) → 2 |

Total = 1 + 2 = **3**

### Complexity
- **Time:** O(n log n)
- **Space:** O(n)

## Explain
Give Approach 2 and stress the two separate passes: count with the `> 2·` condition, then merge with the normal `≤` condition. Mention the `long` for overflow. It's the same template as *Count of Smaller Numbers After Self*; a Fenwick tree over compressed values is the main alternative.
