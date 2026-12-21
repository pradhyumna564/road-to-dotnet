# 54. Spiral Matrix
note: Peel the matrix layer by layer with four boundaries (top, bottom, left, right), shrinking one after each side.

## Problem
Return all elements of an m×n matrix in clockwise spiral order, starting at the top-left.

## Hint 1
Keep four boundaries: top row, bottom row, left column, right column.

## Hint 2
Go right along top (then top++), down along right (right−−), left along bottom (bottom−−), up along left (left++).

## Hint 3
Check top ≤ bottom and left ≤ right before the bottom and left passes, or single rows/columns get visited twice.

## Starter
```csharp
public class Solution {
    public IList<int> SpiralOrder(int[][] matrix) {
        
    }
}
```

```java
class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        
    }
}
```

```python
class Solution:
    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {

    }
};
```

## Solution
```csharp
public class Solution {
    public IList<int> SpiralOrder(int[][] matrix) {
        var res = new List<int>();
        int top = 0, bottom = matrix.Length - 1, left = 0, right = matrix[0].Length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) res.Add(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) res.Add(matrix[r][right]);
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) res.Add(matrix[bottom][c]); bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) res.Add(matrix[r][left]); left++; }
        }
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) res.add(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) res.add(matrix[r][right]);
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) res.add(matrix[bottom][c]); bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) res.add(matrix[r][left]); left++; }
        }
        return res;
    }
}
```

```python
class Solution:
    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:
        res = []
        top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
        while top <= bottom and left <= right:
            res += [matrix[top][c] for c in range(left, right + 1)]
            top += 1
            res += [matrix[r][right] for r in range(top, bottom + 1)]
            right -= 1
            if top <= bottom:
                res += [matrix[bottom][c] for c in range(right, left - 1, -1)]
                bottom -= 1
            if left <= right:
                res += [matrix[r][left] for r in range(bottom, top - 1, -1)]
                left += 1
        return res
```

```cpp
class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        vector<int> res;
        int top = 0, bottom = matrix.size() - 1, left = 0, right = matrix[0].size() - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) res.push_back(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) res.push_back(matrix[r][right]);
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) res.push_back(matrix[bottom][c]); bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) res.push_back(matrix[r][left]); left++; }
        }
        return res;
    }
};
```

## Explain
**Time** O(m · n), **space** O(1) besides the output.
