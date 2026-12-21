# 739. Daily Temperatures
note: Decreasing stack of indexes waiting for a warmer day; when day i is warmer than the top, pop it and record i − top.
tags: Array, Stack, Monotonic Stack

## Problem
Given daily temperatures `temps`, return an array `answer` where `answer[i]` is the number of days you have to wait after day `i` for a **strictly warmer** day. If no warmer day comes, `answer[i] = 0`.

## Examples
**Example 1**
```text
Input:  temps = [30, 32, 31, 35, 33, 30]
Output: [1, 2, 1, 0, 0, 0]
```
After 32 (day 1), the next warmer day is 35 on day 3, so the answer is 2. Nothing after 35 is warmer.

**Example 2**
```text
Input:  temps = [50, 60, 70]
Output: [1, 1, 0]
```

**Example 3**
```text
Input:  temps = [40, 40, 40]
Output: [0, 0, 0]
```
Equal isn't warmer.

## Constraints
- 1 ≤ temps.length ≤ 10^5
- 30 ≤ temps[i] ≤ 100

## Hint 1
The brute force scans right from every day. Think about the days that are still **waiting** for their warmer day. What order are their temperatures in?

## Hint 2
If an older waiting day were colder than a newer waiting day, the newer day would already have answered it. So the waiting days' temperatures decrease.

## Hint 3
Keep a stack of waiting indexes. When day `i` is warmer than the top, pop it and set `answer[top] = i − top`. Repeat, then push `i`.

## Starter
```csharp
public class Solution {
    public int[] DailyTemperatures(int[] temperatures) {
        
    }
}
```

```java
class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        
    }
}
```

```python
class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {

    }
};
```

## Tests
- `Solution().dailyTemperatures([30, 32, 31, 35, 33, 30])` => `[1, 2, 1, 0, 0, 0]`
- `Solution().dailyTemperatures([50, 60, 70])` => `[1, 1, 0]`
- `Solution().dailyTemperatures([40, 40, 40])` => `[0, 0, 0]`
- `Solution().dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])` => `[1, 1, 4, 2, 1, 1, 0, 0]`

## Understanding
This is "next greater element" asking for a **distance**, so the stack stores indexes. Strictly warmer means the pop condition is `<`, not `≤`. Equal days keep waiting.

## Approach 1: Scan right from every day
```csharp
public class Solution {
    public int[] DailyTemperatures(int[] temperatures) {
        int n = temperatures.Length;
        var res = new int[n];
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (temperatures[j] > temperatures[i]) { res[i] = j - i; break; }
        return res;
    }
}
```

```java
class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        int[] res = new int[n];
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (temperatures[j] > temperatures[i]) { res[i] = j - i; break; }
        return res;
    }
}
```

```python
class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        n = len(temperatures)
        res = [0] * n
        for i in range(n):
            for j in range(i + 1, n):
                if temperatures[j] > temperatures[i]:
                    res[i] = j - i
                    break
        return res
```

```cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> res(n, 0);
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (temperatures[j] > temperatures[i]) { res[i] = j - i; break; }
        return res;
    }
};
```

### Complexity
- **Time:** O(n²) — a long cooling streak makes every scan run to the end.
- **Space:** O(1) besides the output

## Approach 2: Monotonic stack of indexes
### Algorithm
1. `res` = zeros; `st` = empty stack of indexes.
2. For each `i`: while `st` is non-empty and `temps[top] < temps[i]`: pop `j`, `res[j] = i − j`. Push `i`.
3. Indexes left on the stack keep 0.

```csharp
public class Solution {
    public int[] DailyTemperatures(int[] temperatures) {
        var res = new int[temperatures.Length];
        var st = new Stack<int>();
        for (int i = 0; i < temperatures.Length; i++) {
            while (st.Count > 0 && temperatures[st.Peek()] < temperatures[i]) {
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
    public int[] dailyTemperatures(int[] temperatures) {
        int[] res = new int[temperatures.length];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < temperatures.length; i++) {
            while (!st.isEmpty() && temperatures[st.peek()] < temperatures[i]) {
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
        st = []                               # indexes, temps decreasing
        for i, t in enumerate(temperatures):
            while st and temperatures[st[-1]] < t:
                j = st.pop()
                res[j] = i - j
            st.append(i)
        return res
```

```cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        vector<int> res(temperatures.size(), 0);
        stack<int> st;                             // days still waiting for a warmer one
        for (int i = 0; i < (int)temperatures.size(); i++) {
            while (!st.empty() && temperatures[st.top()] < temperatures[i]) {
                int j = st.top(); st.pop();
                res[j] = i - j;
            }
            st.push(i);
        }
        return res;
    }
};
```

### Dry run — `[30, 32, 31, 35, 33, 30]`
| i | temp | popped → answer | stack (temps) |
|---|------|-----------------|---------------|
| 0 | 30 | | 30 |
| 1 | 32 | 0 → 1 | 32 |
| 2 | 31 | | 32 31 |
| 3 | 35 | 2 → 1, 1 → 2 | 35 |
| 4 | 33 | | 35 33 |
| 5 | 30 | | 35 33 30 |

The result is **[1, 2, 1, 0, 0, 0]**.

### Complexity
- **Time:** O(n) — every index is pushed and popped at most once.
- **Space:** O(n)

## Explain
Give Approach 2. An O(1)-extra-space alternative walks **backwards** and jumps using answers already computed (`j += res[j]`), which is also O(n) amortised. Mention it if they push on space. Same family: *Next Greater Element I/II*, *Online Stock Span* (which looks backwards instead).
