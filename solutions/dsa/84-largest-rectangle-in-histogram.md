# 84. Largest Rectangle in Histogram
note: Increasing stack of indexes; when bar j is popped by i, it spans (newTop, i) exclusive — area h[j] × (i − newTop − 1). A trailing 0 flushes the stack.
tags: Array, Stack, Monotonic Stack

## Problem
`heights[i]` is the height of the `i`-th bar of a histogram; every bar is 1 wide and the bars stand side by side. Return the area of the **largest rectangle** that fits entirely inside the histogram.

## Examples
**Example 1**
```text
Input:  heights = [3, 1, 3, 2, 2]
Output: 6
```
Bars 2–4 are at least 2 tall, so a 2 × 3 rectangle fits. Using every bar gives only 1 × 5 = 5.

**Example 2**
```text
Input:  heights = [4, 4]
Output: 8
```

**Example 3**
```text
Input:  heights = [5]
Output: 5
```

## Constraints
- 1 ≤ heights.length ≤ 10^5
- 0 ≤ heights[i] ≤ 10^4

## Hint 1
The best rectangle's height equals the height of some bar, the shortest bar it covers. Fix that bar: how wide can the rectangle be?

## Hint 2
It stretches left and right until it meets a bar **shorter** than it. So for every bar you need its previous smaller and next smaller bar.

## Hint 3
Keep an increasing stack of indexes. When bar `i` is lower than the top, pop the top `j`. Then `i` is `j`'s next smaller and the new top is `j`'s previous smaller, so the width is `i − newTop − 1`. Append a 0-height bar at the end so everything gets popped.

## Starter
```csharp
public class Solution {
    public int LargestRectangleArea(int[] heights) {
        
    }
}
```

```java
class Solution {
    public int largestRectangleArea(int[] heights) {
        
    }
}
```

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {

    }
};
```

## Tests
- `Solution().largestRectangleArea([3, 1, 3, 2, 2])` => `6`
- `Solution().largestRectangleArea([4, 4])` => `8`
- `Solution().largestRectangleArea([5])` => `5`
- `Solution().largestRectangleArea([2, 1, 5, 6, 2, 3])` => `10`
- `Solution().largestRectangleArea([1, 2, 3, 4, 5])` => `9`
- `Solution().largestRectangleArea([0, 0])` => `0`

## Understanding
Every candidate rectangle is "bar `j` extended as far as possible both ways". That's n candidates, one per bar. The whole problem is computing each bar's left and right limits (nearest shorter bar on each side) quickly. A monotonic increasing stack produces both in a single pass.

## Approach 1: Every range, running minimum
```csharp
public class Solution {
    public int LargestRectangleArea(int[] heights) {
        int best = 0;
        for (int i = 0; i < heights.Length; i++) {
            int minH = int.MaxValue;
            for (int j = i; j < heights.Length; j++) {
                minH = Math.Min(minH, heights[j]);
                best = Math.Max(best, minH * (j - i + 1));
            }
        }
        return best;
    }
}
```

```java
class Solution {
    public int largestRectangleArea(int[] heights) {
        int best = 0;
        for (int i = 0; i < heights.length; i++) {
            int minH = Integer.MAX_VALUE;
            for (int j = i; j < heights.length; j++) {
                minH = Math.min(minH, heights[j]);
                best = Math.max(best, minH * (j - i + 1));
            }
        }
        return best;
    }
}
```

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        best = 0
        for i in range(len(heights)):
            min_h = float("inf")
            for j in range(i, len(heights)):
                min_h = min(min_h, heights[j])
                best = max(best, min_h * (j - i + 1))
        return best
```

```cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int best = 0, n = heights.size();
        for (int i = 0; i < n; i++) {
            int minH = INT_MAX;
            for (int j = i; j < n; j++) {
                minH = min(minH, heights[j]);
                best = max(best, minH * (j - i + 1));
            }
        }
        return best;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Previous and next smaller, two passes
### Intuition
Compute `left[j]` (index of the previous strictly smaller bar, or −1) and `right[j]` (next strictly smaller bar, or n) with two monotonic-stack passes. The answer is the max of `h[j] × (right[j] − left[j] − 1)`.

```csharp
public class Solution {
    public int LargestRectangleArea(int[] heights) {
        int n = heights.Length;
        int[] left = new int[n], right = new int[n];
        var st = new Stack<int>();
        for (int i = 0; i < n; i++) {
            while (st.Count > 0 && heights[st.Peek()] >= heights[i]) st.Pop();
            left[i] = st.Count == 0 ? -1 : st.Peek();
            st.Push(i);
        }
        st.Clear();
        for (int i = n - 1; i >= 0; i--) {
            while (st.Count > 0 && heights[st.Peek()] >= heights[i]) st.Pop();
            right[i] = st.Count == 0 ? n : st.Peek();
            st.Push(i);
        }
        int best = 0;
        for (int i = 0; i < n; i++) best = Math.Max(best, heights[i] * (right[i] - left[i] - 1));
        return best;
    }
}
```

```java
class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int[] left = new int[n], right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
            left[i] = st.isEmpty() ? -1 : st.peek();
            st.push(i);
        }
        st.clear();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
            right[i] = st.isEmpty() ? n : st.peek();
            st.push(i);
        }
        int best = 0;
        for (int i = 0; i < n; i++) best = Math.max(best, heights[i] * (right[i] - left[i] - 1));
        return best;
    }
}
```

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        n = len(heights)
        left, right, st = [-1] * n, [n] * n, []
        for i in range(n):
            while st and heights[st[-1]] >= heights[i]:
                st.pop()
            left[i] = st[-1] if st else -1
            st.append(i)
        st = []
        for i in range(n - 1, -1, -1):
            while st and heights[st[-1]] >= heights[i]:
                st.pop()
            right[i] = st[-1] if st else n
            st.append(i)
        return max(h * (right[i] - left[i] - 1) for i, h in enumerate(heights))
```

```cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size();
        vector<int> left(n), right(n);
        stack<int> st;
        for (int i = 0; i < n; i++) {              // nearest smaller bar on the left
            while (!st.empty() && heights[st.top()] >= heights[i]) st.pop();
            left[i] = st.empty() ? -1 : st.top();
            st.push(i);
        }
        st = stack<int>();
        for (int i = n - 1; i >= 0; i--) {         // nearest smaller bar on the right
            while (!st.empty() && heights[st.top()] >= heights[i]) st.pop();
            right[i] = st.empty() ? n : st.top();
            st.push(i);
        }
        int best = 0;
        for (int i = 0; i < n; i++) best = max(best, heights[i] * (right[i] - left[i] - 1));
        return best;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 3: One pass with a sentinel
### Algorithm
1. Loop `i` from `0` to `n`; `cur = heights[i]`, or `0` at `i = n`.
2. While the stack is non-empty and `heights[top] ≥ cur`: pop `j`; `left = newTop` (or −1); `best = max(best, heights[j] × (i − left − 1))`.
3. Push `i`.

```csharp
public class Solution {
    public int LargestRectangleArea(int[] heights) {
        int n = heights.Length, best = 0;
        var st = new Stack<int>();                   // indexes, heights increasing
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : heights[i];
            while (st.Count > 0 && heights[st.Peek()] >= cur) {
                int h = heights[st.Pop()];
                int left = st.Count == 0 ? -1 : st.Peek();
                best = Math.Max(best, h * (i - left - 1));
            }
            st.Push(i);
        }
        return best;
    }
}
```

```java
class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length, best = 0;
        Deque<Integer> st = new ArrayDeque<>();      // indexes, heights increasing
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : heights[i];
            while (!st.isEmpty() && heights[st.peek()] >= cur) {
                int h = heights[st.pop()];
                int left = st.isEmpty() ? -1 : st.peek();
                best = Math.max(best, h * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
}
```

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        n, best, st = len(heights), 0, []        # st: indexes, heights increasing
        for i in range(n + 1):
            cur = 0 if i == n else heights[i]
            while st and heights[st[-1]] >= cur:
                h = heights[st.pop()]
                left = st[-1] if st else -1
                best = max(best, h * (i - left - 1))
            st.append(i)
        return best
```

```cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size(), best = 0;
        stack<int> st;                             // indexes, heights increasing
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : heights[i];     // sentinel 0 flushes the stack
            while (!st.empty() && heights[st.top()] >= cur) {
                int h = heights[st.top()]; st.pop();
                int left = st.empty() ? -1 : st.top();
                best = max(best, h * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
};
```

### Dry run — `heights = [3, 1, 3, 2, 2]`
| i | cur | popped (height) | left | width | area | best |
|---|-----|-----------------|------|-------|------|------|
| 0 | 3 | | | | | 0 |
| 1 | 1 | 0 (3) | −1 | 1 | 3 | 3 |
| 2 | 3 | | | | | 3 |
| 3 | 2 | 2 (3) | 1 | 1 | 3 | 3 |
| 4 | 2 | 3 (2) | 1 | 2 | 4 | 4 |
| 5 | 0 | 4 (2) | 1 | 3 | **6** | 6 |
| | | 1 (1) | −1 | 5 | 5 | **6** |

### Complexity
- **Time:** O(n) — each index is pushed and popped once.
- **Space:** O(n)

## Explain
Give Approach 3 (or Approach 2 if it's clearer to you; it's the same idea in two passes). Explain why popping on `≥` is safe with equal heights: an equal bar popped early gets a too-short width, but the last equal bar in the run is measured with the full width, so the maximum is still found. *Maximal Rectangle* (85) runs this on every row of a binary matrix, treating each row as a histogram.
