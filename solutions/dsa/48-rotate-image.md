# 48. Rotate Image
note: Rotating 90° clockwise = transpose (swap across the main diagonal) + reverse each row.

## Problem
Rotate an n×n matrix 90 degrees clockwise, in place.

## Hint 1
Moving each element straight to its final spot needs careful 4-way swaps. Can two simpler transformations combine into a rotation?

## Hint 2
Transposing (swap m[i][j] with m[j][i]) turns rows into columns.

## Hint 3
After transposing, reversing every row gives the clockwise rotation. (Reversing the row order instead would give anticlockwise.)

## Starter
```csharp
public class Solution {
    public void Rotate(int[][] matrix) {
        
    }
}
```

```java
class Solution {
    public void rotate(int[][] matrix) {
        
    }
}
```

```python
class Solution:
    def rotate(self, matrix: List[List[int]]) -> None:
        pass
```

```cpp
class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {

    }
};
```

## Solution
```csharp
public class Solution {
    public void Rotate(int[][] matrix) {
        int n = matrix.Length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                (matrix[i][j], matrix[j][i]) = (matrix[j][i], matrix[i][j]);   // transpose
        foreach (var row in matrix) Array.Reverse(row);
    }
}
```

```java
class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) {
                int t = matrix[i][j]; matrix[i][j] = matrix[j][i]; matrix[j][i] = t;
            }
        for (int[] row : matrix)
            for (int l = 0, r = n - 1; l < r; l++, r--) {
                int t = row[l]; row[l] = row[r]; row[r] = t;
            }
    }
}
```

```python
class Solution:
    def rotate(self, matrix: List[List[int]]) -> None:
        n = len(matrix)
        for i in range(n):
            for j in range(i + 1, n):
                matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]  # transpose
        for row in matrix:
            row.reverse()
```

```cpp
class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {
        int n = matrix.size();
        for (int i = 0; i < n; i++)                // transpose
            for (int j = i + 1; j < n; j++) swap(matrix[i][j], matrix[j][i]);
        for (auto& row : matrix) reverse(row.begin(), row.end());   // then mirror each row
    }
};
```

## Explain
**Time** O(n²), **space** O(1).
