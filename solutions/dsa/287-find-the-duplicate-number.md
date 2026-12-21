# 287. Find the Duplicate Number
note: Treat i → nums[i] as a linked list; the repeated value is where two pointers lead into the same node — the cycle entrance (Floyd).
tags: Array, Two Pointers, Binary Search, Bit Manipulation

## Problem
An array `nums` has `n + 1` integers, each in the range `[1, n]`. So at least one value repeats; exactly **one value** repeats (possibly many times). Return that value **without modifying** the array and using only O(1) extra space.

## Examples
**Example 1**
```text
Input:  nums = [1, 3, 4, 2, 2]
Output: 2
```

**Example 2**
```text
Input:  nums = [2, 5, 1, 3, 4, 2]
Output: 2
```

**Example 3**
```text
Input:  nums = [4, 4, 4, 4, 4]
Output: 4
```
The value may appear more than twice.

## Constraints
- 1 ≤ n ≤ 10^5, and nums.length = n + 1
- 1 ≤ nums[i] ≤ n
- Exactly one value repeats.

## Follow-up
Can you do it in linear time with constant extra space, without changing the array?

## Hint 1
A hash set finds it immediately but uses O(n) memory, and sorting modifies the array. Think of each index as a node and `nums[i]` as its `next` pointer.

## Hint 2
Starting at index 0 and following `i → nums[i]`, you must eventually revisit something. Two different indexes point to the duplicate value, so the duplicate is where a cycle starts.

## Hint 3
Run *Linked List Cycle II* on this implicit list: find where slow and fast meet, then restart one at 0 and move both one step at a time until they meet.

## Starter
```csharp
public class Solution {
    public int FindDuplicate(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int findDuplicate(int[] nums) {
        
    }
}
```

```python
class Solution:
    def findDuplicate(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int findDuplicate(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().findDuplicate([1, 3, 4, 2, 2])` => `2`
- `Solution().findDuplicate([2, 5, 1, 3, 4, 2])` => `2`
- `Solution().findDuplicate([4, 4, 4, 4, 4])` => `4`
- `Solution().findDuplicate([1, 1])` => `1`
- `Solution().findDuplicate([3, 1, 3, 4, 2])` => `3`

## Understanding
The constraints rule out the easy answers: no modifying (so no sorting or marking with negatives), and O(1) space (so no set). The values `1..n` are all valid indexes, and no value is 0, so index 0 is a "head" that nothing points to. Following `i → nums[i]` from 0 walks into a cycle whose entrance is the duplicated value.

## Approach 1: Hash set
```csharp
public class Solution {
    public int FindDuplicate(int[] nums) {
        var seen = new HashSet<int>();
        foreach (int x in nums) if (!seen.Add(x)) return x;
        return -1;
    }
}
```

```java
class Solution {
    public int findDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums) if (!seen.add(x)) return x;
        return -1;
    }
}
```

```python
class Solution:
    def findDuplicate(self, nums: List[int]) -> int:
        seen = set()
        for x in nums:
            if x in seen:
                return x
            seen.add(x)
        return -1
```

```cpp
class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int x : nums) if (!seen.insert(x).second) return x;
        return -1;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n), which breaks the constant-space requirement.

## Approach 2: Binary search on the value
### Intuition
For a candidate `mid`, count how many elements are `≤ mid`. Without a duplicate at or below `mid`, there would be at most `mid` of them. If the count is **greater** than `mid`, the duplicate is in `[1, mid]` (the pigeonhole principle). That's monotonic, so binary-search it.

```csharp
public class Solution {
    public int FindDuplicate(int[] nums) {
        int lo = 1, hi = nums.Length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2, cnt = 0;
            foreach (int x in nums) if (x <= mid) cnt++;
            if (cnt > mid) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
```

```java
class Solution {
    public int findDuplicate(int[] nums) {
        int lo = 1, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2, cnt = 0;
            for (int x : nums) if (x <= mid) cnt++;
            if (cnt > mid) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
```

```python
class Solution:
    def findDuplicate(self, nums: List[int]) -> int:
        lo, hi = 1, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if sum(x <= mid for x in nums) > mid:
                hi = mid
            else:
                lo = mid + 1
        return lo
```

```cpp
class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        int lo = 1, hi = (int)nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2, cnt = 0;
            for (int x : nums) if (x <= mid) cnt++;
            if (cnt > mid) hi = mid;               // too many small values: duplicate is ≤ mid
            else lo = mid + 1;
        }
        return lo;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(1)

## Approach 3: Floyd's cycle detection on indexes
### Algorithm
1. `slow = fast = 0`. Repeat: `slow = nums[slow]`, `fast = nums[nums[fast]]` until `slow == fast`.
2. `p = 0`. While `p != slow`: `p = nums[p]`, `slow = nums[slow]`.
3. Return `p`.

```csharp
public class Solution {
    public int FindDuplicate(int[] nums) {
        int slow = 0, fast = 0;
        do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow != fast);
        int p = 0;
        while (p != slow) { p = nums[p]; slow = nums[slow]; }
        return p;
    }
}
```

```java
class Solution {
    public int findDuplicate(int[] nums) {
        int slow = 0, fast = 0;
        do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow != fast);
        int p = 0;
        while (p != slow) { p = nums[p]; slow = nums[slow]; }
        return p;
    }
}
```

```python
class Solution:
    def findDuplicate(self, nums: List[int]) -> int:
        slow = fast = 0
        while True:
            slow = nums[slow]
            fast = nums[nums[fast]]
            if slow == fast:
                break
        p = 0
        while p != slow:
            p, slow = nums[p], nums[slow]
        return p
```

```cpp
class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        int slow = 0, fast = 0;                    // i -> nums[i] is a linked list with a cycle
        do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow != fast);
        int p = 0;
        while (p != slow) { p = nums[p]; slow = nums[slow]; }
        return p;                                  // the cycle's entrance is the duplicate
    }
};
```

### Dry run — `nums = [1, 3, 4, 2, 2]`
The edges are 0→1, 1→3, 3→2, 2→4 and 4→2, so the cycle is 2 ⇄ 4, entered at 2.

| step | slow | fast |
|------|------|------|
| 1 | 1 | 3 |
| 2 | 3 | 4 |
| 3 | 2 | 4 |
| 4 | 4 | 4 → meet |

| step | p (from 0) | slow (from 4) |
|------|------------|---------------|
| 1 | 1 | 2 |
| 2 | 3 | 4 |
| 3 | 2 | 2 → meet: **2** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Give Approach 3 and explain the modelling step: indexes are nodes, values are `next` pointers, and the duplicate value has two incoming edges, so it's the cycle's entrance. Approach 2 is a good fallback that also meets the constraints (O(1) space, no modification), just at O(n log n).
