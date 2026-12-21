# 875. Koko Eating Bananas
note: Binary search on the answer: find the smallest speed k in [1, max(piles)] whose total hours Σ ceil(p / k) is ≤ h.
tags: Array, Binary Search

## Problem
There are `n` piles of bananas; pile `i` has `piles[i]`. Koko picks a fixed eating speed `k` (bananas per hour). Each hour she picks one pile and eats `k` bananas from it. If the pile has fewer than `k`, she finishes it and waits out the rest of that hour. Return the **minimum** integer `k` that lets her finish every pile within `h` hours.

## Examples
**Example 1**
```text
Input:  piles = [4, 9, 5], h = 6
Output: 4
```
At k = 4 she needs 1 + 3 + 2 = 6 hours. At k = 3 she'd need 2 + 3 + 2 = 7.

**Example 2**
```text
Input:  piles = [10], h = 3
Output: 4
```
At k = 4 she needs ceil(10 / 4) = 3 hours; at k = 3 she'd need 4.

**Example 3**
```text
Input:  piles = [5, 5], h = 2
Output: 5
```
With one hour per pile, she must finish each pile in one go.

## Constraints
- 1 ≤ piles.length ≤ 10^4
- piles.length ≤ h ≤ 10^9
- 1 ≤ piles[i] ≤ 10^9

## Hint 1
For a fixed speed `k`, how long does she take in total? How does that total change as `k` grows?

## Hint 2
The hours never increase as `k` grows, so "finishes in time" is false, false, …, then true. Find the first true.

## Hint 3
Binary-search `k` in `[1, max(piles)]`. For each `mid`, sum `ceil(p / mid)` = `(p + mid − 1) / mid` using 64-bit arithmetic, and compare with `h`.

## Starter
```csharp
public class Solution {
    public int MinEatingSpeed(int[] piles, int h) {
        
    }
}
```

```java
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        
    }
}
```

```python
class Solution:
    def minEatingSpeed(self, piles: List[int], h: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {

    }
};
```

## Tests
- `Solution().minEatingSpeed([4, 9, 5], 6)` => `4`
- `Solution().minEatingSpeed([10], 3)` => `4`
- `Solution().minEatingSpeed([5, 5], 2)` => `5`
- `Solution().minEatingSpeed([3, 6, 7, 11], 8)` => `4`
- `Solution().minEatingSpeed([30, 11, 23, 4, 20], 6)` => `23`
- `Solution().minEatingSpeed([1, 1, 1, 999], 4)` => `999`

## Understanding
This is the model problem for **binary search on the answer**. You never search the piles; you search the range of possible speeds. The answer lies in `[1, max(piles)]`: a speed above the biggest pile can't save any more hours. Two traps: ceiling division, and overflow when summing hours (up to 10^4 piles × 10^9).

## Approach 1: Try every speed from 1 upwards
```csharp
public class Solution {
    public int MinEatingSpeed(int[] piles, int h) {
        for (int k = 1; ; k++) {
            long hours = 0;
            foreach (int p in piles) hours += (p + k - 1) / k;
            if (hours <= h) return k;
        }
    }
}
```

```java
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        for (int k = 1; ; k++) {
            long hours = 0;
            for (int p : piles) hours += (p + (long) k - 1) / k;
            if (hours <= h) return k;
        }
    }
}
```

```python
class Solution:
    def minEatingSpeed(self, piles: List[int], h: int) -> int:
        k = 1
        while sum((p + k - 1) // k for p in piles) > h:
            k += 1
        return k
```

```cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        for (int k = 1; ; k++) {
            long long hours = 0;
            for (int p : piles) hours += (p + (long long)k - 1) / k;
            if (hours <= h) return k;
        }
    }
};
```

### Complexity
- **Time:** O(n · max(piles)), hopeless for piles of 10^9.
- **Space:** O(1)

## Approach 2: Binary search on the speed
### Algorithm
1. `lo = 1`, `hi = max(piles)`.
2. While `lo < hi`: `k = lo + (hi − lo) / 2`; `hours = Σ ceil(p / k)`. If `hours ≤ h`, `hi = k` (fast enough; try slower); else `lo = k + 1`.
3. Return `lo`.

```csharp
public class Solution {
    public int MinEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = piles.Max();
        while (lo < hi) {
            int k = lo + (hi - lo) / 2;
            long hours = 0;
            foreach (int p in piles) hours += ((long)p + k - 1) / k;
            if (hours <= h) hi = k;
            else lo = k + 1;
        }
        return lo;
    }
}
```

```java
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = Arrays.stream(piles).max().getAsInt();
        while (lo < hi) {
            int k = lo + (hi - lo) / 2;
            long hours = 0;
            for (int p : piles) hours += ((long) p + k - 1) / k;
            if (hours <= h) hi = k;
            else lo = k + 1;
        }
        return lo;
    }
}
```

```python
class Solution:
    def minEatingSpeed(self, piles: List[int], h: int) -> int:
        lo, hi = 1, max(piles)
        while lo < hi:
            k = (lo + hi) // 2
            if sum((p + k - 1) // k for p in piles) <= h:
                hi = k
            else:
                lo = k + 1
        return lo
```

```cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        int lo = 1, hi = *max_element(piles.begin(), piles.end());
        while (lo < hi) {
            int k = lo + (hi - lo) / 2;
            long long hours = 0;
            for (int p : piles) hours += ((long long)p + k - 1) / k;   // ceil(p / k)
            if (hours <= h) hi = k;
            else lo = k + 1;
        }
        return lo;
    }
};
```

### Dry run — `piles = [4, 9, 5]`, `h = 6`
| lo | hi | k | hours | ≤ 6? | action |
|----|----|---|-------|------|--------|
| 1 | 9 | 5 | 1 + 2 + 1 = 4 | yes | hi = 5 |
| 1 | 5 | 3 | 2 + 3 + 2 = 7 | no | lo = 4 |
| 4 | 5 | 4 | 1 + 3 + 2 = 6 | yes | hi = 4 |
| 4 | 4 | | | | return **4** |

### Complexity
- **Time:** O(n · log(max(piles)))
- **Space:** O(1)

## Explain
Give Approach 2 and spell out the recipe: (1) the answer range, (2) a monotonic `feasible(k)` check, (3) the lower-bound loop. *Capacity To Ship Packages* and *Split Array Largest Sum* in this lesson use the same three steps with a different `feasible`.
