# 1642. Furthest Building You Can Reach
note: Give ladders to the biggest climbs — keep the climbs covered by ladders in a min-heap; when there are more climbs than ladders, pay the smallest one with bricks.
tags: Array, Greedy, Heap (Priority Queue)

## Problem
You walk along buildings with heights `heights[0..n−1]`, starting at building 0. Moving to the next building is free if it's not taller. If it's taller by `d`, you must use either **one ladder** or **d bricks**. You have `bricks` bricks and `ladders` ladders. Return the furthest building index you can reach using them optimally.

## Examples
**Example 1**
```text
Input:  heights = [4,2,7,6,9,14,12], bricks = 5, ladders = 1
Output: 4
```
2 → 7 costs 5 bricks; 6 → 9 uses the ladder; 9 → 14 needs 5 more bricks, which you don't have.

**Example 2**
```text
Input:  heights = [4,12,2,7,3,18,20,3,19], bricks = 10, ladders = 2
Output: 7
```

**Example 3**
```text
Input:  heights = [14,3,19,3], bricks = 17, ladders = 0
Output: 3
```

## Constraints
- 1 ≤ heights.length ≤ 10^5
- 1 ≤ heights[i] ≤ 10^6
- 0 ≤ bricks ≤ 10^9, 0 ≤ ladders ≤ heights.length

## Hint 1
A ladder covers any climb, however tall. Bricks are paid per unit. So which climbs should get the ladders?

## Hint 2
The largest climbs. But you don't know the future, so decide as you go: tentatively give every climb a ladder.

## Hint 3
Keep the "laddered" climbs in a min-heap. When you have more climbs in it than ladders, take out the **smallest** and pay for it with bricks. If bricks go negative, you can't pass this building.

## Starter
```csharp
public class Solution {
    public int FurthestBuilding(int[] heights, int bricks, int ladders) {
        
    }
}
```

```java
class Solution {
    public int furthestBuilding(int[] heights, int bricks, int ladders) {
        
    }
}
```

```python
class Solution:
    def furthestBuilding(self, heights: List[int], bricks: int, ladders: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int furthestBuilding(vector<int>& heights, int bricks, int ladders) {

    }
};
```

## Tests
- `Solution().furthestBuilding([4, 2, 7, 6, 9, 14, 12], 5, 1)` => `4`
- `Solution().furthestBuilding([4, 12, 2, 7, 3, 18, 20, 3, 19], 10, 2)` => `7`
- `Solution().furthestBuilding([14, 3, 19, 3], 17, 0)` => `3`
- `Solution().furthestBuilding([1, 2], 0, 0)` => `0`
- `Solution().furthestBuilding([1, 5, 1, 2, 3, 4, 10000], 4, 1)` => `5`

## Understanding
Going down is free, so only the climbs matter. To pass the first m climbs, the best plan uses ladders on the `ladders` largest of them and bricks on the rest. So reaching a building is possible exactly when "the sum of all climbs except the largest `ladders` ones" fits in `bricks`. The heap keeps that set up to date as you walk.

## Approach 1: Binary search on the answer
### Intuition
Feasibility is monotonic: if you can reach building m, you can reach every earlier one. For a candidate m, collect the climbs before it, sort them, and check whether the smallest `count − ladders` of them sum to at most `bricks`.

```csharp
public class Solution {
    public int FurthestBuilding(int[] heights, int bricks, int ladders) {
        bool Can(int m) {
            var climbs = new List<int>();
            for (int i = 0; i < m; i++) if (heights[i + 1] > heights[i]) climbs.Add(heights[i + 1] - heights[i]);
            climbs.Sort();
            long need = 0;
            for (int i = 0; i < climbs.Count - ladders; i++) need += climbs[i];
            return need <= bricks;
        }
        int lo = 0, hi = heights.Length - 1;
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            if (Can(mid)) lo = mid; else hi = mid - 1;
        }
        return lo;
    }
}
```

```java
class Solution {
    public int furthestBuilding(int[] heights, int bricks, int ladders) {
        int lo = 0, hi = heights.length - 1;
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            if (can(heights, bricks, ladders, mid)) lo = mid; else hi = mid - 1;
        }
        return lo;
    }
    private boolean can(int[] h, int bricks, int ladders, int m) {
        List<Integer> climbs = new ArrayList<>();
        for (int i = 0; i < m; i++) if (h[i + 1] > h[i]) climbs.add(h[i + 1] - h[i]);
        Collections.sort(climbs);
        long need = 0;
        for (int i = 0; i < climbs.size() - ladders; i++) need += climbs.get(i);
        return need <= bricks;
    }
}
```

