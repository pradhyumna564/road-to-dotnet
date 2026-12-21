# 1011. Capacity To Ship Packages Within D Days
note: Binary search the capacity in [max(w), sum(w)]; feasible(cap) greedily fills each day in order and counts the days used.
tags: Array, Binary Search

## Problem
Packages must be shipped **in the given order**. `weights[i]` is the weight of package `i`. Each day the ship is loaded with consecutive packages as long as their total doesn't exceed its capacity. Return the **smallest capacity** that ships everything within `days` days.

## Examples
**Example 1**
```text
Input:  weights = [4, 2, 3, 5, 1], days = 3
Output: 6
```
Capacity 6 gives [4, 2], [3], [5, 1]: 3 days. Capacity 5 gives [4], [2, 3], [5], [1]: 4 days.

**Example 2**
```text
Input:  weights = [1, 2, 3], days = 1
Output: 6
```
Everything goes on one day.

**Example 3**
```text
Input:  weights = [7, 2, 5], days = 3
Output: 7
```
The heaviest package alone needs capacity 7.

## Constraints
- 1 ≤ days ≤ weights.length ≤ 5 × 10^4
- 1 ≤ weights[i] ≤ 500

## Hint 1
For a fixed capacity, how many days do you need? Loading greedily (put each package on today's load if it fits, otherwise start a new day) is optimal.

## Hint 2
A bigger capacity never needs more days. So "fits in `days`" is false, false, …, then true over the capacities.

## Hint 3
The answer lies in `[max(weights), sum(weights)]`. Binary-search it with the greedy day count as the check.

## Starter
```csharp
public class Solution {
    public int ShipWithinDays(int[] weights, int days) {
        
    }
}
```

```java
class Solution {
    public int shipWithinDays(int[] weights, int days) {
        
    }
}
```

```python
class Solution:
    def shipWithinDays(self, weights: List[int], days: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int shipWithinDays(vector<int>& weights, int days) {

    }
};
```

## Tests
- `Solution().shipWithinDays([4, 2, 3, 5, 1], 3)` => `6`
- `Solution().shipWithinDays([1, 2, 3], 1)` => `6`
- `Solution().shipWithinDays([7, 2, 5], 3)` => `7`
- `Solution().shipWithinDays([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5)` => `15`
- `Solution().shipWithinDays([1, 2, 3, 1, 1], 4)` => `3`

## Understanding
The range's lower end is `max(weights)`, not 1: below that, the heaviest package can't be shipped at all, and the greedy check would loop or miscount. The upper end is `sum(weights)` (everything in one day). Greedy loading is optimal because delaying a package that fits today can only push more weight onto later days.

## Approach 1: Try capacities upwards from the heaviest package
```csharp
public class Solution {
    public int ShipWithinDays(int[] weights, int days) {
        for (int cap = weights.Max(); ; cap++)
            if (DaysNeeded(weights, cap) <= days) return cap;
    }

    private static int DaysNeeded(int[] w, int cap) {
        int d = 1, load = 0;
        foreach (int x in w) {
            if (load + x > cap) { d++; load = 0; }
            load += x;
        }
        return d;
    }
}
```

```java
class Solution {
    public int shipWithinDays(int[] weights, int days) {
        for (int cap = Arrays.stream(weights).max().getAsInt(); ; cap++)
            if (daysNeeded(weights, cap) <= days) return cap;
    }

    private static int daysNeeded(int[] w, int cap) {
        int d = 1, load = 0;
        for (int x : w) {
            if (load + x > cap) { d++; load = 0; }
            load += x;
        }
        return d;
    }
}
```

```python
class Solution:
    def shipWithinDays(self, weights: List[int], days: int) -> int:
        def days_needed(cap: int) -> int:
            d, load = 1, 0
            for x in weights:
                if load + x > cap:
                    d, load = d + 1, 0
                load += x
            return d

        cap = max(weights)
        while days_needed(cap) > days:
            cap += 1
        return cap
```

```cpp
class Solution {
public:
    int shipWithinDays(vector<int>& weights, int days) {
        for (int cap = *max_element(weights.begin(), weights.end()); ; cap++)
            if (daysNeeded(weights, cap) <= days) return cap;
    }
private:
    int daysNeeded(const vector<int>& w, int cap) {
        int d = 1, load = 0;
        for (int x : w) {
            if (load + x > cap) { d++; load = 0; }
            load += x;
        }
        return d;
    }
};
```

### Complexity
- **Time:** O(n · (sum − max)), up to 5 × 10^4 × 2.5 × 10^7. Too slow.
- **Space:** O(1)

## Approach 2: Binary search on the capacity
### Algorithm
1. `lo = max(weights)`, `hi = sum(weights)`.
2. While `lo < hi`: `cap = lo + (hi − lo) / 2`. If `daysNeeded(cap) ≤ days`, `hi = cap`; else `lo = cap + 1`.
3. Return `lo`.

```csharp
public class Solution {
    public int ShipWithinDays(int[] weights, int days) {
        int lo = weights.Max(), hi = weights.Sum();
        while (lo < hi) {
            int cap = lo + (hi - lo) / 2;
            if (DaysNeeded(weights, cap) <= days) hi = cap;
            else lo = cap + 1;
        }
        return lo;
    }

    private static int DaysNeeded(int[] w, int cap) {
        int d = 1, load = 0;
        foreach (int x in w) {
            if (load + x > cap) { d++; load = 0; }
            load += x;
        }
        return d;
    }
}
```

```java
class Solution {
    public int shipWithinDays(int[] weights, int days) {
        int lo = 0, hi = 0;
        for (int w : weights) { lo = Math.max(lo, w); hi += w; }
        while (lo < hi) {
            int cap = lo + (hi - lo) / 2;
            if (daysNeeded(weights, cap) <= days) hi = cap;
            else lo = cap + 1;
        }
        return lo;
    }

    private static int daysNeeded(int[] w, int cap) {
        int d = 1, load = 0;
        for (int x : w) {
            if (load + x > cap) { d++; load = 0; }
            load += x;
        }
        return d;
    }
}
```

```python
class Solution:
    def shipWithinDays(self, weights: List[int], days: int) -> int:
        def days_needed(cap: int) -> int:
            d, load = 1, 0
            for x in weights:
                if load + x > cap:
                    d, load = d + 1, 0
                load += x
            return d

        lo, hi = max(weights), sum(weights)
        while lo < hi:
            cap = (lo + hi) // 2
            if days_needed(cap) <= days:
                hi = cap
            else:
                lo = cap + 1
        return lo
```

```cpp
class Solution {
public:
    int shipWithinDays(vector<int>& weights, int days) {
        int lo = 0, hi = 0;
        for (int w : weights) { lo = max(lo, w); hi += w; }
        while (lo < hi) {
            int cap = lo + (hi - lo) / 2;
            if (daysNeeded(weights, cap) <= days) hi = cap;
            else lo = cap + 1;
        }
        return lo;
    }
private:
    int daysNeeded(const vector<int>& w, int cap) {
        int d = 1, load = 0;
        for (int x : w) {
            if (load + x > cap) { d++; load = 0; }
            load += x;
        }
        return d;
    }
};
```

### Dry run — `weights = [4, 2, 3, 5, 1]`, `days = 3`
| lo | hi | cap | loads | days | ≤ 3? | action |
|----|----|-----|-------|------|------|--------|
| 5 | 15 | 10 | [4,2,3] [5,1] | 2 | yes | hi = 10 |
| 5 | 10 | 7 | [4,2] [3] [5,1] | 3 | yes | hi = 7 |
| 5 | 7 | 6 | [4,2] [3] [5,1] | 3 | yes | hi = 6 |
| 5 | 6 | 5 | [4] [2,3] [5] [1] | 4 | no | lo = 6 |
| 6 | 6 | | | | | return **6** |

### Complexity
- **Time:** O(n · log(sum))
- **Space:** O(1)

## Explain
Give Approach 2, and justify both range ends and the greedy check. This problem is exactly *Split Array Largest Sum* ("split into `k` contiguous parts, minimise the largest part sum") with the story changed, so mention that.
