# 779. K-th Symbol in Grammar
note: Each symbol comes from a parent at position ceil(k/2) in the previous row; it flips when k is even.

## Problem
Row 1 is "0". Every next row replaces each 0 with "01" and each 1 with "10". Return the k-th symbol (1-indexed) of row n without building the rows.

## Hint 1
Row n has 2^(n−1) symbols — far too many to build. Where does the k-th symbol of row n come from?

## Hint 2
It's produced by symbol ceil(k / 2) of row n − 1. An odd k is the first child (same value), an even k is the second child (flipped).

## Hint 3
Recurse down to row 1 (value 0) and flip on the way back for every even position. Or note the answer is the parity of the 1-bits in k − 1.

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

## Solution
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

## Explain
**Time** O(n), **space** O(n) recursion (O(1) with the bit-count trick: answer = popcount(k − 1) % 2).
