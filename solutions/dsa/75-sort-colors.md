# 75. Sort Colors
note: Dutch national flag — keep 0s before low and 2s after high, scan with mid and swap each element into its region in one pass.
tags: Array, Two Pointers, Sorting

## Problem
An array holds `n` objects coloured red, white or blue, encoded as `0`, `1` and `2`. Sort it **in place** so all 0s come first, then 1s, then 2s, without using the library sort.

## Examples
**Example 1**
```text
Input:  nums = [2,0,2,1,1,0]
Output: [0,0,1,1,2,2]
```

**Example 2**
```text
Input:  nums = [2,0,1]
Output: [0,1,2]
```

**Example 3**
```text
Input:  nums = [1]
Output: [1]
```

## Constraints
- 1 ≤ n ≤ 300
- nums[i] is 0, 1 or 2.

## Follow-up
Can you do it in **one pass** with O(1) extra space?

## Hint 1
There are only three values. Counting them and rewriting the array takes two passes.

## Hint 2
For one pass, keep three regions: 0s at the front, 2s at the back, and an unknown middle you shrink as you scan.

## Hint 3
`low` = where the next 0 goes, `high` = where the next 2 goes, `mid` = the scanner. 0 → swap with `low`, advance both. 2 → swap with `high`, `high--`, and don't advance `mid` (the swapped-in value is unchecked). 1 → `mid++`.

## Starter
```csharp
public class Solution {
    public void SortColors(int[] nums) {
        
    }
}
```

```java
class Solution {
    public void sortColors(int[] nums) {
        
    }
}
```

```python
class Solution:
    def sortColors(self, nums: List[int]) -> None:
        pass
```

```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {

    }
};
```

## Tests
- `in_place(Solution().sortColors, [2, 0, 2, 1, 1, 0])` => `[0, 0, 1, 1, 2, 2]`
- `in_place(Solution().sortColors, [2, 0, 1])` => `[0, 1, 2]`
- `in_place(Solution().sortColors, [1])` => `[1]`
- `in_place(Solution().sortColors, [2, 2, 2, 0])` => `[0, 2, 2, 2]`
- `in_place(Solution().sortColors, [1, 0, 1, 0, 1])` => `[0, 0, 1, 1, 1]`

## Understanding
This is quick sort's **three-way partition** with pivot 1. The invariant is `[0, low)` all 0s, `[low, mid)` all 1s, `(high, n − 1]` all 2s, and `[mid, high]` not yet seen. Each step shrinks the unseen part by one.

## Approach 1: Count, then rewrite
```csharp
public class Solution {
    public void SortColors(int[] nums) {
        var c = new int[3];
        foreach (int x in nums) c[x]++;
        int k = 0;
        for (int v = 0; v < 3; v++) while (c[v]-- > 0) nums[k++] = v;
    }
}
```

```java
class Solution {
    public void sortColors(int[] nums) {
        int[] c = new int[3];
        for (int x : nums) c[x]++;
        int k = 0;
        for (int v = 0; v < 3; v++) while (c[v]-- > 0) nums[k++] = v;
    }
}
```

```python
class Solution:
    def sortColors(self, nums: List[int]) -> None:
        c = [nums.count(v) for v in range(3)]
        nums[:] = [0] * c[0] + [1] * c[1] + [2] * c[2]
```

```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int c[3] = {};
        for (int x : nums) c[x]++;
        int k = 0;
        for (int v = 0; v < 3; v++) while (c[v]-- > 0) nums[k++] = v;
    }
};
```

### Complexity
- **Time:** O(n), in two passes.
- **Space:** O(1)

## Approach 2: Dutch national flag (one pass)
### Algorithm
1. `low = 0`, `mid = 0`, `high = n − 1`.
2. While `mid ≤ high`: 0 → swap(low, mid), `low++`, `mid++`; 1 → `mid++`; 2 → swap(mid, high), `high--`.

```csharp
public class Solution {
    public void SortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.Length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) { (nums[low], nums[mid]) = (nums[mid], nums[low]); low++; mid++; }
            else if (nums[mid] == 1) mid++;
            else { (nums[mid], nums[high]) = (nums[high], nums[mid]); high--; }
        }
    }
}
```

```java
class Solution {
    public void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) { int t = nums[low]; nums[low] = nums[mid]; nums[mid] = t; low++; mid++; }
            else if (nums[mid] == 1) mid++;
            else { int t = nums[high]; nums[high] = nums[mid]; nums[mid] = t; high--; }
        }
    }
}
```

```python
class Solution:
    def sortColors(self, nums: List[int]) -> None:
        low, mid, high = 0, 0, len(nums) - 1
        while mid <= high:
            if nums[mid] == 0:
                nums[low], nums[mid] = nums[mid], nums[low]
                low += 1
                mid += 1
            elif nums[mid] == 1:
                mid += 1
            else:
                nums[mid], nums[high] = nums[high], nums[mid]
                high -= 1
```

```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int low = 0, mid = 0, high = (int)nums.size() - 1;
        while (mid <= high) {                      // Dutch national flag
            if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
            else if (nums[mid] == 1) mid++;
            else swap(nums[high--], nums[mid]);
        }
    }
};
```

### Dry run — `[2,0,1]`
| low | mid | high | nums[mid] | action | array |
|-----|-----|------|-----------|--------|-------|
| 0 | 0 | 2 | 2 | swap with high | 1 0 2 |
| 0 | 0 | 1 | 1 | mid++ | 1 0 2 |
| 0 | 1 | 1 | 0 | swap with low | 0 1 2 |
| 1 | 2 | 1 | — | stop | **0 1 2** |

### Complexity
- **Time:** O(n), in one pass.
- **Space:** O(1)

## Explain
Give Approach 2 and state the region invariant. The question interviewers always ask: "why don't you advance `mid` after swapping with `high`?" Because the value that came from `high` hasn't been examined yet. After swapping with `low`, the incoming value is known to be a 1 (or it's the same element), so it's safe to advance.
