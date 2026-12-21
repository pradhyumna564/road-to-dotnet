# 74. Search a 2D Matrix
note: Treat the m×n matrix as one sorted array of length m·n: index i is row i / n, column i % n.
tags: Array, Binary Search, Matrix

## Problem
You're given an `m × n` integer matrix with two properties: each row is sorted ascending, and the first value of each row is greater than the last value of the row above. Return whether `target` is in the matrix, in O(log(m·n)) time.

## Examples
**Example 1**
```text
Input:  matrix = [[1, 4, 7, 10], [12, 15, 18, 21], [25, 28, 31, 34]], target = 18
Output: true
```

**Example 2**
```text
Input:  matrix = [[1, 4, 7, 10], [12, 15, 18, 21], [25, 28, 31, 34]], target = 11
Output: false
```
11 would fall between the end of row 0 (10) and the start of row 1 (12).

**Example 3**
```text
Input:  matrix = [[5]], target = 5
Output: true
```

## Constraints
- 1 ≤ m, n ≤ 100
- −10^4 ≤ matrix[i][j], target ≤ 10^4

## Hint 1
Read the matrix row by row, left to right. What do you get?

## Hint 2
One long sorted list of `m·n` numbers. You can binary-search it without building it.

## Hint 3
For a position `i` in that virtual list, the cell is `matrix[i / n][i % n]`. Run the classic search over `0 … m·n − 1`.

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

```cpp
class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {

    }
};
```

## Tests
- `Solution().searchMatrix([[1, 4, 7, 10], [12, 15, 18, 21], [25, 28, 31, 34]], 18)` => `True`
- `Solution().searchMatrix([[1, 4, 7, 10], [12, 15, 18, 21], [25, 28, 31, 34]], 11)` => `False`
- `Solution().searchMatrix([[5]], 5)` => `True`
- `Solution().searchMatrix([[1, 3]], 3)` => `True`
- `Solution().searchMatrix([[1], [3]], 2)` => `False`
- `Solution().searchMatrix([[1, 4, 7, 10], [12, 15, 18, 21], [25, 28, 31, 34]], 34)` => `True`

## Understanding
The second property ("each row starts after the previous one ends") is what makes the whole matrix one sorted sequence. Without it (as in *Search a 2D Matrix II*, 240), only the staircase walk from Approach 1 works. Index arithmetic `i / n`, `i % n` uses `n` = the number of **columns**.

## Approach 1: Staircase from the top-right corner
### Intuition
Start at the top-right cell. If it's too big, everything below it in that column is bigger too, so move left. If it's too small, everything to its left in that row is smaller too, so move down.

```csharp
public class Solution {
    public bool SearchMatrix(int[][] matrix, int target) {
        int r = 0, c = matrix[0].Length - 1;
        while (r < matrix.Length && c >= 0) {
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int r = 0, c = matrix[0].length - 1;
        while (r < matrix.length && c >= 0) {
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }
}
```

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        r, c = 0, len(matrix[0]) - 1
        while r < len(matrix) and c >= 0:
            if matrix[r][c] == target:
                return True
            if matrix[r][c] > target:
                c -= 1
            else:
                r += 1
        return False
```

```cpp
class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int r = 0, c = (int)matrix[0].size() - 1;  // start at the top-right corner
        while (r < (int)matrix.size() && c >= 0) {
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }
};
```

### Complexity
- **Time:** O(m + n)
- **Space:** O(1)

## Approach 2: Binary search over the flattened index
### Algorithm
1. `lo = 0`, `hi = m·n − 1`.
2. Classic search; the value at `mid` is `matrix[mid / n][mid % n]`.

```csharp
public class Solution {
    public bool SearchMatrix(int[][] matrix, int target) {
        int m = matrix.Length, n = matrix[0].Length;
        int lo = 0, hi = m * n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = matrix[mid / n][mid % n];
            if (v == target) return true;
            if (v < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length;
        int lo = 0, hi = m * n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = matrix[mid / n][mid % n];
            if (v == target) return true;
            if (v < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
}
```

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        lo, hi = 0, m * n - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            v = matrix[mid // n][mid % n]
            if v == target:
                return True
            if v < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return False
```

```cpp
class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int m = matrix.size(), n = matrix[0].size();
        int lo = 0, hi = m * n - 1;                // treat the matrix as one sorted array
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = matrix[mid / n][mid % n];
            if (v == target) return true;
            if (v < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
};
```

### Dry run — target = 18 (n = 4)
| lo | hi | mid | cell | value | action |
|----|----|-----|------|-------|--------|
| 0 | 11 | 5 | (1, 1) | 15 | lo = 6 |
| 6 | 11 | 8 | (2, 0) | 25 | hi = 7 |
| 6 | 7 | 6 | (1, 2) | 18 | **found** |

### Complexity
- **Time:** O(log(m·n))
- **Space:** O(1)

## Explain
Give Approach 2 for this problem. Mention Approach 1 as the one that also works when rows overlap (problem 240). An equivalent alternative is two searches, one over the first column to pick the row and one inside the row, which is also O(log m + log n).
