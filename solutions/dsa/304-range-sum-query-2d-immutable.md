# 304. Range Sum Query 2D - Immutable
note: 2D prefix P[r+1][c+1] = sum of the rectangle from (0,0) to (r,c); any rectangle = P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1].
tags: Array, Design, Matrix, Prefix Sum

## Problem
Design a class `NumMatrix` that is built from a 2D integer grid `matrix` and answers many queries:

- `sumRegion(row1, col1, row2, col2)` returns the sum of every element inside the rectangle whose top-left corner is `(row1, col1)` and bottom-right corner is `(row2, col2)`, inclusive.

The matrix never changes, and every query must run in O(1).

## Examples
**Example 1**
```text
matrix = [[1, 2, 3],
          [4, 5, 6],
          [7, 8, 9]]

sumRegion(0, 0, 1, 1) → 12      (1 + 2 + 4 + 5)
sumRegion(1, 1, 2, 2) → 28      (5 + 6 + 8 + 9)
sumRegion(2, 0, 2, 2) → 24      (7 + 8 + 9)
```

## Constraints
- 1 ≤ rows, cols ≤ 200
- -10^4 ≤ matrix[i][j] ≤ 10^4
- 0 ≤ row1 ≤ row2 < rows, 0 ≤ col1 ≤ col2 < cols
- At most 10^4 calls to `sumRegion`.

## Hint 1
In 1D, `prefix[i]` held the sum of everything before `i`. What would the 2D version hold?

## Hint 2
Let `P[r][c]` = sum of the rectangle from `(0,0)` to `(r−1, c−1)`. Building it: the cell itself + the block above + the block to the left − the overlap (the corner that got counted twice).

## Hint 3
Query: the big rectangle up to `(r2, c2)`, minus the strip above `row1`, minus the strip left of `col1`, plus the top-left corner that was subtracted twice.

## Starter
```csharp
public class NumMatrix {

    public NumMatrix(int[][] matrix) {
        
    }

    public int SumRegion(int row1, int col1, int row2, int col2) {
        
    }
}
```

```java
class NumMatrix {

    public NumMatrix(int[][] matrix) {
        
    }

    public int sumRegion(int row1, int col1, int row2, int col2) {
        
    }
}
```

```python
class NumMatrix:
    def __init__(self, matrix: List[List[int]]):
        pass

    def sumRegion(self, row1: int, col1: int, row2: int, col2: int) -> int:
        pass
```

```cpp
class NumMatrix {
public:
    NumMatrix(vector<vector<int>>& matrix) {

    }
    int sumRegion(int row1, int col1, int row2, int col2) {

    }
};
```

## Tests
- `NumMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).sumRegion(0, 0, 1, 1)` => `12`
- `NumMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).sumRegion(1, 1, 2, 2)` => `28`
- `NumMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).sumRegion(2, 0, 2, 2)` => `24`
- `NumMatrix([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).sumRegion(0, 0, 2, 2)` => `45`
- `NumMatrix([[-3]]).sumRegion(0, 0, 0, 0)` => `-3`

## Understanding
This is 303 in two dimensions, and the only new idea is **inclusion–exclusion**. Draw it on paper once: the big rectangle, the two strips you remove, and the corner they share. The extra row and column of zeros in `P` remove every edge case, the same way the leading 0 did in 1D.

## Approach 1: Row prefix sums
### Intuition
Build a 1D prefix array for each row. A query then adds up one row segment per row, which is O(rows).

```csharp
public class NumMatrix {
    private readonly int[][] rowPrefix;
    public NumMatrix(int[][] matrix) {
        rowPrefix = new int[matrix.Length][];
        for (int r = 0; r < matrix.Length; r++) {
            rowPrefix[r] = new int[matrix[r].Length + 1];
            for (int c = 0; c < matrix[r].Length; c++) rowPrefix[r][c + 1] = rowPrefix[r][c] + matrix[r][c];
        }
    }
    public int SumRegion(int row1, int col1, int row2, int col2) {
        int s = 0;
        for (int r = row1; r <= row2; r++) s += rowPrefix[r][col2 + 1] - rowPrefix[r][col1];
        return s;
    }
}
```

```java
class NumMatrix {
    private final int[][] rowPrefix;
    public NumMatrix(int[][] matrix) {
        rowPrefix = new int[matrix.length][];
        for (int r = 0; r < matrix.length; r++) {
            rowPrefix[r] = new int[matrix[r].length + 1];
            for (int c = 0; c < matrix[r].length; c++) rowPrefix[r][c + 1] = rowPrefix[r][c] + matrix[r][c];
        }
    }
    public int sumRegion(int row1, int col1, int row2, int col2) {
        int s = 0;
        for (int r = row1; r <= row2; r++) s += rowPrefix[r][col2 + 1] - rowPrefix[r][col1];
        return s;
    }
}
```

