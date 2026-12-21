# 1046. Last Stone Weight
note: Simulate with a max-heap — pop the two heaviest, push back their difference if it's non-zero, and repeat until at most one stone is left.
tags: Array, Heap (Priority Queue)

## Problem
You have stones with positive integer weights. Each turn, take the two **heaviest** stones, `x ≤ y`, and smash them together: if they're equal, both are destroyed; otherwise the lighter one is destroyed and the heavier one now weighs `y − x`. When at most one stone remains, return its weight, or 0 if none remain.

## Examples
**Example 1**
```text
Input:  stones = [2,7,4,1,8,1]
Output: 1
```
8 and 7 → 1; then 4 and 2 → 2; then 2 and 1 → 1; then 1 and 1 → both gone; the last stone weighs 1.

**Example 2**
```text
Input:  stones = [1]
Output: 1
```

**Example 3**
```text
Input:  stones = [3,3]
Output: 0
```

## Constraints
- 1 ≤ stones.length ≤ 30
- 1 ≤ stones[i] ≤ 1000

## Hint 1
Each turn you need the two largest items, and then you insert a new item. Re-sorting every turn works for 30 stones, but what structure is built for this?

## Hint 2
A max-heap: pop twice, maybe push once.

## Hint 3
C#, Java and Python heaps are min-heaps by default; reverse the comparer or store negated weights.

## Starter
```csharp
public class Solution {
    public int LastStoneWeight(int[] stones) {
        
    }
}
```

```java
class Solution {
    public int lastStoneWeight(int[] stones) {
        
    }
}
```

```python
class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {

    }
};
```

## Tests
- `Solution().lastStoneWeight([2, 7, 4, 1, 8, 1])` => `1`
- `Solution().lastStoneWeight([1])` => `1`
- `Solution().lastStoneWeight([3, 3])` => `0`
- `Solution().lastStoneWeight([10, 4, 2, 10])` => `2`

## Understanding
It's a pure simulation; the only question is how to find the two heaviest stones quickly each round. Each round removes at least one stone, so there are at most n rounds.

## Approach 1: Sort every round
```csharp
public class Solution {
    public int LastStoneWeight(int[] stones) {
        var list = new List<int>(stones);
        while (list.Count > 1) {
            list.Sort();
            int y = list[^1], x = list[^2];
            list.RemoveRange(list.Count - 2, 2);
            if (y != x) list.Add(y - x);
        }
        return list.Count == 0 ? 0 : list[0];
    }
}
```

```java
class Solution {
    public int lastStoneWeight(int[] stones) {
        List<Integer> list = new ArrayList<>();
        for (int s : stones) list.add(s);
        while (list.size() > 1) {
            Collections.sort(list);
            int y = list.remove(list.size() - 1), x = list.remove(list.size() - 1);
            if (y != x) list.add(y - x);
        }
        return list.isEmpty() ? 0 : list.get(0);
    }
}
```

```python
class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        s = list(stones)
        while len(s) > 1:
            s.sort()
            y, x = s.pop(), s.pop()
            if y != x:
                s.append(y - x)
        return s[0] if s else 0
```

```cpp
class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {
        vector<int> list = stones;
        while (list.size() > 1) {
            sort(list.begin(), list.end());
            int y = list.back(); list.pop_back();
            int x = list.back(); list.pop_back();
            if (y != x) list.push_back(y - x);
        }
        return list.empty() ? 0 : list[0];
    }
};
```

### Complexity
- **Time:** O(n² log n)
- **Space:** O(n)

## Approach 2: Max-heap
### Algorithm
1. Put all weights in a max-heap.
2. While at least two remain: pop `y`, pop `x`; if `y > x`, push `y − x`.
3. Return the remaining weight, or 0.

```csharp
public class Solution {
    public int LastStoneWeight(int[] stones) {
        var pq = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
        foreach (int s in stones) pq.Enqueue(s, s);
        while (pq.Count > 1) {
            int y = pq.Dequeue(), x = pq.Dequeue();
            if (y != x) pq.Enqueue(y - x, y - x);
        }
        return pq.Count == 0 ? 0 : pq.Peek();
    }
}
```

```java
class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int s : stones) pq.offer(s);
        while (pq.size() > 1) {
            int y = pq.poll(), x = pq.poll();
            if (y != x) pq.offer(y - x);
        }
        return pq.isEmpty() ? 0 : pq.peek();
    }
}
```

```python
class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        h = [-s for s in stones]
        heapq.heapify(h)
        while len(h) > 1:
            y, x = -heapq.heappop(h), -heapq.heappop(h)
            if y != x:
                heapq.heappush(h, -(y - x))
        return -h[0] if h else 0
```

```cpp
class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {
        priority_queue<int> pq(stones.begin(), stones.end());   // max-heap
        while (pq.size() > 1) {
            int y = pq.top(); pq.pop();
            int x = pq.top(); pq.pop();
            if (y != x) pq.push(y - x);
        }
        return pq.empty() ? 0 : pq.top();
    }
};
```

### Dry run — `[2,7,4,1,8,1]`
| pop y, x | push | heap after |
|----------|------|------------|
| 8, 7 | 1 | 4 2 1 1 1 |
| 4, 2 | 2 | 2 1 1 1 |
| 2, 1 | 1 | 1 1 1 |
| 1, 1 | — | 1 |

Result: **1**

### Complexity
- **Time:** O(n log n)
- **Space:** O(n)

## Explain
Give Approach 2 and mention how you get a max-heap in your language (reversed comparer or negated values). It's the simplest "repeatedly take the biggest" simulation; the same loop shape appears in *Reorganize String* and *Task Scheduler*.
