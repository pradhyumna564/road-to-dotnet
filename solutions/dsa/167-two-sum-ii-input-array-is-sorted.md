# 167. Two Sum II - Input Array Is Sorted
note: On a sorted array, a sum that's too small means move the left pointer right; too big means move the right pointer left.
tags: Two Pointers, Array, Binary Search

## Problem
`numbers` is sorted in non-decreasing order. Find the two entries (at different positions) that add up to `target`, and return their positions as `[index1, index2]` **using 1-based indexing**, with `index1 < index2`.

Exactly one valid pair exists. Use only O(1) extra space.

## Examples
**Example 1**
```text
Input:  numbers = [1, 3, 4, 8, 10], target = 12
Output: [3, 4]
```
4 + 8 = 12; they're at 1-based positions 3 and 4.

**Example 2**
```text
Input:  numbers = [-4, -1, 2], target = -5
Output: [1, 2]
```

**Example 3**
```text
Input:  numbers = [2, 2, 5], target = 4
Output: [1, 2]
```
The same value can be used twice if it appears twice.

## Constraints
- 2 ≤ numbers.length ≤ 3 × 10^4
- -1000 ≤ numbers[i] ≤ 1000
- `numbers` is sorted in non-decreasing order.
- -1000 ≤ target ≤ 1000
- Exactly one answer exists.

## Hint 1
The hash-map trick from the original Two Sum works, but it uses O(n) space. What does sorting give you instead?

## Hint 2
Look at the smallest and largest values. If their sum is too small, can the smallest value be in *any* answer?

## Hint 3
Start with `l = 0` and `r = n - 1`. If the sum is below the target, do `l++`. If it's above, do `r--`. If it's equal, you're done. Remember the +1 for 1-based indexes.

## Starter
```csharp
public class Solution {
    public int[] TwoSum(int[] numbers, int target) {
        
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        
    }
}
```

```python
class Solution:
    def twoSum(self, numbers: List[int], target: int) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {

    }
};
```

## Tests
- `Solution().twoSum([1, 3, 4, 8, 10], 12)` => `[3, 4]`
- `Solution().twoSum([-4, -1, 2], -5)` => `[1, 2]`
- `Solution().twoSum([2, 2, 5], 4)` => `[1, 2]`
- `Solution().twoSum([1, 2, 3, 4, 4, 9, 56, 90], 8)` => `[4, 5]`

## Understanding
The 1-based output is a classic slip; most wrong answers come from it. The real lesson is *why* moving a pointer is safe. If `numbers[l] + numbers[r] < target`, then `numbers[l]` plus **any** other element is also too small, because `r` is already the biggest one left. So `numbers[l]` can't be in the answer, and dropping it loses nothing. The same argument, mirrored, works for `r`.

## Approach 1: Binary search for the partner
### Intuition
For each `i`, the partner must equal `target - numbers[i]`. The array is sorted, so binary-search for it to the right of `i`.

```csharp
public class Solution {
    public int[] TwoSum(int[] numbers, int target) {
        for (int i = 0; i < numbers.Length; i++) {
            int lo = i + 1, hi = numbers.Length - 1, need = target - numbers[i];
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (numbers[mid] == need) return new[] { i + 1, mid + 1 };
                if (numbers[mid] < need) lo = mid + 1; else hi = mid - 1;
            }
        }
        return new int[0];
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        for (int i = 0; i < numbers.length; i++) {
            int lo = i + 1, hi = numbers.length - 1, need = target - numbers[i];
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (numbers[mid] == need) return new int[] { i + 1, mid + 1 };
                if (numbers[mid] < need) lo = mid + 1; else hi = mid - 1;
            }
        }
        return new int[0];
    }
}
```

```python
class Solution:
    def twoSum(self, numbers: List[int], target: int) -> List[int]:
        for i, x in enumerate(numbers):
            j = bisect.bisect_left(numbers, target - x, i + 1)
            if j < len(numbers) and numbers[j] == target - x:
                return [i + 1, j + 1]
        return []
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int n = numbers.size();
        for (int i = 0; i < n; i++) {
            int lo = i + 1, hi = n - 1, need = target - numbers[i];
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (numbers[mid] == need) return {i + 1, mid + 1};
                if (numbers[mid] < need) lo = mid + 1; else hi = mid - 1;
            }
        }
        return {};
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(1)

## Approach 2: Two pointers from the ends
### Intuition
Each comparison rules out one element for good (see *Understanding*). After at most n − 1 steps, the pointers land on the answer.

### Algorithm
1. `l = 0`, `r = n - 1`.
2. Loop: `sum = numbers[l] + numbers[r]`. If `sum == target`, return `[l + 1, r + 1]`. If `sum < target`, do `l++`; otherwise do `r--`.

```csharp
public class Solution {
    public int[] TwoSum(int[] numbers, int target) {
        int l = 0, r = numbers.Length - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return new[] { l + 1, r + 1 };
            if (sum < target) l++; else r--;
        }
        return new int[0];
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int l = 0, r = numbers.length - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return new int[] { l + 1, r + 1 };
            if (sum < target) l++; else r--;
        }
        return new int[0];
    }
}
```

```python
class Solution:
    def twoSum(self, numbers: List[int], target: int) -> List[int]:
        l, r = 0, len(numbers) - 1
        while l < r:
            s = numbers[l] + numbers[r]
            if s == target:
                return [l + 1, r + 1]
            if s < target:
                l += 1
            else:
                r -= 1
        return []
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int l = 0, r = (int)numbers.size() - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return {l + 1, r + 1};
            if (sum < target) l++; else r--;
        }
        return {};
    }
};
```

### Dry run — `numbers = [1, 3, 4, 8, 10]`, `target = 12`
| l | r | sum | action |
|---|---|-----|--------|
| 0 | 4 | 1 + 10 = 11 | too small → l++ |
| 1 | 4 | 3 + 10 = 13 | too big → r-- |
| 1 | 3 | 3 + 8 = 11 | too small → l++ |
| 2 | 3 | 4 + 8 = 12 | found → **[3, 4]** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Approach 2 is optimal. It's the template for every "pair in a sorted array" question and the inner loop of 3Sum and 4Sum. Compared with the hash-map Two Sum, it swaps O(n) memory for the requirement that the input is sorted.
