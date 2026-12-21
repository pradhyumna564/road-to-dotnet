# 274. H-Index
note: Sort citations descending; h is the last position i (1-based) where the i-th paper still has ≥ i citations — or bucket-count citations capped at n for O(n).
tags: Array, Sorting, Counting Sort

## Problem
`citations[i]` is the number of citations of a researcher's i-th paper. Their **h-index** is the largest `h` such that they have at least `h` papers with at least `h` citations each. Return it.

## Examples
**Example 1**
```text
Input:  citations = [3,0,6,1,5]
Output: 3
```
Three papers (3, 6, 5) have at least 3 citations, but there aren't four papers with at least 4.

**Example 2**
```text
Input:  citations = [1,3,1]
Output: 1
```

**Example 3**
```text
Input:  citations = [0]
Output: 0
```

## Constraints
- 1 ≤ n ≤ 5000
- 0 ≤ citations[i] ≤ 1000

## Hint 1
The answer is between 0 and n. For a candidate h you could count the papers with ≥ h citations, but there's a faster way.

## Hint 2
Sort the citations in descending order. If the i-th paper (1-based) has at least i citations, then the top i papers all do.

## Hint 3
For O(n): an h-index can't exceed n, so put each paper into a bucket `min(c, n)`. Walk buckets from n down, accumulating counts; the first h where the total reaches h is the answer.

## Starter
```csharp
public class Solution {
    public int HIndex(int[] citations) {
        
    }
}
```

```java
class Solution {
    public int hIndex(int[] citations) {
        
    }
}
```

```python
class Solution:
    def hIndex(self, citations: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int hIndex(vector<int>& citations) {

    }
};
```

## Tests
- `Solution().hIndex([3, 0, 6, 1, 5])` => `3`
- `Solution().hIndex([1, 3, 1])` => `1`
- `Solution().hIndex([0])` => `0`
- `Solution().hIndex([100])` => `1`
- `Solution().hIndex([0, 0, 0])` => `0`
- `Solution().hIndex([4, 4, 4, 4])` => `4`

## Understanding
The definition reads awkwardly, but in a descending sort it's simple: line the papers up from most cited, and h is how far you can go while "paper number i has at least i citations" stays true. Values above n don't matter beyond counting as "at least n", which is what makes the bucket version work.

## Approach 1: Sort descending
### Algorithm
1. Sort ascending; then the i-th most cited paper is `citations[n − i]`.
2. `h = 0`; while `h < n` and `citations[n − 1 − h] > h`: `h++`.
3. Return `h`.

```csharp
public class Solution {
    public int HIndex(int[] citations) {
        Array.Sort(citations);
        int n = citations.Length, h = 0;
        while (h < n && citations[n - 1 - h] > h) h++;
        return h;
    }
}
```

```java
class Solution {
    public int hIndex(int[] citations) {
        Arrays.sort(citations);
        int n = citations.length, h = 0;
        while (h < n && citations[n - 1 - h] > h) h++;
        return h;
    }
}
```

```python
class Solution:
    def hIndex(self, citations: List[int]) -> int:
        c = sorted(citations, reverse=True)
        h = 0
        while h < len(c) and c[h] > h:
            h += 1
        return h
```

```cpp
class Solution {
public:
    int hIndex(vector<int>& citations) {
        sort(citations.begin(), citations.end());
        int n = citations.size(), h = 0;
        while (h < n && citations[n - 1 - h] > h) h++;
        return h;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(1) to O(n), depending on the sort.

## Approach 2: Bucket counting
### Algorithm
1. `bucket[min(c, n)]++` for each paper (size n + 1).
2. `papers = 0`; for `h` from n down to 0: `papers += bucket[h]`; if `papers ≥ h`, return `h`.

```csharp
public class Solution {
    public int HIndex(int[] citations) {
        int n = citations.Length;
        var bucket = new int[n + 1];
        foreach (int c in citations) bucket[Math.Min(c, n)]++;
        int papers = 0;
        for (int h = n; h >= 0; h--) {
            papers += bucket[h];
            if (papers >= h) return h;
        }
        return 0;
    }
}
```

```java
class Solution {
    public int hIndex(int[] citations) {
        int n = citations.length;
        int[] bucket = new int[n + 1];
        for (int c : citations) bucket[Math.min(c, n)]++;
        int papers = 0;
        for (int h = n; h >= 0; h--) {
            papers += bucket[h];
            if (papers >= h) return h;
        }
        return 0;
    }
}
```

```python
class Solution:
    def hIndex(self, citations: List[int]) -> int:
        n = len(citations)
        bucket = [0] * (n + 1)
        for c in citations:
            bucket[min(c, n)] += 1
        papers = 0
        for h in range(n, -1, -1):
            papers += bucket[h]
            if papers >= h:
                return h
        return 0
```

```cpp
class Solution {
public:
    int hIndex(vector<int>& citations) {
        int n = citations.size();
        vector<int> bucket(n + 1, 0);              // counts above n go in bucket n
        for (int c : citations) bucket[min(c, n)]++;
        int papers = 0;
        for (int h = n; h >= 0; h--) {
            papers += bucket[h];
            if (papers >= h) return h;
        }
        return 0;
    }
};
```

### Dry run — `[3,0,6,1,5]`, n = 5
buckets: 0→1, 1→1, 3→1, 5→2 (the 6 is capped at 5)

| h | bucket[h] | papers with ≥ h | papers ≥ h? |
|---|-----------|-----------------|-------------|
| 5 | 2 | 2 | no |
| 4 | 0 | 2 | no |
| 3 | 1 | 3 | yes → **3** |

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Explain
Give the sort version first; it's the clearest. Then improve it to the bucket version by noting that h ≤ n, so larger citation counts can be capped at n. The follow-up *H-Index II* (problem 275) gives the citations already sorted, and is solved with a binary search.
