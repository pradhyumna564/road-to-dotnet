# 1074. Number of Submatrices That Sum to Target
note: Fix a top row and a bottom row, collapse the columns between them into one array of column sums, and run "Subarray Sum Equals K" on it — O(R² · C).
tags: Array, Hash Table, Matrix, Prefix Sum

## Problem
Given a 2D integer grid `matrix` and an integer `target`, return how many non-empty **submatrices** (rectangles of adjacent cells) have elements that add up to exactly `target`.

Two submatrices count as different if their positions differ, even when they contain the same values.

## Examples
**Example 1**
```text
Input:  matrix = [[0, 1, 0],
                  [1, 1, 1],
                  [0, 1, 0]], target = 0
Output: 4
```
The four single cells containing 0.

**Example 2**
```text
Input:  matrix = [[1, -1],
                  [-1, 1]], target = 0
Output: 5
```
Two 1 × 2 rows, two 2 × 1 columns, and the whole 2 × 2 grid.

**Example 3**
```text
Input:  matrix = [[904]], target = 0
Output: 0
```

## Constraints
- 1 ≤ rows, cols ≤ 100
- -1000 ≤ matrix[i][j] ≤ 1000
- -10^8 ≤ target ≤ 10^8

## Hint 1
In 1D, *Subarray Sum Equals K* counts subarrays with a given sum in O(n). Can you reduce the 2D problem to many 1D problems?

## Hint 2
Choose the top row `r1` and bottom row `r2` of the rectangle. Every rectangle spanning exactly those rows is a contiguous run of **columns**.

## Hint 3
For a fixed `(r1, r2)`, let `colSum[c]` = sum of column `c` from `r1` to `r2`. Count the subarrays of `colSum` that sum to `target` with prefix sum + hash map. Extend `r2` one row at a time, adding the new row into `colSum`.

## Starter
```csharp
public class Solution {
    public int NumSubmatrixSumTarget(int[][] matrix, int target) {
        
    }
}
```

```java
class Solution {
    public int numSubmatrixSumTarget(int[][] matrix, int target) {
        
    }
}
```

```python
class Solution:
    def numSubmatrixSumTarget(self, matrix: List[List[int]], target: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int numSubmatrixSumTarget(vector<vector<int>>& matrix, int target) {

    }
};
```

## Tests
- `Solution().numSubmatrixSumTarget([[0, 1, 0], [1, 1, 1], [0, 1, 0]], 0)` => `4`
- `Solution().numSubmatrixSumTarget([[1, -1], [-1, 1]], 0)` => `5`
- `Solution().numSubmatrixSumTarget([[904]], 0)` => `0`
- `Solution().numSubmatrixSumTarget([[1, 2], [3, 4]], 3)` => `2`

## Understanding
There are O(R² · C²) rectangles. Even with an O(1) sum for each (the 2D prefix from 304), checking them all is 10^8 operations for a 100 × 100 grid. The breakthrough is to fix **two** of the four edges (the rows) and solve the remaining 1D problem in linear time. This "reduce a dimension, then reuse a 1D algorithm" move also appears in *Maximal Rectangle* and maximum-sum-submatrix problems.

## Approach 1: 2D prefix + every rectangle
### Intuition
Build the 2D prefix table, then enumerate every `(r1, c1, r2, c2)` and test its sum in O(1).

```csharp
public class Solution {
    public int NumSubmatrixSumTarget(int[][] matrix, int target) {
        int R = matrix.Length, C = matrix[0].Length, count = 0;
        var P = new int[R + 1, C + 1];
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                P[r + 1, c + 1] = matrix[r][c] + P[r, c + 1] + P[r + 1, c] - P[r, c];
        for (int r1 = 0; r1 < R; r1++)
            for (int r2 = r1; r2 < R; r2++)
                for (int c1 = 0; c1 < C; c1++)
                    for (int c2 = c1; c2 < C; c2++)
                        if (P[r2 + 1, c2 + 1] - P[r1, c2 + 1] - P[r2 + 1, c1] + P[r1, c1] == target) count++;
        return count;
    }
}
```

```java
class Solution {
    public int numSubmatrixSumTarget(int[][] matrix, int target) {
        int R = matrix.length, C = matrix[0].length, count = 0;
        int[][] P = new int[R + 1][C + 1];
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
        for (int r1 = 0; r1 < R; r1++)
            for (int r2 = r1; r2 < R; r2++)
                for (int c1 = 0; c1 < C; c1++)
                    for (int c2 = c1; c2 < C; c2++)
                        if (P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1] == target) count++;
        return count;
    }
}
```

```python
class Solution:
    def numSubmatrixSumTarget(self, matrix: List[List[int]], target: int) -> int:
        R, C = len(matrix), len(matrix[0])
        P = [[0] * (C + 1) for _ in range(R + 1)]
        for r in range(R):
            for c in range(C):
                P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]
        count = 0
        for r1 in range(R):
            for r2 in range(r1, R):
                for c1 in range(C):
                    for c2 in range(c1, C):
                        if P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1] == target:
                            count += 1
        return count
```

