# 907. Sum of Subarray Minimums
note: Each arr[j] is the minimum of (j − prevSmaller) × (nextSmallerOrEqual − j) subarrays; one increasing stack finds both boundaries.
tags: Array, Dynamic Programming, Stack, Monotonic Stack

## Problem
Given an integer array `arr`, add up `min(sub)` over **every** contiguous subarray `sub`. The total can be huge, so return it modulo `10^9 + 7`.

## Examples
**Example 1**
```text
Input:  arr = [2, 4, 1]
Output: 11
```
The subarrays and their minimums are [2] → 2, [4] → 4, [1] → 1, [2,4] → 2, [4,1] → 1 and [2,4,1] → 1, which add up to 11.

**Example 2**
```text
Input:  arr = [5]
Output: 5
```

**Example 3**
```text
Input:  arr = [1, 1]
Output: 3
```
[1], [1] and [1,1] each have minimum 1. Duplicates must not be double-counted or missed.

## Constraints
- 1 ≤ arr.length ≤ 3 × 10^4
- 1 ≤ arr[i] ≤ 3 × 10^4

## Hint 1
Flip the question: instead of finding the minimum of each subarray, ask **for how many subarrays is `arr[j]` the minimum?**

## Hint 2
`arr[j]` is the minimum of a subarray exactly when the subarray stays strictly inside the nearest smaller element on the left and the nearest smaller element on the right. That gives `left × right` subarrays.

## Hint 3
Use an increasing stack. When `i` pops `j`, then `i` is `j`'s next smaller-or-equal and the new top is `j`'s previous strictly smaller. Add `arr[j] × (j − top) × (i − j)`. Using `≤` on one side and `<` on the other makes ties count once.

## Starter
```csharp
public class Solution {
    public int SumSubarrayMins(int[] arr) {
        
    }
}
```

```java
class Solution {
    public int sumSubarrayMins(int[] arr) {
        
    }
}
```

```python
class Solution:
    def sumSubarrayMins(self, arr: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int sumSubarrayMins(vector<int>& arr) {

    }
};
```

## Tests
- `Solution().sumSubarrayMins([2, 4, 1])` => `11`
- `Solution().sumSubarrayMins([5])` => `5`
- `Solution().sumSubarrayMins([1, 1])` => `3`
- `Solution().sumSubarrayMins([3, 1, 2, 4])` => `17`
- `Solution().sumSubarrayMins([11, 81, 94, 43, 3])` => `444`

## Understanding
This is a **contribution** problem: total = Σ `arr[j]` × (the number of subarrays where `arr[j]` is the minimum). For each `j`, the subarray can start anywhere in `(prevSmaller, j]` and end anywhere in `[j, nextSmaller)`. With duplicates, two equal values could both claim the same subarray. Breaking ties with "strictly smaller on the left, smaller-or-equal on the right" gives each subarray to exactly one of them.

## Approach 1: Every start, running minimum
```csharp
public class Solution {
    public int SumSubarrayMins(int[] arr) {
        const int MOD = 1_000_000_007;
        long total = 0;
        for (int i = 0; i < arr.Length; i++) {
            int m = int.MaxValue;
            for (int j = i; j < arr.Length; j++) {
                m = Math.Min(m, arr[j]);
                total = (total + m) % MOD;
            }
        }
        return (int)total;
    }
}
```

```java
class Solution {
    public int sumSubarrayMins(int[] arr) {
        final int MOD = 1_000_000_007;
        long total = 0;
        for (int i = 0; i < arr.length; i++) {
            int m = Integer.MAX_VALUE;
            for (int j = i; j < arr.length; j++) {
                m = Math.min(m, arr[j]);
                total = (total + m) % MOD;
            }
        }
        return (int) total;
    }
}
```

```python
class Solution:
    def sumSubarrayMins(self, arr: List[int]) -> int:
        total = 0
        for i in range(len(arr)):
            m = float("inf")
            for j in range(i, len(arr)):
                m = min(m, arr[j])
                total += m
        return total % (10**9 + 7)
```

