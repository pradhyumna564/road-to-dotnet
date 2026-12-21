# 881. Boats to Save People
note: Sort, then pair the heaviest remaining person with the lightest if they fit — the heaviest always takes a boat, so give them the best possible partner.
tags: Two Pointers, Greedy, Sorting

## Problem
`people[i]` is the weight of person `i`. Every boat can carry **at most two people** and at most `limit` total weight. Return the minimum number of boats needed to carry everyone.

Every single person weighs no more than `limit`, so an answer always exists.

## Examples
**Example 1**
```text
Input:  people = [2, 3], limit = 5
Output: 1
```
Both fit together: 2 + 3 = 5.

**Example 2**
```text
Input:  people = [4, 1, 3, 2], limit = 4
Output: 3
```
One way: (1, 3), (2) and (4). 4 can't share, and 2 can't pair with 3 or 4.

**Example 3**
```text
Input:  people = [5, 4, 3, 2], limit = 5
Output: 3
```
(5), (4) and (3, 2).

## Constraints
- 1 ≤ people.length ≤ 5 × 10^4
- 1 ≤ people[i] ≤ limit ≤ 3 × 10^4

## Hint 1
Think about the heaviest person. They need a boat no matter what. Who is the best partner to give them?

## Hint 2
The lightest person is the most likely to fit next to anyone. If even the lightest doesn't fit with the heaviest, nobody does.

## Hint 3
Sort. Put `l` on the lightest and `r` on the heaviest. Every step uses one boat: `r` always boards (`r--`), and `l` boards too (`l++`) only if `people[l] + people[r] <= limit`.

## Starter
```csharp
public class Solution {
    public int NumRescueBoats(int[] people, int limit) {
        
    }
}
```

```java
class Solution {
    public int numRescueBoats(int[] people, int limit) {
        
    }
}
```

```python
class Solution:
    def numRescueBoats(self, people: List[int], limit: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int numRescueBoats(vector<int>& people, int limit) {

    }
};
```

## Tests
- `Solution().numRescueBoats([2, 3], 5)` => `1`
- `Solution().numRescueBoats([4, 1, 3, 2], 4)` => `3`
- `Solution().numRescueBoats([5, 4, 3, 2], 5)` => `3`
- `Solution().numRescueBoats([3, 3, 3, 3], 6)` => `2`
- `Solution().numRescueBoats([1], 1)` => `1`

## Understanding
Each boat carries one or two people, so **boats = n − pairs**. Fewer boats means more pairs.

Why is "heaviest with lightest" safe? The heaviest person needs a boat no matter what. If they can share it with anyone, they can share it with the lightest person. Suppose some best answer pairs the heaviest with someone else, X. Swap X and the lightest between their boats. The heaviest + lightest still fits, and the lightest's old partner Y fits with X: Y weighs no more than the heaviest, and X fit with the heaviest. The pair count stays the same, so the greedy choice never loses. If even the lightest doesn't fit, the heaviest rides alone.

## Approach 1: Greedy with a sorted multiset
### Intuition
Process people heaviest first. For each one, find the heaviest remaining partner that still fits (largest weight ≤ `limit − w`) and remove them. It's correct, but it needs a sorted structure with deletion.

```csharp
public class Solution {
    public int NumRescueBoats(int[] people, int limit) {
        var count = new SortedDictionary<int, int>();
        foreach (int p in people) count[p] = count.GetValueOrDefault(p) + 1;
        int boats = 0;
        while (count.Count > 0) {
            int heavy = count.Keys.Last();
            Take(count, heavy);
            int partner = -1;
            foreach (int k in count.Keys) { if (k > limit - heavy) break; partner = k; }
            if (partner != -1) Take(count, partner);
            boats++;
        }
        return boats;
    }
    private static void Take(SortedDictionary<int, int> c, int k) { if (--c[k] == 0) c.Remove(k); }
}
```

