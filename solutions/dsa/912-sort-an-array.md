# 912. Sort an Array
note: Implement an O(n log n) sort yourself — merge sort is always O(n log n) and stable; quick sort needs a random pivot and a three-way partition to survive duplicates.
tags: Array, Divide and Conquer, Sorting, Merge Sort, Heap (Priority Queue), Bucket Sort

## Problem
Sort an integer array in ascending order **without using built-in sort functions**, in O(n log n) time and with as little extra space as you can.

## Examples
**Example 1**
```text
Input:  nums = [5,2,3,1]
Output: [1,2,3,5]
```

**Example 2**
```text
Input:  nums = [5,1,1,2,0,0]
Output: [0,0,1,1,2,5]
```
Duplicates are allowed.

**Example 3**
```text
Input:  nums = [-3,7,0,-3]
Output: [-3,-3,0,7]
```

## Constraints
- 1 ≤ nums.length ≤ 5 × 10^4
- −5 × 10^4 ≤ nums[i] ≤ 5 × 10^4

## Hint 1
O(n²) sorts (bubble, insertion) are too slow at 5 × 10^4 elements. Which sorts are O(n log n)?

## Hint 2
Merge sort: sort each half recursively, then merge two sorted halves with two pointers into a temporary array.

## Hint 3
If you choose quick sort, pick the pivot at random and use a three-way partition (`< | = | >`); inputs with all-equal elements otherwise make it O(n²).

## Starter
```csharp
public class Solution {
    public int[] SortArray(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        
    }
}
```

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().sortArray([5, 2, 3, 1])` => `[1, 2, 3, 5]`
- `Solution().sortArray([5, 1, 1, 2, 0, 0])` => `[0, 0, 1, 1, 2, 5]`
- `Solution().sortArray([-3, 7, 0, -3])` => `[-3, -3, 0, 7]`
- `Solution().sortArray([1])` => `[1]`
- `Solution().sortArray([9, 8, 7, 6, 5, 4, 3, 2, 1, 0])` => `[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]`

## Understanding
This is "implement a sort" in disguise. Interviewers want to see a correct O(n log n) sort and hear the trade-offs. Since the values are bounded (±5 × 10^4), counting sort is also legitimate and is O(n + range).

## Approach 1: Insertion sort
```csharp
public class Solution {
    public int[] SortArray(int[] nums) {
        for (int i = 1; i < nums.Length; i++) {
            int x = nums[i], j = i - 1;
            while (j >= 0 && nums[j] > x) { nums[j + 1] = nums[j]; j--; }
            nums[j + 1] = x;
        }
        return nums;
    }
}
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        for (int i = 1; i < nums.length; i++) {
            int x = nums[i], j = i - 1;
            while (j >= 0 && nums[j] > x) { nums[j + 1] = nums[j]; j--; }
            nums[j + 1] = x;
        }
        return nums;
    }
}
```

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        for i in range(1, len(nums)):
            x, j = nums[i], i - 1
            while j >= 0 and nums[j] > x:
                nums[j + 1] = nums[j]
                j -= 1
            nums[j + 1] = x
        return nums
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        for (int i = 1; i < (int)nums.size(); i++) {
            int x = nums[i], j = i - 1;
            while (j >= 0 && nums[j] > x) { nums[j + 1] = nums[j]; j--; }
            nums[j + 1] = x;
        }
        return nums;
    }
};
```

### Complexity
- **Time:** O(n²), too slow for the largest inputs.
- **Space:** O(1)

## Approach 2: Quick sort (random pivot, three-way partition)
### Algorithm
1. Pick a random pivot value `p` in `[lo, hi]`.
2. Dutch-flag partition: `lt = lo`, `i = lo`, `gt = hi`. If `a[i] < p`, swap it to `lt` (advance both). If `a[i] > p`, swap it to `gt` (`gt--`). Otherwise `i++`.
3. Recurse on `[lo, lt − 1]` and `[gt + 1, hi]`; the middle block is already in place.

```csharp
public class Solution {
    public int[] SortArray(int[] nums) { Quick(nums, 0, nums.Length - 1); return nums; }
    private void Quick(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = a[Random.Shared.Next(lo, hi + 1)];
        int lt = lo, i = lo, gt = hi;
        while (i <= gt) {
            if (a[i] < p) { (a[lt], a[i]) = (a[i], a[lt]); lt++; i++; }
            else if (a[i] > p) { (a[gt], a[i]) = (a[i], a[gt]); gt--; }
            else i++;
        }
        Quick(a, lo, lt - 1);
        Quick(a, gt + 1, hi);
    }
}
```

