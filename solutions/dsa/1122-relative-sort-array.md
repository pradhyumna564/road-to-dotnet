# 1122. Relative Sort Array
note: Rank each value by its position in arr2 (unknown values rank after all of them, by value) and sort by that key — or count values 0..1000 and emit in arr2's order, then the rest.
tags: Array, Hash Table, Sorting, Counting Sort

## Problem
You're given `arr1` and `arr2`. The values in `arr2` are distinct, and each one also appears in `arr1`. Reorder `arr1` so that values from `arr2` come first, in the order they appear in `arr2` (with repeats kept together). Values not in `arr2` go at the end in ascending order. Return the result.

## Examples
**Example 1**
```text
Input:  arr1 = [2,3,1,3,2,4,6,7,9,2,19], arr2 = [2,1,4,3,9,6]
Output: [2,2,2,1,4,3,3,9,6,7,19]
```
7 and 19 are not in arr2, so they go last, ascending.

**Example 2**
```text
Input:  arr1 = [28,6,22,8,44,17], arr2 = [22,28,8,6]
Output: [22,28,8,6,17,44]
```

## Constraints
- 1 ≤ arr1.length, arr2.length ≤ 1000
- 0 ≤ values ≤ 1000
- arr2's values are distinct and all appear in arr1.

## Hint 1
This is a sort with a custom ordering rule. What's the "key" of each value?

## Hint 2
For a value in arr2, the key is its index in arr2. Values not in arr2 should come after all of those, ordered by their own value.

## Hint 3
Since values are 0..1000, you can count each value, output arr2's values `count` times each (zeroing their counts), then sweep 0..1000 for the rest.

## Starter
```csharp
public class Solution {
    public int[] RelativeSortArray(int[] arr1, int[] arr2) {
        
    }
}
```

```java
class Solution {
    public int[] relativeSortArray(int[] arr1, int[] arr2) {
        
    }
}
```

```python
class Solution:
    def relativeSortArray(self, arr1: List[int], arr2: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> relativeSortArray(vector<int>& arr1, vector<int>& arr2) {

    }
};
```

## Tests
- `Solution().relativeSortArray([2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6])` => `[2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19]`
- `Solution().relativeSortArray([28, 6, 22, 8, 44, 17], [22, 28, 8, 6])` => `[22, 28, 8, 6, 17, 44]`
- `Solution().relativeSortArray([5, 3, 5], [5])` => `[5, 5, 3]`
- `Solution().relativeSortArray([1, 0, 2], [2, 0, 1])` => `[2, 0, 1]`

## Understanding
The ordering mixes two rules: arr2's order for known values, then numeric order for the rest. A clean way to express that is a **composite key**: `(rank, value)` where `rank = index in arr2`, or `len(arr2)` for unknown values. Sorting by the pair handles both rules at once.

## Approach 1: Sort with a rank key
```csharp
public class Solution {
    public int[] RelativeSortArray(int[] arr1, int[] arr2) {
        var rank = new Dictionary<int, int>();
        for (int i = 0; i < arr2.Length; i++) rank[arr2[i]] = i;
        int Key(int x) => rank.TryGetValue(x, out int r) ? r : arr2.Length;
        return arr1.OrderBy(Key).ThenBy(x => x).ToArray();
    }
}
```

```java
class Solution {
    public int[] relativeSortArray(int[] arr1, int[] arr2) {
        Map<Integer, Integer> rank = new HashMap<>();
        for (int i = 0; i < arr2.length; i++) rank.put(arr2[i], i);
        int big = arr2.length;
        return Arrays.stream(arr1).boxed()
            .sorted(Comparator.<Integer>comparingInt(x -> rank.getOrDefault(x, big)).thenComparingInt(x -> x))
            .mapToInt(Integer::intValue).toArray();
    }
}
```

```python
class Solution:
    def relativeSortArray(self, arr1: List[int], arr2: List[int]) -> List[int]:
        rank = {v: i for i, v in enumerate(arr2)}
        return sorted(arr1, key=lambda x: (rank.get(x, len(arr2)), x))
```

```cpp
class Solution {
public:
    vector<int> relativeSortArray(vector<int>& arr1, vector<int>& arr2) {
        unordered_map<int, int> rank;
        for (int i = 0; i < (int)arr2.size(); i++) rank[arr2[i]] = i;
        int big = arr2.size();
        auto key = [&](int x) { auto it = rank.find(x); return make_pair(it == rank.end() ? big : it->second, x); };
        vector<int> res = arr1;
        sort(res.begin(), res.end(), [&](int a, int b) { return key(a) < key(b); });
        return res;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n + m)

## Approach 2: Counting
### Algorithm
1. `count[v]++` for every value of arr1 (values are 0..1000).
2. For each `v` in arr2: output `v` `count[v]` times, then set `count[v] = 0`.
3. For `v` from 0 to 1000: output `v` `count[v]` times.

```csharp
public class Solution {
    public int[] RelativeSortArray(int[] arr1, int[] arr2) {
        var count = new int[1001];
        foreach (int x in arr1) count[x]++;
        var res = new int[arr1.Length];
        int k = 0;
        foreach (int v in arr2) { while (count[v]-- > 0) res[k++] = v; count[v] = 0; }
        for (int v = 0; v <= 1000; v++) while (count[v]-- > 0) res[k++] = v;
        return res;
    }
}
```

```java
class Solution {
    public int[] relativeSortArray(int[] arr1, int[] arr2) {
        int[] count = new int[1001];
        for (int x : arr1) count[x]++;
        int[] res = new int[arr1.length];
        int k = 0;
        for (int v : arr2) { while (count[v]-- > 0) res[k++] = v; count[v] = 0; }
        for (int v = 0; v <= 1000; v++) while (count[v]-- > 0) res[k++] = v;
        return res;
    }
}
```

```python
class Solution:
    def relativeSortArray(self, arr1: List[int], arr2: List[int]) -> List[int]:
        count = [0] * 1001
        for x in arr1:
            count[x] += 1
        res = []
        for v in arr2:
            res += [v] * count[v]
            count[v] = 0
        for v in range(1001):
            res += [v] * count[v]
        return res
```

```cpp
class Solution {
public:
    vector<int> relativeSortArray(vector<int>& arr1, vector<int>& arr2) {
        vector<int> count(1001, 0);
        for (int x : arr1) count[x]++;
        vector<int> res;
        for (int v : arr2) { while (count[v]-- > 0) res.push_back(v); count[v] = 0; }
        for (int v = 0; v <= 1000; v++) while (count[v]-- > 0) res.push_back(v);
        return res;
    }
};
```

### Dry run — `arr1 = [5,3,5]`, `arr2 = [5]`
| step | output |
|------|--------|
| counts | 3→1, 5→2 |
| arr2's 5 | 5 5 (count[5] = 0) |
| sweep 0..1000 | 3 → **[5, 5, 3]** |

### Complexity
- **Time:** O(n + m + 1001)
- **Space:** O(1001)

## Explain
Approach 1 shows the general technique (a composite sort key), which works for any value range. Approach 2 uses the 0..1000 constraint for linear time. Mention that the `count[v]--` loop leaves `count[v]` at −1, which is why it's reset to 0 before the final sweep.