```java
class Solution {
    public int numRescueBoats(int[] people, int limit) {
        TreeMap<Integer, Integer> count = new TreeMap<>();
        for (int p : people) count.merge(p, 1, Integer::sum);
        int boats = 0;
        while (!count.isEmpty()) {
            int heavy = count.lastKey();
            take(count, heavy);
            Integer partner = count.floorKey(limit - heavy);
            if (partner != null) take(count, partner);
            boats++;
        }
        return boats;
    }
    private void take(TreeMap<Integer, Integer> c, int k) { if (c.merge(k, -1, Integer::sum) == 0) c.remove(k); }
}
```

```python
class Solution:
    def numRescueBoats(self, people: List[int], limit: int) -> int:
        rest = sorted(people)
        boats = 0
        while rest:
            heavy = rest.pop()
            k = bisect.bisect_right(rest, limit - heavy) - 1
            if k >= 0:
                rest.pop(k)
            boats += 1
        return boats
```

```cpp
class Solution {
public:
    int numRescueBoats(vector<int>& people, int limit) {
        multiset<int> left(people.begin(), people.end());   // sorted, keeps duplicates
        int boats = 0;
        while (!left.empty()) {
            int heavy = *prev(left.end());
            left.erase(prev(left.end()));
            auto it = left.upper_bound(limit - heavy);      // first weight that is too heavy
            if (it != left.begin()) left.erase(prev(it));   // heaviest partner that still fits
            boats++;
        }
        return boats;
    }
};
```

### Complexity
- **Time:** O(n log n) in Java with `TreeMap`. The C# and Python versions are simpler but O(n²) in the worst case (linear scan or list `pop`).
- **Space:** O(n)

## Approach 2: Sort + two pointers
### Intuition
Use the lightest partner instead of the heaviest that fits. The *Understanding* section shows this gives just as many pairs, and then two pointers do all the work.

### Algorithm
1. Sort `people`. `l = 0`, `r = n − 1`, `boats = 0`.
2. While `l <= r`: if `people[l] + people[r] <= limit`, do `l++` (they share). Then always `r--` and `boats++`.

```csharp
public class Solution {
    public int NumRescueBoats(int[] people, int limit) {
        Array.Sort(people);
        int l = 0, r = people.Length - 1, boats = 0;
        while (l <= r) {
            if (people[l] + people[r] <= limit) l++;
            r--; boats++;
        }
        return boats;
    }
}
```

```java
class Solution {
    public int numRescueBoats(int[] people, int limit) {
        Arrays.sort(people);
        int l = 0, r = people.length - 1, boats = 0;
        while (l <= r) {
            if (people[l] + people[r] <= limit) l++;
            r--; boats++;
        }
        return boats;
    }
}
```

```python
class Solution:
    def numRescueBoats(self, people: List[int], limit: int) -> int:
        people.sort()
        l, r, boats = 0, len(people) - 1, 0
        while l <= r:
            if people[l] + people[r] <= limit:
                l += 1
            r -= 1
            boats += 1
        return boats
```

```cpp
class Solution {
public:
    int numRescueBoats(vector<int>& people, int limit) {
        sort(people.begin(), people.end());
        int l = 0, r = (int)people.size() - 1, boats = 0;
        while (l <= r) {
            if (people[l] + people[r] <= limit) l++;   // lightest rides along
            r--; boats++;                              // heaviest always leaves
        }
        return boats;
    }
};
```

### Dry run — sorted `people = [1, 2, 3, 4]`, `limit = 4`
| l | r | people[l] + people[r] | boat holds | boats |
|---|---|------------------------|------------|-------|
| 0 | 3 | 1 + 4 = 5 > 4 | (4) | 1 |
| 0 | 2 | 1 + 3 = 4 ✓ | (1, 3) | 2 |
| 1 | 1 | same person | (2) | 3 |

### Complexity
- **Time:** O(n log n) for the sort; the scan is O(n). Weights are at most 3 × 10^4, so a counting sort would make the whole thing O(n + limit).
- **Space:** O(1) extra (ignoring the sort).

## Explain
Approach 2 is optimal and short. In an interview, state the greedy argument out loud: the heaviest person always needs a boat, and the lightest person is the partner most likely to fit. The `l <= r` condition (not `<`) covers the last single person.