```python
class Solution:
    def furthestBuilding(self, heights: List[int], bricks: int, ladders: int) -> int:
        def can(m):
            climbs = sorted(heights[i + 1] - heights[i] for i in range(m) if heights[i + 1] > heights[i])
            return sum(climbs[:max(0, len(climbs) - ladders)]) <= bricks
        lo, hi = 0, len(heights) - 1
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if can(mid):
                lo = mid
            else:
                hi = mid - 1
        return lo
```

```cpp
class Solution {
public:
    int furthestBuilding(vector<int>& heights, int bricks, int ladders) {
        int lo = 0, hi = (int)heights.size() - 1;
        while (lo < hi) {                          // binary search the last reachable building
            int mid = (lo + hi + 1) / 2;
            if (can(heights, bricks, ladders, mid)) lo = mid; else hi = mid - 1;
        }
        return lo;
    }
private:
    bool can(const vector<int>& h, int bricks, int ladders, int m) {
        vector<int> climbs;
        for (int i = 0; i < m; i++) if (h[i + 1] > h[i]) climbs.push_back(h[i + 1] - h[i]);
        sort(climbs.begin(), climbs.end());
        long long need = 0;
        for (int i = 0; i < (int)climbs.size() - ladders; i++) need += climbs[i];   // ladders take the biggest
        return need <= bricks;
    }
};
```

### Complexity
- **Time:** O(n log² n)
- **Space:** O(n)

## Approach 2: Min-heap of laddered climbs
### Algorithm
1. For `i` from 0 to n − 2: `d = heights[i+1] − heights[i]`; skip if `d ≤ 0`.
2. Push `d` onto a min-heap. If the heap size exceeds `ladders`, pop the smallest and subtract it from `bricks`.
3. If `bricks < 0`, return `i`.
4. Return n − 1.

```csharp
public class Solution {
    public int FurthestBuilding(int[] heights, int bricks, int ladders) {
        var heap = new PriorityQueue<int, int>();
        for (int i = 0; i < heights.Length - 1; i++) {
            int d = heights[i + 1] - heights[i];
            if (d <= 0) continue;
            heap.Enqueue(d, d);
            if (heap.Count > ladders) bricks -= heap.Dequeue();
            if (bricks < 0) return i;
        }
        return heights.Length - 1;
    }
}
```

```java
class Solution {
    public int furthestBuilding(int[] heights, int bricks, int ladders) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int i = 0; i < heights.length - 1; i++) {
            int d = heights[i + 1] - heights[i];
            if (d <= 0) continue;
            heap.offer(d);
            if (heap.size() > ladders) bricks -= heap.poll();
            if (bricks < 0) return i;
        }
        return heights.length - 1;
    }
}
```

```python
class Solution:
    def furthestBuilding(self, heights: List[int], bricks: int, ladders: int) -> int:
        heap = []
        for i in range(len(heights) - 1):
            d = heights[i + 1] - heights[i]
            if d <= 0:
                continue
            heapq.heappush(heap, d)
            if len(heap) > ladders:
                bricks -= heapq.heappop(heap)
            if bricks < 0:
                return i
        return len(heights) - 1
```

```cpp
class Solution {
public:
    int furthestBuilding(vector<int>& heights, int bricks, int ladders) {
        priority_queue<int, vector<int>, greater<int>> heap;   // climbs using ladders
        for (int i = 0; i < (int)heights.size() - 1; i++) {
            int d = heights[i + 1] - heights[i];
            if (d <= 0) continue;
            heap.push(d);
            if ((int)heap.size() > ladders) { bricks -= heap.top(); heap.pop(); }   // smallest climb → bricks
            if (bricks < 0) return i;
        }
        return heights.size() - 1;
    }
};
```

### Dry run — `[4,2,7,6,9,14,12]`, bricks = 5, ladders = 1
| i → i+1 | climb | heap (ladders) | bricks |
|---------|-------|----------------|--------|
| 0 → 1 | down | — | 5 |
| 1 → 2 | 5 | 5 | 5 |
| 2 → 3 | down | 5 | 5 |
| 3 → 4 | 3 | 3, 5 → pay 3 | 2 |
| 4 → 5 | 5 | 5, 5 → pay 5 | −3 → return **4** |

### Complexity
- **Time:** O(n log L), where L = ladders.
- **Space:** O(L)

## Explain
Give Approach 2 and justify the greedy choice: at any point, ladders on the largest climbs so far is optimal, and the heap lets you "change your mind" cheaply by moving the smallest laddered climb onto bricks. This "tentatively assign, then fix up with a heap" pattern also appears in course scheduling problems.
