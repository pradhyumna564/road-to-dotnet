# 315. Count of Smaller Numbers After Self
note: Merge sort an array of indices; when a left-half element is placed, every right-half element already placed before it is smaller and comes after it — add that count.
tags: Array, Binary Search, Divide and Conquer, Binary Indexed Tree, Segment Tree, Merge Sort

## Problem
Given an integer array `nums`, return an array `counts` where `counts[i]` is the number of elements to the **right** of index `i` that are **strictly smaller** than `nums[i]`.

## Examples
**Example 1**
```text
Input:  nums = [5,2,6,1]
Output: [2,1,1,0]
```
To the right of 5 are 2 and 1 (2 smaller); to the right of 2 is 1; to the right of 6 is 1; nothing is to the right of 1.

**Example 2**
```text
Input:  nums = [-1]
Output: [0]
```

**Example 3**
```text
Input:  nums = [-1,-1]
Output: [0,0]
```
Equal values don't count.

## Constraints
- 1 ≤ nums.length ≤ 10^5
- −10^4 ≤ nums[i] ≤ 10^4

## Hint 1
Checking every pair is O(n²), too slow for 10^5. Think about how merge sort moves elements past each other.

## Hint 2
When merging two sorted halves, all right-half elements come after all left-half elements in the original array. If a right-half element is placed before a left-half element, it's smaller and to the right of it.

## Hint 3
Sort **indices** (so you know whose count to update). Keep `rightTaken` = how many right-half elements have been placed in this merge. Each time you place a left-half element, add `rightTaken` to its count. Take from the left on ties, so equal values aren't counted.

## Starter
```csharp
public class Solution {
    public IList<int> CountSmaller(int[] nums) {
        
    }
}
```

```java
class Solution {
    public List<Integer> countSmaller(int[] nums) {
        
    }
}
```

```python
class Solution:
    def countSmaller(self, nums: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> countSmaller(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().countSmaller([5, 2, 6, 1])` => `[2, 1, 1, 0]`
- `Solution().countSmaller([-1])` => `[0]`
- `Solution().countSmaller([-1, -1])` => `[0, 0]`
- `Solution().countSmaller([3, 2, 2, 6, 1])` => `[3, 1, 1, 1, 0]`
- `Solution().countSmaller([1, 2, 3, 4])` => `[0, 0, 0, 0]`

## Understanding
This is an **inversion count per element**: pairs `i < j` with `nums[i] > nums[j]`, attributed to `i`. Merge sort counts inversions across the two halves during each merge, and recursion counts the ones inside each half. Because elements move around while sorting, you sort indices and look up values through them.

## Approach 1: Check every pair
```csharp
public class Solution {
    public IList<int> CountSmaller(int[] nums) {
        var res = new int[nums.Length];
        for (int i = 0; i < nums.Length; i++)
            for (int j = i + 1; j < nums.Length; j++)
                if (nums[j] < nums[i]) res[i]++;
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> countSmaller(int[] nums) {
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            int c = 0;
            for (int j = i + 1; j < nums.length; j++) if (nums[j] < nums[i]) c++;
            res.add(c);
        }
        return res;
    }
}
```

```python
class Solution:
    def countSmaller(self, nums: List[int]) -> List[int]:
        n = len(nums)
        return [sum(nums[j] < nums[i] for j in range(i + 1, n)) for i in range(n)]
```

