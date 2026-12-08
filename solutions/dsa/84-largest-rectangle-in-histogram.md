# 84. Largest Rectangle in Histogram
note: Monotonic increasing stack; when a bar is popped, the current index is its right boundary and the new top is its left.

## Problem
Bars of width 1 form a histogram. Find the area of the largest rectangle that fits entirely inside it.

## Hint 1
For each bar, imagine the widest rectangle using that bar's full height. How far can it stretch left and right?

## Hint 2
It stretches until it meets a shorter bar on each side. A stack of increasing heights finds those boundaries.

## Hint 3
When the current bar is shorter than the top, pop it: its right edge is i and its left edge is the new top + 1. Add a 0-height bar at the end to flush the stack.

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

## Solution
```csharp
public class Solution {
    public int LargestRectangleArea(int[] heights) {
        var st = new Stack<int>();
        int best = 0, n = heights.Length;
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : heights[i];
            while (st.Count > 0 && heights[st.Peek()] > h) {
                int height = heights[st.Pop()];
                int left = st.Count == 0 ? -1 : st.Peek();
                best = Math.Max(best, height * (i - left - 1));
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
        Deque<Integer> st = new ArrayDeque<>();
        int best = 0, n = heights.length;
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : heights[i];
            while (!st.isEmpty() && heights[st.peek()] > h) {
                int height = heights[st.pop()];
                int left = st.isEmpty() ? -1 : st.peek();
                best = Math.max(best, height * (i - left - 1));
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
        st, best = [], 0
        for i, h in enumerate(heights + [0]):
            while st and heights[st[-1]] > h:
                height = heights[st.pop()]
                left = st[-1] if st else -1
                best = max(best, height * (i - left - 1))
            st.append(i)
        return best
```

## Explain
**Time** O(n), **space** O(n). Each bar is pushed and popped once, and its maximal rectangle is computed exactly when it's popped.
