# 853. Car Fleet
note: Sort cars by position (closest to target first) and compute arrival times; a car that would arrive no later than the fleet ahead joins it, otherwise it starts a new fleet.
tags: Array, Stack, Sorting, Monotonic Stack

## Problem
`n` cars drive along a one-lane road towards `target`. Car `i` starts at `position[i]` with speed `speed[i]`. A car can't pass the car in front: when it catches up, it slows down and they drive on together as one **fleet** (at the slower speed). A car that catches up exactly at `target` still counts as joining. Return how many fleets arrive at the target.

## Examples
**Example 1**
```text
Input:  target = 10, position = [0, 4, 2], speed = [2, 1, 3]
Output: 1
```
Alone, the cars would arrive at times 5 (from 0), 6 (from 4) and 2.67 (from 2). The car at 4 is in front and slowest (6), so the others catch it before the target.

**Example 2**
```text
Input:  target = 10, position = [8, 5, 1], speed = [1, 1, 4]
Output: 2
```
Times are 2, 5 and 2.25. The car at 5 can't catch the car at 8 (5 > 2), so it leads a second fleet; the car at 1 (2.25 ≤ 5) catches it.

**Example 3**
```text
Input:  target = 7, position = [3], speed = [2]
Output: 1
```

## Constraints
- 1 ≤ n ≤ 10^5
- 0 < target ≤ 10^6
- 0 ≤ position[i] < target, and all positions are distinct.
- 0 < speed[i] ≤ 10^6

## Hint 1
Only the car directly ahead can block a car. Which car should you look at first?

## Hint 2
Process cars from the one closest to the target backwards. For each, compute the time it would take to arrive alone: `(target − position) / speed`.

## Hint 3
If a car's time is ≤ the time of the fleet just ahead, it catches up and merges (the fleet keeps the slower time). Otherwise it becomes a new fleet with its own time.

## Starter
```csharp
public class Solution {
    public int CarFleet(int target, int[] position, int[] speed) {
        
    }
}
```

```java
class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        
    }
}
```

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int carFleet(int target, vector<int>& position, vector<int>& speed) {

    }
};
```

## Tests
- `Solution().carFleet(10, [0, 4, 2], [2, 1, 3])` => `1`
- `Solution().carFleet(10, [8, 5, 1], [1, 1, 4])` => `2`
- `Solution().carFleet(7, [3], [2])` => `1`
- `Solution().carFleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3])` => `3`
- `Solution().carFleet(10, [0, 2, 4, 6], [4, 3, 2, 1])` => `1`

## Understanding
Simulating the cars minute by minute is unnecessary. A car merges with the fleet directly in front exactly when it would reach the target **no later** than that fleet alone, since catching up before (or at) the target is the same as arriving at the same moment. After merging, the fleet's arrival time is the slower one, which stays on top.

## Approach 1: Sort + stack of fleet times
### Algorithm
1. Pair up cars and sort them by position, descending (closest to the target first).
2. For each car, compute `t = (target − pos) / speed`. If the stack is empty or `t > top`, push `t` (new fleet); otherwise it merges, so push nothing.
3. Return the stack's size.

```csharp
public class Solution {
    public int CarFleet(int target, int[] position, int[] speed) {
        int n = position.Length;
        var idx = Enumerable.Range(0, n).OrderByDescending(i => position[i]).ToArray();
        var st = new Stack<double>();
        foreach (int i in idx) {
            double t = (double)(target - position[i]) / speed[i];
            if (st.Count == 0 || t > st.Peek()) st.Push(t);
        }
        return st.Count;
    }
}
```

```java
class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int n = position.length;
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> position[b] - position[a]);
        Deque<Double> st = new ArrayDeque<>();
        for (int i : idx) {
            double t = (double) (target - position[i]) / speed[i];
            if (st.isEmpty() || t > st.peek()) st.push(t);
        }
        return st.size();
    }
}
```

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        st = []
        for p, s in sorted(zip(position, speed), reverse=True):
            t = (target - p) / s
            if not st or t > st[-1]:
                st.append(t)
        return len(st)
```

```cpp
class Solution {
public:
    int carFleet(int target, vector<int>& position, vector<int>& speed) {
        int n = position.size();
        vector<int> idx(n);
        iota(idx.begin(), idx.end(), 0);
        sort(idx.begin(), idx.end(), [&](int a, int b) { return position[a] > position[b]; });
        stack<double> st;                          // arrival times of the fleets
        for (int i : idx) {
            double t = (double)(target - position[i]) / speed[i];
            if (st.empty() || t > st.top()) st.push(t);   // slower than the fleet ahead: new fleet
        }
        return st.size();
    }
};
```

### Complexity
- **Time:** O(n log n) for the sort.
- **Space:** O(n)

## Approach 2: Sort + running slowest time
### Intuition
Only the stack's **top** is ever read, so a single variable, the arrival time of the fleet just ahead, is enough.

```csharp
public class Solution {
    public int CarFleet(int target, int[] position, int[] speed) {
        var cars = position.Zip(speed).OrderByDescending(c => c.First);
        int fleets = 0;
        double ahead = 0;
        foreach (var (p, s) in cars) {
            double t = (double)(target - p) / s;
            if (t > ahead) { fleets++; ahead = t; }
        }
        return fleets;
    }
}
```

```java
class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int n = position.length;
        int[][] cars = new int[n][];
        for (int i = 0; i < n; i++) cars[i] = new int[]{position[i], speed[i]};
        Arrays.sort(cars, (a, b) -> b[0] - a[0]);
        int fleets = 0;
        double ahead = 0;
        for (int[] c : cars) {
            double t = (double) (target - c[0]) / c[1];
            if (t > ahead) { fleets++; ahead = t; }
        }
        return fleets;
    }
}
```

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        fleets, ahead = 0, 0.0
        for p, s in sorted(zip(position, speed), reverse=True):
            t = (target - p) / s
            if t > ahead:
                fleets += 1
                ahead = t
        return fleets
```

```cpp
class Solution {
public:
    int carFleet(int target, vector<int>& position, vector<int>& speed) {
        int n = position.size();
        vector<pair<int, int>> cars;               // {position, speed}
        for (int i = 0; i < n; i++) cars.push_back({position[i], speed[i]});
        sort(cars.rbegin(), cars.rend());          // closest to the target first
        int fleets = 0;
        double ahead = 0;
        for (auto& [p, s] : cars) {
            double t = (double)(target - p) / s;
            if (t > ahead) { fleets++; ahead = t; }
        }
        return fleets;
    }
};
```

### Dry run — `target = 10`, `position = [8, 5, 1]`, `speed = [1, 1, 4]`
| car (pos) | time | vs fleet ahead | fleets | ahead |
|-----------|------|----------------|--------|-------|
| 8 | 2 | new | 1 | 2 |
| 5 | 5 | 5 > 2 → new | 2 | 5 |
| 1 | 2.25 | 2.25 ≤ 5 → joins | 2 | 5 |

### Complexity
- **Time:** O(n log n). Because positions are distinct and below `target`, a counting sort over positions would make it O(n + target).
- **Space:** O(n)

## Explain
Either approach is fine. Explain the key insight, "merge iff my solo time ≤ the time of the fleet ahead", and why you sort by position, not by time. The stack version shows the monotonic structure: fleet times increase from the front car backwards. To avoid floating point, compare `(target − p1) · s2` with `(target − p2) · s1` using 64-bit integers.