```cpp
class Solution {
public:
    int numSubmatrixSumTarget(vector<vector<int>>& matrix, int target) {
        int R = matrix.size(), C = matrix[0].size(), count = 0;
        vector<vector<int>> P(R + 1, vector<int>(C + 1, 0));
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
        for (int r1 = 0; r1 < R; r1++)
            for (int r2 = r1; r2 < R; r2++)
                for (int c1 = 0; c1 < C; c1++)
                    for (int c2 = c1; c2 < C; c2++)
                        if (P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1] == target) count++;
        return count;
    }
};
```

### Complexity
- **Time:** O(R² · C²) — about 2.5 × 10^7 rectangles for 100 × 100. It passes in C#/Java but is slow in Python.
- **Space:** O(R · C)

## Approach 2: Fix two rows, then 1D subarray-sum count
### Intuition
For a fixed top row `r1`, grow the bottom row `r2` downward while keeping `colSum[c]` = the sum of column `c` over rows `r1..r2`. A rectangle between these rows is a run of columns `c1..c2`, and its sum is `colSum[c1] + … + colSum[c2]`. Counting the runs that add up to `target` is exactly *Subarray Sum Equals K* on `colSum`: a running sum plus a hash map of prefix counts.

### Algorithm
1. For each `r1`: `colSum = [0] * C`.
2. For each `r2 ≥ r1`: add row `r2` into `colSum`; then count the subarrays of `colSum` with sum `target` (map seeded `{0: 1}`) and add that to the answer.

```csharp
public class Solution {
    public int NumSubmatrixSumTarget(int[][] matrix, int target) {
        int R = matrix.Length, C = matrix[0].Length, count = 0;
        for (int r1 = 0; r1 < R; r1++) {
            var colSum = new int[C];
            for (int r2 = r1; r2 < R; r2++) {
                for (int c = 0; c < C; c++) colSum[c] += matrix[r2][c];
                var seen = new Dictionary<int, int> { [0] = 1 };
                int s = 0;
                foreach (int x in colSum) {
                    s += x;
                    count += seen.GetValueOrDefault(s - target);
                    seen[s] = seen.GetValueOrDefault(s) + 1;
                }
            }
        }
        return count;
    }
}
```

```java
class Solution {
    public int numSubmatrixSumTarget(int[][] matrix, int target) {
        int R = matrix.length, C = matrix[0].length, count = 0;
        for (int r1 = 0; r1 < R; r1++) {
            int[] colSum = new int[C];
            for (int r2 = r1; r2 < R; r2++) {
                for (int c = 0; c < C; c++) colSum[c] += matrix[r2][c];
                Map<Integer, Integer> seen = new HashMap<>();
                seen.put(0, 1);
                int s = 0;
                for (int x : colSum) {
                    s += x;
                    count += seen.getOrDefault(s - target, 0);
                    seen.merge(s, 1, Integer::sum);
                }
            }
        }
        return count;
    }
}
```

```python
class Solution:
    def numSubmatrixSumTarget(self, matrix: List[List[int]], target: int) -> int:
        R, C = len(matrix), len(matrix[0])
        count = 0
        for r1 in range(R):
            col_sum = [0] * C
            for r2 in range(r1, R):
                for c in range(C):
                    col_sum[c] += matrix[r2][c]
                seen = Counter({0: 1})
                s = 0
                for x in col_sum:
                    s += x
                    count += seen[s - target]
                    seen[s] += 1
        return count
```

```cpp
class Solution {
public:
    int numSubmatrixSumTarget(vector<vector<int>>& matrix, int target) {
        int R = matrix.size(), C = matrix[0].size(), count = 0;
        for (int r1 = 0; r1 < R; r1++) {
            vector<int> colSum(C, 0);              // column sums of rows r1..r2
            for (int r2 = r1; r2 < R; r2++) {
                for (int c = 0; c < C; c++) colSum[c] += matrix[r2][c];
                unordered_map<int, int> seen{{0, 1}};
                int s = 0;
                for (int x : colSum) {             // 1D "subarray sum equals k"
                    s += x;
                    auto it = seen.find(s - target);
                    if (it != seen.end()) count += it->second;
                    seen[s]++;
                }
            }
        }
        return count;
    }
};
```

### Dry run — `matrix = [[1, -1], [-1, 1]]`, `target = 0`
| rows | colSum | 1D count of sum 0 | total |
|------|--------|-------------------|-------|
| 0..0 | [1, −1] | 1 ([1, −1]) | 1 |
| 0..1 | [0, 0] | 3 ([0], [0], [0, 0]) | 4 |
| 1..1 | [−1, 1] | 1 | **5** |

### Complexity
- **Time:** O(R² · C) — about 10^6 for 100 × 100. If R > C, transpose first so the squared dimension is the smaller one.
- **Space:** O(C)

## Explain
Approach 2 is the intended Hard solution. It's three earlier ideas stacked: running column sums (prefix sums along the rows), the 1D subarray-sum count (560), and fixing a pair of boundaries to cut a dimension. Being able to name those building blocks matters more in the interview than memorising the code.