```java
class Solution {
    private final Random rnd = new Random();
    public int[] sortArray(int[] nums) { quick(nums, 0, nums.length - 1); return nums; }
    private void quick(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = a[lo + rnd.nextInt(hi - lo + 1)];
        int lt = lo, i = lo, gt = hi;
        while (i <= gt) {
            if (a[i] < p) { int t = a[lt]; a[lt] = a[i]; a[i] = t; lt++; i++; }
            else if (a[i] > p) { int t = a[gt]; a[gt] = a[i]; a[i] = t; gt--; }
            else i++;
        }
        quick(a, lo, lt - 1);
        quick(a, gt + 1, hi);
    }
}
```

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def quick(lo, hi):
            if lo >= hi:
                return
            p = nums[random.randint(lo, hi)]
            lt, i, gt = lo, lo, hi
            while i <= gt:
                if nums[i] < p:
                    nums[lt], nums[i] = nums[i], nums[lt]
                    lt += 1
                    i += 1
                elif nums[i] > p:
                    nums[gt], nums[i] = nums[i], nums[gt]
                    gt -= 1
                else:
                    i += 1
            quick(lo, lt - 1)
            quick(gt + 1, hi)
        quick(0, len(nums) - 1)
        return nums
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) { quick(nums, 0, (int)nums.size() - 1); return nums; }
private:
    mt19937 rng{12345};
    void quick(vector<int>& a, int lo, int hi) {
        if (lo >= hi) return;
        int p = a[lo + rng() % (hi - lo + 1)];     // random pivot value
        int lt = lo, i = lo, gt = hi;              // 3-way split: < p | == p | > p
        while (i <= gt) {
            if (a[i] < p) swap(a[lt++], a[i++]);
            else if (a[i] > p) swap(a[gt--], a[i]);
            else i++;
        }
        quick(a, lo, lt - 1);
        quick(a, gt + 1, hi);
    }
};
```

### Complexity
- **Time:** O(n log n) expected; O(n²) only with astronomically bad luck.
- **Space:** O(log n) expected recursion depth.

## Approach 3: Merge sort
### Algorithm
1. `Sort(lo, hi)`: if one element, return. Sort `[lo, mid]` and `[mid + 1, hi]`.
2. Merge the two sorted halves into `tmp` with two pointers (take from the left on ties), copy back.

```csharp
public class Solution {
    public int[] SortArray(int[] nums) {
        Sort(nums, new int[nums.Length], 0, nums.Length - 1);
        return nums;
    }
    private void Sort(int[] a, int[] tmp, int lo, int hi) {
        if (lo >= hi) return;
        int mid = lo + (hi - lo) / 2;
        Sort(a, tmp, lo, mid);
        Sort(a, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        Array.Copy(tmp, lo, a, lo, hi - lo + 1);
    }
}
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        sort(nums, new int[nums.length], 0, nums.length - 1);
        return nums;
    }
    private void sort(int[] a, int[] tmp, int lo, int hi) {
        if (lo >= hi) return;
        int mid = lo + (hi - lo) / 2;
        sort(a, tmp, lo, mid);
        sort(a, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
    }
}
```

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        tmp = [0] * len(nums)
        def sort(lo, hi):
            if lo >= hi:
                return
            mid = (lo + hi) // 2
            sort(lo, mid)
            sort(mid + 1, hi)
            i, j, k = lo, mid + 1, lo
            while i <= mid and j <= hi:
                if nums[i] <= nums[j]:
                    tmp[k] = nums[i]; i += 1
                else:
                    tmp[k] = nums[j]; j += 1
                k += 1
            while i <= mid:
                tmp[k] = nums[i]; i += 1; k += 1
            while j <= hi:
                tmp[k] = nums[j]; j += 1; k += 1
            nums[lo:hi + 1] = tmp[lo:hi + 1]
        sort(0, len(nums) - 1)
        return nums
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        vector<int> tmp(nums.size());
        sort(nums, tmp, 0, (int)nums.size() - 1);
        return nums;
    }
private:
    void sort(vector<int>& a, vector<int>& tmp, int lo, int hi) {
        if (lo >= hi) return;
        int mid = lo + (hi - lo) / 2;
        sort(a, tmp, lo, mid);
        sort(a, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        copy(tmp.begin() + lo, tmp.begin() + hi + 1, a.begin() + lo);
    }
};
```

### Dry run — `[5, 2, 3, 1]`
| level | pieces |
|-------|--------|
| split | [5, 2] · [3, 1] |
| split | [5] [2] · [3] [1] |
| merge | [2, 5] · [1, 3] |
| merge | **[1, 2, 3, 5]** |

### Complexity
- **Time:** O(n log n) always
- **Space:** O(n) for `tmp`, plus O(log n) recursion.

## Explain
Write merge sort (guaranteed O(n log n), stable) or quick sort (in place, fast on average), and say why you'd pick each. Mention the quick sort pitfalls: a fixed pivot on sorted input, and many duplicates. Heap sort (O(1) space, O(n log n) worst case) and counting sort (the values are bounded here) are good extra talking points.