```python
class NumMatrix:
    def __init__(self, matrix: List[List[int]]):
        self.rows = [list(itertools.accumulate(row, initial=0)) for row in matrix]

    def sumRegion(self, row1: int, col1: int, row2: int, col2: int) -> int:
        return sum(self.rows[r][col2 + 1] - self.rows[r][col1] for r in range(row1, row2 + 1))
```

```cpp
class NumMatrix {
    vector<vector<int>> rowPrefix;
public:
    NumMatrix(vector<vector<int>>& matrix) {
        for (auto& row : matrix) {
            vector<int> p(row.size() + 1, 0);
            for (size_t c = 0; c < row.size(); c++) p[c + 1] = p[c] + row[c];
            rowPrefix.push_back(p);
        }
    }
    int sumRegion(int row1, int col1, int row2, int col2) {
        int s = 0;
        for (int r = row1; r <= row2; r++) s += rowPrefix[r][col2 + 1] - rowPrefix[r][col1];
        return s;
    }
};
```

### Complexity
- **Time:** O(R·C) to build, O(R) per query.
- **Space:** O(R·C)

## Approach 2: 2D prefix sums
### Intuition
`P[r+1][c+1]` = the sum of the rectangle from `(0,0)` to `(r,c)`. To build it, take the cell, add the block above and the block to the left, and subtract their overlap. To query, take the big block, remove the strip above and the strip to the left, and add back the corner removed twice.

### Algorithm
1. `P` is `(R+1) × (C+1)` of zeros. `P[r+1][c+1] = m[r][c] + P[r][c+1] + P[r+1][c] − P[r][c]`.
2. `sumRegion = P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1]`.

```csharp
public class NumMatrix {
    private readonly int[,] P;
    public NumMatrix(int[][] matrix) {
        int R = matrix.Length, C = matrix[0].Length;
        P = new int[R + 1, C + 1];
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                P[r + 1, c + 1] = matrix[r][c] + P[r, c + 1] + P[r + 1, c] - P[r, c];
    }
    public int SumRegion(int row1, int col1, int row2, int col2) =>
        P[row2 + 1, col2 + 1] - P[row1, col2 + 1] - P[row2 + 1, col1] + P[row1, col1];
}
```

```java
class NumMatrix {
    private final int[][] P;
    public NumMatrix(int[][] matrix) {
        int R = matrix.length, C = matrix[0].length;
        P = new int[R + 1][C + 1];
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
    }
    public int sumRegion(int row1, int col1, int row2, int col2) {
        return P[row2 + 1][col2 + 1] - P[row1][col2 + 1] - P[row2 + 1][col1] + P[row1][col1];
    }
}
```

```python
class NumMatrix:
    def __init__(self, matrix: List[List[int]]):
        R, C = len(matrix), len(matrix[0])
        self.P = P = [[0] * (C + 1) for _ in range(R + 1)]
        for r in range(R):
            for c in range(C):
                P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]

    def sumRegion(self, row1: int, col1: int, row2: int, col2: int) -> int:
        P = self.P
        return P[row2 + 1][col2 + 1] - P[row1][col2 + 1] - P[row2 + 1][col1] + P[row1][col1]
```

```cpp
class NumMatrix {
    vector<vector<int>> P;                         // P[r][c] = sum of the r x c top-left block
public:
    NumMatrix(vector<vector<int>>& matrix) {
        int R = matrix.size(), C = matrix[0].size();
        P.assign(R + 1, vector<int>(C + 1, 0));
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
    }
    int sumRegion(int row1, int col1, int row2, int col2) {
        return P[row2 + 1][col2 + 1] - P[row1][col2 + 1] - P[row2 + 1][col1] + P[row1][col1];
    }
};
```

### Dry run — the 3 × 3 example
| P | c=0 | 1 | 2 | 3 |
|---|-----|---|---|---|
| r=0 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 3 | 6 |
| 2 | 0 | 5 | 12 | 21 |
| 3 | 0 | 12 | 27 | 45 |

`sumRegion(1,1,2,2)` = P[3][3] − P[1][3] − P[3][1] + P[1][1] = 45 − 6 − 12 + 1 = **28** ✓

### Complexity
- **Time:** O(R·C) to build, O(1) per query.
- **Space:** O(R·C)

## Explain
Approach 2 meets the O(1) requirement. Getting the inclusion–exclusion signs right is the whole difficulty: build with "+ above + left − corner", and query with "− top strip − left strip + corner". This structure is known as a *summed-area table*, and image processing uses it for fast box blurs.