```cpp
class Solution {
public:
    int sumSubarrayMins(vector<int>& arr) {
        const int MOD = 1'000'000'007;
        long long total = 0;
        for (size_t i = 0; i < arr.size(); i++) {
            int m = INT_MAX;
            for (size_t j = i; j < arr.size(); j++) {
                m = min(m, arr[j]);
                total = (total + m) % MOD;
            }
        }
        return total;
    }
};
```

### Complexity
- **Time:** O(n²) — 4.5 × 10^8 steps at the limit, too slow.
- **Space:** O(1)

## Approach 2: Monotonic stack contributions
### Algorithm
1. Loop `i` from `0` to `n` (inclusive). `cur = arr[i]`, or `0` at `i = n` (a sentinel smaller than everything).
2. While the stack is non-empty and `arr[top] ≥ cur`: pop `j`; `left = top` after popping (or −1); add `arr[j] × (j − left) × (i − j)`.
3. Push `i`. Return the total mod 10^9 + 7.

```csharp
public class Solution {
    public int SumSubarrayMins(int[] arr) {
        const long MOD = 1_000_000_007;
        int n = arr.Length;
        var st = new Stack<int>();                   // indexes, values increasing
        long total = 0;
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : arr[i];
            while (st.Count > 0 && arr[st.Peek()] >= cur) {
                int j = st.Pop();
                int left = st.Count == 0 ? -1 : st.Peek();
                total = (total + (long)arr[j] * (j - left) * (i - j)) % MOD;
            }
            st.Push(i);
        }
        return (int)total;
    }
}
```

```java
class Solution {
    public int sumSubarrayMins(int[] arr) {
        final long MOD = 1_000_000_007;
        int n = arr.length;
        Deque<Integer> st = new ArrayDeque<>();      // indexes, values increasing
        long total = 0;
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : arr[i];
            while (!st.isEmpty() && arr[st.peek()] >= cur) {
                int j = st.pop();
                int left = st.isEmpty() ? -1 : st.peek();
                total = (total + (long) arr[j] * (j - left) * (i - j)) % MOD;
            }
            st.push(i);
        }
        return (int) total;
    }
}
```

```python
class Solution:
    def sumSubarrayMins(self, arr: List[int]) -> int:
        n, st, total = len(arr), [], 0           # st: indexes, values increasing
        for i in range(n + 1):
            cur = 0 if i == n else arr[i]
            while st and arr[st[-1]] >= cur:
                j = st.pop()
                left = st[-1] if st else -1
                total += arr[j] * (j - left) * (i - j)
            st.append(i)
        return total % (10**9 + 7)
```

```cpp
class Solution {
public:
    int sumSubarrayMins(vector<int>& arr) {
        const long long MOD = 1'000'000'007;
        int n = arr.size();
        stack<int> st;                             // indexes, values increasing
        long long total = 0;
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : arr[i];
            while (!st.empty() && arr[st.top()] >= cur) {
                int j = st.top(); st.pop();
                int left = st.empty() ? -1 : st.top();
                total = (total + (long long)arr[j] * (j - left) * (i - j)) % MOD;
            }
            st.push(i);
        }
        return total;
    }
};
```

### Dry run — `arr = [2, 4, 1]`
| i | cur | popped j | left | contribution | total |
|---|-----|----------|------|--------------|-------|
| 0 | 2 | | | | 0 |
| 1 | 4 | | | | 0 |
| 2 | 1 | 1 (4) | 0 | 4 × 1 × 1 = 4 | 4 |
| | | 0 (2) | −1 | 2 × 1 × 2 = 4 | 8 |
| 3 | 0 (sentinel) | 2 (1) | −1 | 1 × 3 × 1 = 3 | **11** |

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Explain
Give Approach 2 and say "contribution technique" out loud. Explain the tie-breaking (`≥` when popping means the right boundary is smaller-**or-equal** and the left boundary is strictly smaller). The product `arr[j] × left × right` can exceed 32 bits, so use `long`. *Sum of Subarray Ranges* (2104) runs this twice, once for minimums and once for maximums, and subtracts.
