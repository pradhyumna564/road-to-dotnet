# 73. Set Matrix Zeroes
note: Use the first row and first column as marker storage, with one extra flag for whether row 0 itself needs zeroing.

## Problem
If a cell of a matrix is 0, set its whole row and column to 0. Do it in place, ideally with O(1) extra space.

## Hint 1
Zeroing as you scan spreads zeros that weren't in the original. First record which rows/columns to clear, then clear them.

## Hint 2
Two boolean arrays (rows, cols) work with O(m + n) space. To get O(1), store those marks in row 0 and column 0 of the matrix itself.

## Hint 3
Row 0 and column 0 share cell [0][0], so keep a separate flag for "row 0 had a zero". Clear the inner cells first, then column 0, then row 0.

## Starter
```csharp
public class Solution {
    public void SetZeroes(int[][] matrix) {
        
    }
}
```

```java
class Solution {
    public void setZeroes(int[][] matrix) {
        
    }
}
```

```python
class Solution:
    def setZeroes(self, matrix: List[List[int]]) -> None:
        pass
```

```cpp
class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {

    }
};
```

## Solution
```csharp
public class Solution {
    public void SetZeroes(int[][] matrix) {
        int rows = matrix.Length, cols = matrix[0].Length;
        bool firstRowZero = matrix[0].Contains(0);
        for (int r = 1; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (matrix[r][c] == 0) { matrix[r][0] = 0; matrix[0][c] = 0; }
        for (int r = 1; r < rows; r++)
            for (int c = 1; c < cols; c++)
                if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        if (matrix[0][0] == 0) for (int r = 1; r < rows; r++) matrix[r][0] = 0;   // column 0
        if (firstRowZero) for (int c = 0; c < cols; c++) matrix[0][c] = 0;        // row 0
    }
}
```

```java
class Solution {
    public void setZeroes(int[][] matrix) {
        int rows = matrix.length, cols = matrix[0].length;
        boolean firstRowZero = false;
        for (int c = 0; c < cols; c++) if (matrix[0][c] == 0) firstRowZero = true;
        for (int r = 1; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (matrix[r][c] == 0) { matrix[r][0] = 0; matrix[0][c] = 0; }
        for (int r = 1; r < rows; r++)
            for (int c = 1; c < cols; c++)
                if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        if (matrix[0][0] == 0) for (int r = 1; r < rows; r++) matrix[r][0] = 0;
        if (firstRowZero) for (int c = 0; c < cols; c++) matrix[0][c] = 0;
    }
}
```

```python
class Solution:
    def setZeroes(self, matrix: List[List[int]]) -> None:
        rows, cols = len(matrix), len(matrix[0])
        first_row_zero = 0 in matrix[0]
        for r in range(1, rows):
            for c in range(cols):
                if matrix[r][c] == 0:
                    matrix[r][0] = matrix[0][c] = 0  # markers
        for r in range(1, rows):
            for c in range(1, cols):
                if matrix[r][0] == 0 or matrix[0][c] == 0:
                    matrix[r][c] = 0
        if matrix[0][0] == 0:
            for r in range(1, rows):
                matrix[r][0] = 0
        if first_row_zero:
            matrix[0] = [0] * cols
```

```cpp
class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        int rows = matrix.size(), cols = matrix[0].size();
        bool firstRowZero = false;
        for (int c = 0; c < cols; c++) if (matrix[0][c] == 0) firstRowZero = true;
        // use row 0 and column 0 as the markers
        for (int r = 1; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (matrix[r][c] == 0) { matrix[r][0] = 0; matrix[0][c] = 0; }
        for (int r = 1; r < rows; r++)
            for (int c = 1; c < cols; c++)
                if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        if (matrix[0][0] == 0) for (int r = 1; r < rows; r++) matrix[r][0] = 0;
        if (firstRowZero) for (int c = 0; c < cols; c++) matrix[0][c] = 0;
    }
};
```

## Explain
**Time** O(m · n), **space** O(1).
