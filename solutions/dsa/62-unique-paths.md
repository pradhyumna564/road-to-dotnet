# 62. Unique Paths
note: paths(r, c) = paths(r − 1, c) + paths(r, c − 1); one row of the table is enough.

## Problem
A robot starts at the top-left of an m×n grid and can only move right or down. Count the distinct paths to the bottom-right corner.

## Hint 1
To reach a cell you must have come from the cell above or the cell to the left.

## Hint 2
So paths(r, c) = paths(r − 1, c) + paths(r, c − 1), with every cell in the first row and first column having exactly 1 path.

## Hint 3
Fill row by row. You only need one array: row[c] += row[c − 1].

## Starter
```csharp
public class Solution {
    public int UniquePaths(int m, int n) {
        
    }
}
```

```java
class Solution {
    public int uniquePaths(int m, int n) {
        
    }
}
```

```python
class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int uniquePaths(int m, int n) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int UniquePaths(int m, int n) {
        var row = new int[n];
        Array.Fill(row, 1);
        for (int r = 1; r < m; r++)
            for (int c = 1; c < n; c++) row[c] += row[c - 1];   // above + left
        return row[n - 1];
    }
}
```

```java
class Solution {
    public int uniquePaths(int m, int n) {
        int[] row = new int[n];
        Arrays.fill(row, 1);
        for (int r = 1; r < m; r++)
            for (int c = 1; c < n; c++) row[c] += row[c - 1];
        return row[n - 1];
    }
}
```

```python
class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        row = [1] * n
        for _ in range(1, m):
            for c in range(1, n):
                row[c] += row[c - 1]  # above + left
        return row[-1]
```

```cpp
class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<int> row(n, 1);                     // the top row: one way to each cell
        for (int r = 1; r < m; r++)
            for (int c = 1; c < n; c++) row[c] += row[c - 1];   // from above + from the left
        return row[n - 1];
    }
};
```

## Explain
**Time** O(m · n), **space** O(n). Combinatorics gives it directly too: C(m + n − 2, m − 1).
