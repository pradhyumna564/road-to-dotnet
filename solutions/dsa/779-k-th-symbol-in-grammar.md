# 779. K-th Symbol in Grammar
note: Symbol k of row n comes from symbol (k+1)/2 of row n−1 — same value if k is odd, flipped if k is even; recurse down to row 1.
tags: Math, Bit Manipulation, Recursion

## Problem
Build a table of rows. Row 1 is `0`. To get each next row, replace every `0` in the previous row with `01` and every `1` with `10`. Given `n` and `k` (1-indexed), return the k-th symbol of row n.

## Examples
**Example 1**
```text
Input:  n = 1, k = 1
Output: 0
```

**Example 2**
```text
Input:  n = 3, k = 3
Output: 1
```
Row 1: 0, row 2: 01, row 3: 0110. Its 3rd symbol is 1.

**Example 3**
```text
Input:  n = 4, k = 5
Output: 1
```
Row 4 is 01101001.

## Constraints
- 1 ≤ n ≤ 30
- 1 ≤ k ≤ 2^(n − 1)

## Hint 1
Row 30 has over 500 million symbols, so you can't build it. Each symbol is created by exactly one symbol in the row above. Which one?

## Hint 2
Symbols k = 1, 2 come from position 1 of the row above; k = 3, 4 from position 2. In general, the parent is at `(k + 1) / 2`.

## Hint 3
A parent `0` produces `0 1` and a parent `1` produces `1 0`. So an odd k (the left child) equals its parent, and an even k (the right child) is the flipped parent. Recurse until n = 1.

## Starter
```csharp
public class Solution {
    public int KthGrammar(int n, int k) {
        
    }
}
```

```java
class Solution {
    public int kthGrammar(int n, int k) {
        
    }
}
```

```python
class Solution:
    def kthGrammar(self, n: int, k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int kthGrammar(int n, int k) {

    }
};
```

## Tests
- `Solution().kthGrammar(1, 1)` => `0`
- `Solution().kthGrammar(2, 1)` => `0`
- `Solution().kthGrammar(2, 2)` => `1`
- `Solution().kthGrammar(3, 3)` => `1`
- `Solution().kthGrammar(4, 5)` => `1`
- `Solution().kthGrammar(4, 6)` => `0`
- `Solution().kthGrammar(10, 300)` => `1`

## Understanding
The rows form a complete binary tree: each symbol has two children in the next row. Asking for (n, k) is asking for a leaf, and the path from the root decides its value. You only need n steps, not 2^n symbols.

## Approach 1: Build the rows
```csharp
public class Solution {
    public int KthGrammar(int n, int k) {
        var row = new List<int> { 0 };
        for (int r = 1; r < n; r++) {
            var next = new List<int>(row.Count * 2);
            foreach (int s in row) { next.Add(s); next.Add(1 - s); }
            row = next;
        }
        return row[k - 1];
    }
}
```

```java
class Solution {
    public int kthGrammar(int n, int k) {
        List<Integer> row = new ArrayList<>(List.of(0));
        for (int r = 1; r < n; r++) {
            List<Integer> next = new ArrayList<>(row.size() * 2);
            for (int s : row) { next.add(s); next.add(1 - s); }
            row = next;
        }
        return row.get(k - 1);
    }
}
```

```python
class Solution:
    def kthGrammar(self, n: int, k: int) -> int:
        row = [0]
        for _ in range(n - 1):
            row = [b for s in row for b in (s, 1 - s)]
        return row[k - 1]
```

```cpp
class Solution {
public:
    int kthGrammar(int n, int k) {
        vector<int> row{0};
        for (int r = 1; r < n; r++) {
            vector<int> next;
            next.reserve(row.size() * 2);
            for (int s : row) { next.push_back(s); next.push_back(1 - s); }
            row = next;
        }
        return row[k - 1];
    }
};
```

### Complexity
- **Time:** O(2^n), impossible for n = 30.
- **Space:** O(2^n)

## Approach 2: Recurse to the parent
### Algorithm
1. If `n == 1`, return 0.
2. `parent = KthGrammar(n − 1, (k + 1) / 2)`.
3. Return `parent` if k is odd, else `1 − parent`.

```csharp
public class Solution {
    public int KthGrammar(int n, int k) {
        if (n == 1) return 0;
        int parent = KthGrammar(n - 1, (k + 1) / 2);
        return k % 2 == 1 ? parent : 1 - parent;
    }
}
```

```java
class Solution {
    public int kthGrammar(int n, int k) {
        if (n == 1) return 0;
        int parent = kthGrammar(n - 1, (k + 1) / 2);
        return k % 2 == 1 ? parent : 1 - parent;
    }
}
```

```python
class Solution:
    def kthGrammar(self, n: int, k: int) -> int:
        if n == 1:
            return 0
        parent = self.kthGrammar(n - 1, (k + 1) // 2)
        return parent if k % 2 == 1 else 1 - parent
```

```cpp
class Solution {
public:
    int kthGrammar(int n, int k) {
        if (n == 1) return 0;
        int parent = kthGrammar(n - 1, (k + 1) / 2);
        return k % 2 == 1 ? parent : 1 - parent;   // left child copies, right child flips
    }
};
```

### Dry run — `n = 4, k = 5`
| call | k odd? | parent call | value |
|------|--------|-------------|-------|
| (4, 5) | yes | (3, 3) | same as parent = **1** |
| (3, 3) | yes | (2, 2) | same as parent = 1 |
| (2, 2) | no | (1, 1) | flip of 0 = 1 |
| (1, 1) | — | base | 0 |

### Complexity
- **Time:** O(n)
- **Space:** O(n) call stack

## Explain
Give Approach 2 and describe the table as a binary tree where a right child flips its parent. Follow-up: every flip corresponds to a `1` bit in `k − 1`, so the answer is the parity of the number of set bits in `k − 1` (`BitOperations.PopCount((uint)(k - 1)) & 1`), which is O(1).
