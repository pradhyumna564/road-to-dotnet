# 88. Merge Sorted Array
note: Fill nums1 from the back, always placing the larger of the two current tails — nothing gets overwritten before it's read.
tags: Array, Two Pointers, Sorting

## Problem
You get two arrays sorted in non-decreasing order: `nums1`, whose first `m` elements are real and whose last `n` slots are zeros reserved as space, and `nums2`, with `n` elements. Merge `nums2` into `nums1` so that `nums1` holds all `m + n` elements in sorted order. Modify `nums1` in place and return nothing.

## Examples
**Example 1**
```text
Input:  nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3
Output: nums1 = [1,2,2,3,5,6]
```

**Example 2**
```text
Input:  nums1 = [1], m = 1, nums2 = [], n = 0
Output: nums1 = [1]
```

**Example 3**
```text
Input:  nums1 = [0], m = 0, nums2 = [1], n = 1
Output: nums1 = [1]
```
`m = 0`, so the single 0 in nums1 is just reserved space.

## Constraints
- nums1.length = m + n, nums2.length = n
- 0 ≤ m, n ≤ 200, 1 ≤ m + n ≤ 200
- −10^9 ≤ values ≤ 10^9

## Follow-up
Can you do it in O(m + n) time?

## Hint 1
Copying nums2 into the empty slots and sorting works, but ignores that both parts are already sorted.

## Hint 2
Merging from the front would overwrite nums1's elements before you've used them. Where is the free space?

## Hint 3
At the back. Put pointers at the last real element of each array and at the last slot of nums1, and repeatedly place the larger value at the write pointer.

## Starter
```csharp
public class Solution {
    public void Merge(int[] nums1, int m, int[] nums2, int n) {
        
    }
}
```

```java
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        
    }
}
```

```python
class Solution:
    def merge(self, nums1: List[int], m: int, nums2: List[int], n: int) -> None:
        pass
```

```cpp
class Solution {
public:
    void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {

    }
};
```

## Tests
- `(lambda a: (Solution().merge(a, 3, [2, 5, 6], 3), a)[1])([1, 2, 3, 0, 0, 0])` => `[1, 2, 2, 3, 5, 6]`
- `(lambda a: (Solution().merge(a, 1, [], 0), a)[1])([1])` => `[1]`
- `(lambda a: (Solution().merge(a, 0, [1], 1), a)[1])([0])` => `[1]`
- `(lambda a: (Solution().merge(a, 3, [1, 2], 2), a)[1])([4, 5, 6, 0, 0])` => `[1, 2, 4, 5, 6]`

## Understanding
This is the merge step of merge sort with a twist: the output buffer is one of the inputs. Writing from the back is safe because the write pointer `k = i + j + 1` is always at or after `i`, so you never overwrite an element of nums1 you still need. When nums2 runs out, the rest of nums1 is already in place.

## Approach 1: Copy in, then sort
```csharp
public class Solution {
    public void Merge(int[] nums1, int m, int[] nums2, int n) {
        Array.Copy(nums2, 0, nums1, m, n);
        Array.Sort(nums1);
    }
}
```

```java
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        System.arraycopy(nums2, 0, nums1, m, n);
        Arrays.sort(nums1);
    }
}
```

```python
class Solution:
    def merge(self, nums1: List[int], m: int, nums2: List[int], n: int) -> None:
        nums1[m:] = nums2
        nums1.sort()
```

```cpp
class Solution {
public:
    void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
        copy(nums2.begin(), nums2.begin() + n, nums1.begin() + m);
        sort(nums1.begin(), nums1.end());
    }
};
```

### Complexity
- **Time:** O((m + n) log(m + n))
- **Space:** O(1) to O(m + n), depending on the library sort.

## Approach 2: Three pointers from the back
### Algorithm
1. `i = m − 1`, `j = n − 1`, `k = m + n − 1`.
2. While `j ≥ 0`: if `i ≥ 0` and `nums1[i] > nums2[j]`, write `nums1[i--]` at `k`; otherwise write `nums2[j--]`. Then `k--`.

```csharp
public class Solution {
    public void Merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (j >= 0)
            nums1[k--] = (i >= 0 && nums1[i] > nums2[j]) ? nums1[i--] : nums2[j--];
    }
}
```

```java
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (j >= 0)
            nums1[k--] = (i >= 0 && nums1[i] > nums2[j]) ? nums1[i--] : nums2[j--];
    }
}
```

```python
class Solution:
    def merge(self, nums1: List[int], m: int, nums2: List[int], n: int) -> None:
        i, j, k = m - 1, n - 1, m + n - 1
        while j >= 0:
            if i >= 0 and nums1[i] > nums2[j]:
                nums1[k] = nums1[i]
                i -= 1
            else:
                nums1[k] = nums2[j]
                j -= 1
            k -= 1
```

```cpp
class Solution {
public:
    void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;   // fill from the back
        while (j >= 0)
            nums1[k--] = (i >= 0 && nums1[i] > nums2[j]) ? nums1[i--] : nums2[j--];
    }
};
```

### Dry run — `[1,2,3,_,_,_]` and `[2,5,6]`
| i | j | k | compare | nums1 |
|---|---|---|---------|-------|
| 2 | 2 | 5 | 3 vs 6 → 6 | 1 2 3 _ _ 6 |
| 2 | 1 | 4 | 3 vs 5 → 5 | 1 2 3 _ 5 6 |
| 2 | 0 | 3 | 3 vs 2 → 3 | 1 2 3 3 5 6 |
| 1 | 0 | 2 | 2 vs 2 → 2 (nums2) | 1 2 2 3 5 6 |
| 1 | −1 | — | stop | **1 2 2 3 5 6** |

### Complexity
- **Time:** O(m + n)
- **Space:** O(1)

## Explain
Give Approach 2 and explain why the loop only runs while `j ≥ 0`: once nums2 is used up, nums1's remaining prefix is already sorted and in place. "Fill from the back" is a common in-place trick whenever the free space is at the end.
