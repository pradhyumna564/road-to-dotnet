# 191. Number of 1 Bits
note: n & (n − 1) clears the lowest set bit; count how many times you can do that before n is 0.

## Problem
Count the 1-bits in the binary form of a non-negative integer (its "Hamming weight").

## Hint 1
You could test all 32 bits one at a time with a mask or a shift.

## Hint 2
There's a neater trick: n & (n − 1) removes exactly the lowest 1-bit of n.

## Hint 3
Repeat that until n is 0; the number of steps is the answer. Built-ins exist too (BitOperations.PopCount, Integer.bitCount, __builtin_popcount).

## Starter
```csharp
public class Solution {
    public int HammingWeight(int n) {
        
    }
}
```

```java
class Solution {
    public int hammingWeight(int n) {
        
    }
}
```

```python
class Solution:
    def hammingWeight(self, n: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int hammingWeight(int n) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int HammingWeight(int n) {
        int count = 0;
        while (n != 0) { n &= n - 1; count++; }   // clear the lowest set bit
        return count;
    }
}
```

```java
class Solution {
    public int hammingWeight(int n) {
        int count = 0;
        while (n != 0) { n &= n - 1; count++; }
        return count;
    }
}
```

```python
class Solution:
    def hammingWeight(self, n: int) -> int:
        count = 0
        while n:
            n &= n - 1  # clear the lowest set bit
            count += 1
        return count
```

```cpp
class Solution {
public:
    int hammingWeight(int n) {
        unsigned int u = n;
        int count = 0;
        while (u != 0) { u &= u - 1; count++; }    // clears the lowest set bit
        return count;
    }
};
```

## Explain
**Time** O(number of 1-bits), **space** O(1).
