# 739. Daily Temperatures
note: Monotonic stack of days still waiting for a warmer one; a warmer day resolves everything cooler on top.

## Problem
For each day's temperature, report how many days you must wait until a strictly warmer day (0 if it never comes).

## Hint 1
Scanning forward from every day is O(n²). Think about days that are still "waiting" for their answer.

## Hint 2
Keep a stack of indices whose answer is unknown. Their temperatures are decreasing from bottom to top.

## Hint 3
When today is warmer than the day on top, that day's answer is today − thatDay. Pop and repeat, then push today.

## Starter
```csharp
public class Solution {
    public int[] DailyTemperatures(int[] temps) {
        
    }
}
```

```java
class Solution {
    public int[] dailyTemperatures(int[] temps) {
        
    }
}
```

```python
class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        pass
```

## Solution
```csharp
public class Solution {
    public int[] DailyTemperatures(int[] temps) {
        var res = new int[temps.Length];
        var st = new Stack<int>();
        for (int i = 0; i < temps.Length; i++) {
            while (st.Count > 0 && temps[st.Peek()] < temps[i]) {
                int j = st.Pop();
                res[j] = i - j;
            }
            st.Push(i);
        }
        return res;
    }
}
```

```java
class Solution {
    public int[] dailyTemperatures(int[] temps) {
        int[] res = new int[temps.length];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < temps.length; i++) {
            while (!st.isEmpty() && temps[st.peek()] < temps[i]) {
                int j = st.pop();
                res[j] = i - j;
            }
            st.push(i);
        }
        return res;
    }
}
```

```python
class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        res = [0] * len(temperatures)
        st = []  # indices still waiting
        for i, t in enumerate(temperatures):
            while st and temperatures[st[-1]] < t:
                j = st.pop()
                res[j] = i - j
            st.append(i)
        return res
```

## Explain
**Time** O(n) — every index is pushed and popped once. **Space** O(n).