```cpp
class Solution {
public:
    vector<int> countSmaller(vector<int>& nums) {
        int n = nums.size();
        vector<int> res;
        for (int i = 0; i < n; i++) {
            int c = 0;
            for (int j = i + 1; j < n; j++) if (nums[j] < nums[i]) c++;
            res.push_back(c);
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1) besides the output

## Approach 2: Merge sort on indices
### Algorithm
1. `idx = [0..n−1]`, `counts = [0]*n`.
2. `Sort(lo, hi)`: sort both halves, then merge by value. `rightTaken = 0`.
   - If `nums[idx[j]] < nums[idx[i]]`: place `idx[j]`, `rightTaken++`.
   - Otherwise place `idx[i]`, with `counts[idx[i]] += rightTaken`.
   - Leftover left elements also get `+= rightTaken`.
3. Return `counts`.

```csharp
public class Solution {
    private int[] a, idx, tmp, counts;
    public IList<int> CountSmaller(int[] nums) {
        int n = nums.Length;
        a = nums; counts = new int[n]; tmp = new int[n];
        idx = Enumerable.Range(0, n).ToArray();
        Sort(0, n - 1);
        return counts;
    }
    private void Sort(int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        Sort(lo, mid);
        Sort(mid + 1, hi);
        int i = lo, j = mid + 1, k = lo, rightTaken = 0;
        while (i <= mid && j <= hi) {
            if (a[idx[j]] < a[idx[i]]) { tmp[k++] = idx[j++]; rightTaken++; }
            else { counts[idx[i]] += rightTaken; tmp[k++] = idx[i++]; }
        }
        while (i <= mid) { counts[idx[i]] += rightTaken; tmp[k++] = idx[i++]; }
        while (j <= hi) tmp[k++] = idx[j++];
        Array.Copy(tmp, lo, idx, lo, hi - lo + 1);
    }
}
```

```java
class Solution {
    private int[] a, idx, tmp, counts;
    public List<Integer> countSmaller(int[] nums) {
        int n = nums.length;
        a = nums; counts = new int[n]; tmp = new int[n]; idx = new int[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        sort(0, n - 1);
        List<Integer> res = new ArrayList<>();
        for (int c : counts) res.add(c);
        return res;
    }
    private void sort(int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        sort(lo, mid);
        sort(mid + 1, hi);
        int i = lo, j = mid + 1, k = lo, rightTaken = 0;
        while (i <= mid && j <= hi) {
            if (a[idx[j]] < a[idx[i]]) { tmp[k++] = idx[j++]; rightTaken++; }
            else { counts[idx[i]] += rightTaken; tmp[k++] = idx[i++]; }
        }
        while (i <= mid) { counts[idx[i]] += rightTaken; tmp[k++] = idx[i++]; }
        while (j <= hi) tmp[k++] = idx[j++];
        System.arraycopy(tmp, lo, idx, lo, hi - lo + 1);
    }
}
```

```python
class Solution:
    def countSmaller(self, nums: List[int]) -> List[int]:
        n = len(nums)
        counts, idx = [0] * n, list(range(n))

        def sort(lo, hi):
            if lo >= hi:
                return
            mid = (lo + hi) // 2
            sort(lo, mid)
            sort(mid + 1, hi)
            merged, i, j, right_taken = [], lo, mid + 1, 0
            while i <= mid and j <= hi:
                if nums[idx[j]] < nums[idx[i]]:
                    merged.append(idx[j]); j += 1; right_taken += 1
                else:
                    counts[idx[i]] += right_taken
                    merged.append(idx[i]); i += 1
            while i <= mid:
                counts[idx[i]] += right_taken
                merged.append(idx[i]); i += 1
            merged.extend(idx[j:hi + 1])
            idx[lo:hi + 1] = merged

        sort(0, n - 1)
        return counts
```

```cpp
class Solution {
public:
    vector<int> countSmaller(vector<int>& nums) {
        int n = nums.size();
        a = nums; counts.assign(n, 0); tmp.assign(n, 0); idx.resize(n);
        iota(idx.begin(), idx.end(), 0);           // sort indexes, not values
        sort(0, n - 1);
        return counts;
    }
private:
    vector<int> a, idx, tmp, counts;
    void sort(int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        sort(lo, mid);
        sort(mid + 1, hi);
        int i = lo, j = mid + 1, k = lo, rightTaken = 0;
        while (i <= mid && j <= hi) {
            if (a[idx[j]] < a[idx[i]]) { tmp[k++] = idx[j++]; rightTaken++; }   // smaller, from the right
            else { counts[idx[i]] += rightTaken; tmp[k++] = idx[i++]; }
        }
        while (i <= mid) { counts[idx[i]] += rightTaken; tmp[k++] = idx[i++]; }
        while (j <= hi) tmp[k++] = idx[j++];
        copy(tmp.begin() + lo, tmp.begin() + hi + 1, idx.begin() + lo);
    }
};
```

### Dry run — `[5, 2, 6, 1]`
| merge | left (values) | right (values) | counts added |
|-------|---------------|----------------|--------------|
| [5] + [2] | 5 | 2 | 2 placed first → 5 gets +1 |
| [6] + [1] | 6 | 1 | 1 placed first → 6 gets +1 |
| [2,5] + [1,6] | 2, 5 | 1, 6 | 1 placed (taken = 1) → 2 gets +1, 5 gets +1; then 6 |

Final counts: 5 → 2, 2 → 1, 6 → 1, 1 → 0 → **[2, 1, 1, 0]**

### Complexity
- **Time:** O(n log n)
- **Space:** O(n)

## Explain
Give Approach 2, explaining why "placed from the right before me" means "smaller and after me". Mention the alternative: walk from right to left and use a Fenwick tree (binary indexed tree) over the value range to count how many smaller values have been seen, also O(n log n). The same merge template solves *Reverse Pairs* and plain inversion counting.
