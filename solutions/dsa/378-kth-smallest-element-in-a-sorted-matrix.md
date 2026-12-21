# 378. Kth Smallest Element in a Sorted Matrix
note: Each row is a sorted list — k-way merge them with a min-heap of (value, row, col), popping k times; or binary-search the value range and count entries ≤ mid.
tags: Array, Binary Search, Sorting, Heap (Priority Queue), Matrix

## Problem
You're given an `n × n` matrix where every row and every column is sorted in ascending order, and an integer `k`. Return the **k-th smallest** element of the whole matrix (counting duplicates). Aim for better than O(n²) memory.

## Examples
**Example 1**
```text
Input:  matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8
Output: 13
```
In sorted order: 1, 5, 9, 10, 11, 12, 13, 13, 15 — the 8th is 13.

**Example 2**
```text
Input:  matrix = [[-5]], k = 1
Output: -5
```

**Example 3**
```text
Input:  matrix = [[1,2],[1,3]], k = 2
Output: 1
```

## Constraints
- 1 ≤ n ≤ 300
- −10^9 ≤ matrix[i][j] ≤ 10^9
- Rows and columns are sorted ascending; 1 ≤ k ≤ n².

## Hint 1
Flattening and sorting works but uses O(n²) memory and ignores the sorting you were given.

## Hint 2
Each row is a sorted list. Finding the k-th smallest across n sorted lists is the merge step of *Merge k Sorted Lists*: keep each row's current smallest in a min-heap.

## Hint 3
Push `(matrix[r][0], r, 0)` for every row. Pop k − 1 times, each time pushing the next element of the same row; the next pop (or the top) is the answer.

## Starter
```csharp
public class Solution {
    public int KthSmallest(int[][] matrix, int k) {
        
    }
}
```

```java
class Solution {
    public int kthSmallest(int[][] matrix, int k) {
        
    }
}
```

```python
class Solution:
    def kthSmallest(self, matrix: List[List[int]], k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int kthSmallest(vector<vector<int>>& matrix, int k) {

    }
};
```

## Tests
- `Solution().kthSmallest([[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8)` => `13`
- `Solution().kthSmallest([[-5]], 1)` => `-5`
- `Solution().kthSmallest([[1, 2], [1, 3]], 2)` => `1`
- `Solution().kthSmallest([[1, 2], [3, 4]], 4)` => `4`
- `Solution().kthSmallest([[1, 3, 5], [6, 7, 12], [11, 14, 14]], 6)` => `11`

## Understanding
The matrix is not sorted as one list: 10 (row 1) is bigger than 9 (row 0) here, but 12 (row 2) is smaller than 13 (row 1). Only rows and columns are sorted, which is exactly n sorted lists to merge.

## Approach 1: Flatten and sort
```csharp
public class Solution {
    public int KthSmallest(int[][] matrix, int k) =>
        matrix.SelectMany(r => r).OrderBy(x => x).ElementAt(k - 1);
}
```

```java
class Solution {
    public int kthSmallest(int[][] matrix, int k) {
        int n = matrix.length;
        int[] all = new int[n * n];
        for (int i = 0; i < n; i++) System.arraycopy(matrix[i], 0, all, i * n, n);
        Arrays.sort(all);
        return all[k - 1];
    }
}
```

```python
class Solution:
    def kthSmallest(self, matrix: List[List[int]], k: int) -> int:
        return sorted(x for row in matrix for x in row)[k - 1]
```

```cpp
class Solution {
public:
    int kthSmallest(vector<vector<int>>& matrix, int k) {
        vector<int> all;
        for (auto& row : matrix) all.insert(all.end(), row.begin(), row.end());
        sort(all.begin(), all.end());
        return all[k - 1];
    }
};
```

### Complexity
- **Time:** O(n² log n)
- **Space:** O(n²)

## Approach 2: k-way merge with a min-heap
### Algorithm
1. Push `(matrix[r][0], r, 0)` for each row `r` (only the first `min(n, k)` rows can matter).
2. Repeat k − 1 times: pop `(v, r, c)`; if `c + 1 < n`, push `(matrix[r][c+1], r, c + 1)`.
3. Return the value at the top.

```csharp
public class Solution {
    public int KthSmallest(int[][] matrix, int k) {
        int n = matrix.Length;
        var pq = new PriorityQueue<(int r, int c), int>();
        for (int r = 0; r < Math.Min(n, k); r++) pq.Enqueue((r, 0), matrix[r][0]);
        for (int i = 0; i < k - 1; i++) {
            var (r, c) = pq.Dequeue();
            if (c + 1 < n) pq.Enqueue((r, c + 1), matrix[r][c + 1]);
        }
        var (rr, cc) = pq.Peek();
        return matrix[rr][cc];
    }
}
```

```java
class Solution {
    public int kthSmallest(int[][] matrix, int k) {
        int n = matrix.length;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        for (int r = 0; r < Math.min(n, k); r++) pq.offer(new int[]{matrix[r][0], r, 0});
        for (int i = 0; i < k - 1; i++) {
            int[] t = pq.poll();
            int r = t[1], c = t[2];
            if (c + 1 < n) pq.offer(new int[]{matrix[r][c + 1], r, c + 1});
        }
        return pq.peek()[0];
    }
}
```

```python
class Solution:
    def kthSmallest(self, matrix: List[List[int]], k: int) -> int:
        n = len(matrix)
        heap = [(matrix[r][0], r, 0) for r in range(min(n, k))]
        heapq.heapify(heap)
        for _ in range(k - 1):
            _, r, c = heapq.heappop(heap)
            if c + 1 < n:
                heapq.heappush(heap, (matrix[r][c + 1], r, c + 1))
        return heap[0][0]
```

```cpp
class Solution {
public:
    int kthSmallest(vector<vector<int>>& matrix, int k) {
        int n = matrix.size();
        // min-heap of {value, row, col}: the front of each row
        priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> pq;
        for (int r = 0; r < min(n, k); r++) pq.push({matrix[r][0], r, 0});
        for (int i = 0; i < k - 1; i++) {
            auto [v, r, c] = pq.top(); pq.pop();
            if (c + 1 < n) pq.push({matrix[r][c + 1], r, c + 1});
        }
        return get<0>(pq.top());
    }
};
```

### Dry run — `[[1,5,9],[10,11,13],[12,13,15]]`, k = 8
| pop # | popped | pushed next |
|-------|--------|-------------|
| 1 | 1 | 5 |
| 2 | 5 | 9 |
| 3 | 9 | — (row 0 done) |
| 4 | 10 | 11 |
| 5 | 11 | 13 |
| 6 | 12 | 13 |
| 7 | 13 | 15 |

The top is now **13** (the other 13).

### Complexity
- **Time:** O(n + k log n)
- **Space:** O(n)

## Explain
Give Approach 2 and connect it to *Merge k Sorted Lists*. The O(1)-extra-space alternative is a **binary search on the value**: for a candidate `mid`, count the entries ≤ mid in O(n) by walking from the bottom-left corner (move up when too big, right otherwise), and find the smallest `mid` with count ≥ k. That's O(n log(max − min)).
