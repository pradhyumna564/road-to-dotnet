# 875. Koko Eating Bananas
note: Binary search on the answer (eating speed): find the smallest speed that finishes within h hours.

## Problem
There are piles of bananas and h hours. Each hour Koko eats up to k bananas from one pile. Find the smallest whole k that lets her finish every pile in time.

## Hint 1
If speed k works, every faster speed works too. That "yes/no flips once" shape means you can binary search on k.

## Hint 2
The answer lies between 1 and the biggest pile. For a guess k, hours needed = Σ ceil(pile / k).

## Hint 3
If the hours fit in h, try smaller (hi = mid); otherwise go faster (lo = mid + 1). Stop when lo == hi.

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

## Solution
```csharp
public class Solution {
    public int MinEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = piles.Max();
        while (lo < hi) {
            int k = lo + (hi - lo) / 2;
            long hours = 0;
            foreach (var p in piles) hours += (p + k - 1) / k;
            if (hours <= h) hi = k; else lo = k + 1;
        }
        return lo;
    }
}
```

```java
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = 0;
        for (int p : piles) hi = Math.max(hi, p);
        while (lo < hi) {
            int k = lo + (hi - lo) / 2;
            long hours = 0;
            for (int p : piles) hours += (p + k - 1) / k;
            if (hours <= h) hi = k; else lo = k + 1;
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
            hours = sum((p + k - 1) // k for p in piles)
            if hours <= h:
                hi = k
            else:
                lo = k + 1
        return lo
```

## Explain
**Time** O(n log max(pile)), **space** O(1). Ceil division without floats: (pile + k − 1) / k. Use 64-bit for the hour total.
