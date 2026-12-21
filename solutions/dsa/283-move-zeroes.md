# 283. Move Zeroes
note: A write pointer marks where the next non-zero goes; a read pointer scans. Swap, and the zeroes drift to the end on their own.
tags: Two Pointers, Array

## Problem
You get an integer array `nums`. Shift every `0` to the end of the array and keep the non-zero numbers in the same relative order they started in.

You must do it **in place**: change `nums` itself, without making a copy. The function returns nothing.

## Examples
**Example 1**
```text
Input:  nums = [0, 4, 0, 7, 2]
Output: [4, 7, 2, 0, 0]
```
The non-zeros 4, 7 and 2 keep their order; both zeroes move to the back.

**Example 2**
```text
Input:  nums = [5]
Output: [5]
```

**Example 3**
```text
Input:  nums = [0, 0, 1]
Output: [1, 0, 0]
```

## Constraints
- 1 ≤ nums.length ≤ 10^4
- -2^31 ≤ nums[i] ≤ 2^31 - 1

## Follow-up
Can you keep the number of writes to the array small?

## Hint 1
Picture building the answer left to right. Where should the *first* non-zero number end up? The second?

## Hint 2
Keep an index `w` = "the next slot that should receive a non-zero". Scan with another index and act only on non-zeros.

## Hint 3
When the scanner finds a non-zero, swap it into slot `w` and advance `w`. Everything left of `w` is finished; zeroes get pushed right by the swaps.

## Starter
```csharp
public class Solution {
    public void MoveZeroes(int[] nums) {
        
    }
}
```

```java
class Solution {
    public void moveZeroes(int[] nums) {
        
    }
}
```

```python
class Solution:
    def moveZeroes(self, nums: List[int]) -> None:
        pass
```

```cpp
class Solution {
public:
    void moveZeroes(vector<int>& nums) {

    }
};
```

## Tests
- `in_place(Solution().moveZeroes, [0, 4, 0, 7, 2])` => `[4, 7, 2, 0, 0]`
- `in_place(Solution().moveZeroes, [5])` => `[5]`
- `in_place(Solution().moveZeroes, [0, 0, 1])` => `[1, 0, 0]`
- `in_place(Solution().moveZeroes, [1, 2, 3])` => `[1, 2, 3]`
- `in_place(Solution().moveZeroes, [0, -1, 0, 0, 3, -2])` => `[-1, 3, -2, 0, 0, 0]`

## Understanding
"Keep the order" rules out tricks like swapping zeroes with the last element. "In place" rules out building a new list and copying it back (interviewers usually mean O(1) extra space). This is the classic **read/write pointer** shape. Both pointers move left to right; the slow one marks where the finished part ends.

## Approach 1: Extra array
### Intuition
Copy the non-zeros into a temporary array in order, fill the rest with zeroes, then copy back. It's correct, but it breaks the "in place" spirit.

### Algorithm
1. `tmp` = all non-zero values of `nums`, in order.
2. Write `tmp` into the front of `nums`, then zeroes into the remaining slots.

```csharp
public class Solution {
    public void MoveZeroes(int[] nums) {
        var tmp = nums.Where(x => x != 0).ToArray();
        for (int i = 0; i < nums.Length; i++) nums[i] = i < tmp.Length ? tmp[i] : 0;
    }
}
```

```java
class Solution {
    public void moveZeroes(int[] nums) {
        int[] tmp = Arrays.stream(nums).filter(x -> x != 0).toArray();
        for (int i = 0; i < nums.length; i++) nums[i] = i < tmp.length ? tmp[i] : 0;
    }
}
```

```python
class Solution:
    def moveZeroes(self, nums: List[int]) -> None:
        tmp = [x for x in nums if x != 0]
        nums[:] = tmp + [0] * (len(nums) - len(tmp))
```

```cpp
class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        vector<int> tmp;
        for (int x : nums) if (x != 0) tmp.push_back(x);
        for (size_t i = 0; i < nums.size(); i++) nums[i] = i < tmp.size() ? tmp[i] : 0;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) for `tmp`.

## Approach 2: Read/write pointers with swap
### Intuition
`w` points to the first slot that is not finished yet. Scan with `r`. Whenever `nums[r]` is non-zero, it belongs at `w`, so swap the two and advance `w`. Anything between `w` and `r` is a zero, so each swap pushes a zero to the right. When `r` reaches the end, every non-zero is packed at the front in its original order.

### Algorithm
1. `w = 0`.
2. For `r` from 0 to n-1: if `nums[r] != 0`, swap `nums[w]` and `nums[r]`, then `w++`.

```csharp
public class Solution {
    public void MoveZeroes(int[] nums) {
        int w = 0;
        for (int r = 0; r < nums.Length; r++) {
            if (nums[r] == 0) continue;
            (nums[w], nums[r]) = (nums[r], nums[w]);
            w++;
        }
    }
}
```

```java
class Solution {
    public void moveZeroes(int[] nums) {
        int w = 0;
        for (int r = 0; r < nums.length; r++) {
            if (nums[r] == 0) continue;
            int t = nums[w]; nums[w] = nums[r]; nums[r] = t;
            w++;
        }
    }
}
```

```python
class Solution:
    def moveZeroes(self, nums: List[int]) -> None:
        w = 0
        for r in range(len(nums)):
            if nums[r] != 0:
                nums[w], nums[r] = nums[r], nums[w]
                w += 1
```

```cpp
class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        int w = 0;                                 // next place for a non-zero
        for (int r = 0; r < (int)nums.size(); r++) {
            if (nums[r] == 0) continue;
            swap(nums[w], nums[r]);
            w++;
        }
    }
};
```

### Dry run — `nums = [0, 4, 0, 7]`
| r | nums[r] | action | nums after | w |
|---|---------|--------|------------|---|
| 0 | 0 | skip | [0, 4, 0, 7] | 0 |
| 1 | 4 | swap 0↔1 | [4, 0, 0, 7] | 1 |
| 2 | 0 | skip | [4, 0, 0, 7] | 1 |
| 3 | 7 | swap 1↔3 | [4, 7, 0, 0] | 2 |

### Complexity
- **Time:** O(n) — one pass.
- **Space:** O(1).

## Explain
Approach 2 is optimal: O(n) time, O(1) space, one pass. For the follow-up, add `if (w != r)` before the swap. Then an array with no zeroes is never written to.

The same read/write shape solves *Remove Element*, *Remove Duplicates from Sorted Array* and *Sort Colors*.
