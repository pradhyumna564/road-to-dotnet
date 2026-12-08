# 74. Search a 2D Matrix
note: Treat the m×n matrix as one sorted array of length m·n: index i is row i / n, column i % n.

## Problem
Rows of a matrix are sorted, and each row starts above where the previous one ended. Report whether a target value is in the matrix, in O(log(m·n)).

## Hint 1
Read the matrix row by row — what does the whole sequence look like?

## Hint 2
It's one long sorted list. Can you binary search it without copying it?

## Hint 3
Map a flat index k to matrix[k / cols][k % cols] and run ordinary binary search over 0 … rows·cols − 1.

## Starter
```csharp
public class Solution {
    public bool SearchMatrix(int[][] matrix, int target) {
        
    }
}
```

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        
    }
}
```

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        pass
```

## Solution
```csharp
public class Solution {
    public bool SearchMatrix(int[][] matrix, int target) {
        int rows = matrix.Length, cols = matrix[0].Length;
        int lo = 0, hi = rows * cols - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = matrix[mid / cols][mid % cols];
            if (v == target) return true;
            if (v < target) lo = mid + 1; else hi = mid - 1;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int rows = matrix.length, cols = matrix[0].length;
        int lo = 0, hi = rows * cols - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = matrix[mid / cols][mid % cols];
            if (v == target) return true;
            if (v < target) lo = mid + 1; else hi = mid - 1;
        }
        return false;
    }
}
```

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        rows, cols = len(matrix), len(matrix[0])
        lo, hi = 0, rows * cols - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            v = matrix[mid // cols][mid % cols]
            if v == target:
                return True
            if v < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return False
```

## Explain
**Time** O(log(m·n)), **space** O(1).
