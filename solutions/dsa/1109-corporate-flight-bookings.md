# 1109. Corporate Flight Bookings
note: Difference array — for a booking [first, last, seats] do diff[first] += seats and diff[last + 1] −= seats; one running sum at the end gives every flight's total.
tags: Array, Prefix Sum, Difference Array

## Problem
There are `n` flights numbered **1 to n**. Each booking `[first, last, seats]` reserves `seats` seats on **every** flight from `first` to `last`, inclusive. Return an array `answer` of length `n` where `answer[i]` is the total number of seats reserved on flight `i + 1`.

## Examples
**Example 1**
```text
Input:  bookings = [[1, 2, 10], [2, 3, 20], [2, 5, 25]], n = 5
Output: [10, 55, 45, 25, 25]
```
Flight 2 gets 10 + 20 + 25 = 55; flight 3 gets 20 + 25 = 45; flights 4 and 5 get 25.

**Example 2**
```text
Input:  bookings = [[1, 1, 7], [2, 2, 3]], n = 2
Output: [7, 3]
```

## Constraints
- 1 ≤ n ≤ 2 × 10^4
- 1 ≤ bookings.length ≤ 2 × 10^4
- 1 ≤ first ≤ last ≤ n
- 1 ≤ seats ≤ 10^4

## Hint 1
Adding each booking to every flight in its range can mean 2 × 10^4 × 2 × 10^4 updates. Can a booking be recorded in O(1)?

## Hint 2
Think about where each booking **starts** affecting the totals and where it **stops**.

## Hint 3
Add `seats` at index `first − 1` and subtract it at index `last` (0-based, so the flight just after the range). A running sum over this "difference" array gives the totals.

## Starter
```csharp
public class Solution {
    public int[] CorpFlightBookings(int[][] bookings, int n) {
        
    }
}
```

```java
class Solution {
    public int[] corpFlightBookings(int[][] bookings, int n) {
        
    }
}
```

```python
class Solution:
    def corpFlightBookings(self, bookings: List[List[int]], n: int) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> corpFlightBookings(vector<vector<int>>& bookings, int n) {

    }
};
```

## Tests
- `Solution().corpFlightBookings([[1, 2, 10], [2, 3, 20], [2, 5, 25]], 5)` => `[10, 55, 45, 25, 25]`
- `Solution().corpFlightBookings([[1, 1, 7], [2, 2, 3]], 2)` => `[7, 3]`
- `Solution().corpFlightBookings([[1, 3, 4]], 3)` => `[4, 4, 4]`
- `Solution().corpFlightBookings([[2, 2, 5]], 4)` => `[0, 5, 0, 0]`

## Understanding
This is the "many range updates, read once" situation, the mirror image of "build once, many range queries". A difference array records only the **changes** at range boundaries. Watch the 1-based flight numbers: flight `f` lives at index `f − 1`.

## Approach 1: Apply each booking to its whole range
```csharp
public class Solution {
    public int[] CorpFlightBookings(int[][] bookings, int n) {
        var res = new int[n];
        foreach (var b in bookings)
            for (int f = b[0]; f <= b[1]; f++) res[f - 1] += b[2];
        return res;
    }
}
```

```java
class Solution {
    public int[] corpFlightBookings(int[][] bookings, int n) {
        int[] res = new int[n];
        for (int[] b : bookings)
            for (int f = b[0]; f <= b[1]; f++) res[f - 1] += b[2];
        return res;
    }
}
```

```python
class Solution:
    def corpFlightBookings(self, bookings: List[List[int]], n: int) -> List[int]:
        res = [0] * n
        for first, last, seats in bookings:
            for f in range(first, last + 1):
                res[f - 1] += seats
        return res
```

```cpp
class Solution {
public:
    vector<int> corpFlightBookings(vector<vector<int>>& bookings, int n) {
        vector<int> res(n, 0);
        for (auto& b : bookings)
            for (int f = b[0]; f <= b[1]; f++) res[f - 1] += b[2];
        return res;
    }
};
```

### Complexity
- **Time:** O(n × bookings) in the worst case, about 4 × 10^8.
- **Space:** O(1) besides the output.

## Approach 2: Difference array
### Intuition
Record each booking as "+seats from here on" at its first flight, and "−seats from here on" just after its last flight. A running sum then switches each booking on over exactly its range.

### Algorithm
1. `diff = new int[n + 1]`.
2. For each `[first, last, seats]`: `diff[first − 1] += seats`, `diff[last] −= seats`.
3. Running sum: `res[i] = res[i − 1] + diff[i]`.

```csharp
public class Solution {
    public int[] CorpFlightBookings(int[][] bookings, int n) {
        var diff = new int[n + 1];
        foreach (var b in bookings) { diff[b[0] - 1] += b[2]; diff[b[1]] -= b[2]; }
        var res = new int[n];
        for (int i = 0, run = 0; i < n; i++) { run += diff[i]; res[i] = run; }
        return res;
    }
}
```

```java
class Solution {
    public int[] corpFlightBookings(int[][] bookings, int n) {
        int[] diff = new int[n + 1];
        for (int[] b : bookings) { diff[b[0] - 1] += b[2]; diff[b[1]] -= b[2]; }
        int[] res = new int[n];
        for (int i = 0, run = 0; i < n; i++) { run += diff[i]; res[i] = run; }
        return res;
    }
}
```

```python
class Solution:
    def corpFlightBookings(self, bookings: List[List[int]], n: int) -> List[int]:
        diff = [0] * (n + 1)
        for first, last, seats in bookings:
            diff[first - 1] += seats
            diff[last] -= seats
        return list(itertools.accumulate(diff[:n]))
```

```cpp
class Solution {
public:
    vector<int> corpFlightBookings(vector<vector<int>>& bookings, int n) {
        vector<int> diff(n + 1, 0);
        for (auto& b : bookings) { diff[b[0] - 1] += b[2]; diff[b[1]] -= b[2]; }
        vector<int> res(n);
        for (int i = 0, run = 0; i < n; i++) { run += diff[i]; res[i] = run; }
        return res;
    }
};
```

### Dry run — `bookings = [[1,2,10], [2,3,20], [2,5,25]]`, `n = 5`
| index | 0 | 1 | 2 | 3 | 4 | 5 |
|-------|---|---|---|---|---|---|
| diff | +10 | +20 +25 = 45 | −10 | −20 | 0 | −25 |
| running sum | 10 | 55 | 45 | 25 | 25 | — |

### Complexity
- **Time:** O(n + bookings)
- **Space:** O(n)

## Explain
Approach 2 is the intended solution. The same technique solves *Car Pooling* (1094), *Range Addition* and "maximum overlapping intervals" problems: put +1 at each start and −1 at each end, and the running sum is the number of overlaps at each point.
