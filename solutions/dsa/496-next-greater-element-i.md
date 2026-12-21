# 496. Next Greater Element I
note: One monotonic (decreasing) stack pass over nums2 records each value's next greater in a map; then look up nums1.
tags: Array, Hash Table, Stack, Monotonic Stack

## Problem
You get two arrays of **distinct** integers, `nums1` and `nums2`, where every value of `nums1` also appears in `nums2`. For each `x` in `nums1`, find `x` in `nums2` and return the first value **to its right** that is greater than `x`, or `-1` if there isn't one. Return the answers in `nums1`'s order.

## Examples
**Example 1**
```text
Input:  nums1 = [2, 5], nums2 = [5, 2, 7, 3]
Output: [7, 7]
```
To the right of 2 in nums2, the first bigger value is 7. To the right of 5, the values are 2 (smaller) and then 7.

**Example 2**
```text
Input:  nums1 = [3], nums2 = [1, 3]
Output: [-1]
```
Nothing comes after 3.

**Example 3**
```text
Input:  nums1 = [1, 6, 4], nums2 = [6, 1, 4, 8]
Output: [4, 8, 8]
```

## Constraints
- 1 ≤ nums1.length ≤ nums2.length ≤ 1000
- 0 ≤ values ≤ 10^4
- All values in each array are distinct, and every value of nums1 is in nums2.

## Follow-up
Can you do it in O(nums1.length + nums2.length)?

## Hint 1
The answers only depend on `nums2`. If you knew the next greater element of **every** value in `nums2`, `nums1` would be simple lookups.

## Hint 2
Walk `nums2` keeping a stack of values that are still waiting for something bigger. What does the stack's order look like?

## Hint 3
The waiting values decrease from bottom to top. When `x` arrives, pop every smaller value; `x` is their answer. Store answers in a map.

## Starter
```csharp
public class Solution {
    public int[] NextGreaterElement(int[] nums1, int[] nums2) {
        
    }
}
```

```java
class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        
    }
}
```

```python
class Solution:
    def nextGreaterElement(self, nums1: List[int], nums2: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {

    }
};
```

## Tests
- `Solution().nextGreaterElement([2, 5], [5, 2, 7, 3])` => `[7, 7]`
- `Solution().nextGreaterElement([3], [1, 3])` => `[-1]`
- `Solution().nextGreaterElement([1, 6, 4], [6, 1, 4, 8])` => `[4, 8, 8]`
- `Solution().nextGreaterElement([4, 3, 2, 1], [4, 3, 2, 1])` => `[-1, -1, -1, -1]`

## Understanding
This is the simplest monotonic-stack problem, wrapped in a lookup. The real task is "next greater element for every value in `nums2`". Values are distinct, so a map from value to answer works.

## Approach 1: Find, then scan right
```csharp
public class Solution {
    public int[] NextGreaterElement(int[] nums1, int[] nums2) {
        var res = new int[nums1.Length];
        for (int i = 0; i < nums1.Length; i++) {
            int j = Array.IndexOf(nums2, nums1[i]);
            res[i] = -1;
            for (int k = j + 1; k < nums2.Length; k++)
                if (nums2[k] > nums1[i]) { res[i] = nums2[k]; break; }
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        int[] res = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) {
            int j = 0;
            while (nums2[j] != nums1[i]) j++;
            res[i] = -1;
            for (int k = j + 1; k < nums2.length; k++)
                if (nums2[k] > nums1[i]) { res[i] = nums2[k]; break; }
        }
        return res;
    }
}
```

```python
class Solution:
    def nextGreaterElement(self, nums1: List[int], nums2: List[int]) -> List[int]:
        res = []
        for x in nums1:
            j = nums2.index(x)
            res.append(next((y for y in nums2[j + 1:] if y > x), -1))
        return res
```

```cpp
class Solution {
public:
    vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
        vector<int> res(nums1.size(), -1);
        for (size_t i = 0; i < nums1.size(); i++) {
            size_t j = 0;
            while (nums2[j] != nums1[i]) j++;
            for (size_t k = j + 1; k < nums2.size(); k++)
                if (nums2[k] > nums1[i]) { res[i] = nums2[k]; break; }
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(m · n)
- **Space:** O(1) besides the output

## Approach 2: Monotonic stack + map
### Algorithm
1. Walk `nums2` with a stack of values, decreasing from bottom to top.
2. For each `x`: while the top is `< x`, pop it and set `next[top] = x`. Push `x`.
3. Anything left on the stack has no greater element.
4. Answer `nums1` with `next.get(x, -1)`.

```csharp
public class Solution {
    public int[] NextGreaterElement(int[] nums1, int[] nums2) {
        var next = new Dictionary<int, int>();
        var st = new Stack<int>();
        foreach (int x in nums2) {
            while (st.Count > 0 && st.Peek() < x) next[st.Pop()] = x;
            st.Push(x);
        }
        var res = new int[nums1.Length];
        for (int i = 0; i < nums1.Length; i++) res[i] = next.GetValueOrDefault(nums1[i], -1);
        return res;
    }
}
```

```java
class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        Map<Integer, Integer> next = new HashMap<>();
        Deque<Integer> st = new ArrayDeque<>();
        for (int x : nums2) {
            while (!st.isEmpty() && st.peek() < x) next.put(st.pop(), x);
            st.push(x);
        }
        int[] res = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) res[i] = next.getOrDefault(nums1[i], -1);
        return res;
    }
}
```

```python
class Solution:
    def nextGreaterElement(self, nums1: List[int], nums2: List[int]) -> List[int]:
        nxt, st = {}, []
        for x in nums2:
            while st and st[-1] < x:
                nxt[st.pop()] = x
            st.append(x)
        return [nxt.get(x, -1) for x in nums1]
```

```cpp
class Solution {
public:
    vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
        unordered_map<int, int> next;
        stack<int> st;                             // values still waiting for a bigger one
        for (int x : nums2) {
            while (!st.empty() && st.top() < x) { next[st.top()] = x; st.pop(); }
            st.push(x);
        }
        vector<int> res;
        for (int x : nums1) res.push_back(next.count(x) ? next[x] : -1);
        return res;
    }
};
```

### Dry run — `nums2 = [5, 2, 7, 3]`
| x | popped (answer = x) | stack after |
|---|---------------------|-------------|
| 5 | | 5 |
| 2 | | 5 2 |
| 7 | 2 → 7, 5 → 7 | 7 |
| 3 | | 7 3 |

7 and 3 are left over, so their answer is −1. For `nums1 = [2, 5]` the result is **[7, 7]**.

### Complexity
- **Time:** O(m + n) — each value is pushed and popped at most once.
- **Space:** O(n)

## Explain
Give Approach 2 and name the invariant: the stack holds values still **waiting** for a greater one, in decreasing order. *Next Greater Element II* (503) makes the array circular (loop `2n` times, using `i % n`), and *Daily Temperatures* stores indexes to return distances.
