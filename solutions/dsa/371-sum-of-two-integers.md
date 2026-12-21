# 371. Sum of Two Integers
note: a ^ b is the sum without carries; (a & b) << 1 is the carry. Repeat until there's no carry.

## Problem
Return the sum of two integers without using the + or − operators.

## Hint 1
In binary, adding two bits gives a sum bit (XOR) and a carry bit (AND).

## Hint 2
a ^ b adds every bit position ignoring carries; (a & b) << 1 is exactly the carries, shifted to where they belong.

## Hint 3
Replace a with the partial sum and b with the carry, and loop until b is 0. In Python, mask to 32 bits because its integers are unbounded.

## Starter
```csharp
public class Solution {
    public int GetSum(int a, int b) {
        
    }
}
```

```java
class Solution {
    public int getSum(int a, int b) {
        
    }
}
```

```python
class Solution:
    def getSum(self, a: int, b: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int getSum(int a, int b) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int GetSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        return a;
    }
}
```

```java
class Solution {
    public int getSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        return a;
    }
}
```

```python
class Solution:
    def getSum(self, a: int, b: int) -> int:
        mask = 0xFFFFFFFF
        while b & mask:
            a, b = (a ^ b) & mask, ((a & b) << 1) & mask
        a &= mask
        return a if a <= 0x7FFFFFFF else ~(a ^ mask)  # back to a signed 32-bit int
```

```cpp
class Solution {
public:
    int getSum(int a, int b) {
        while (b != 0) {
            int carry = (int)((unsigned)(a & b) << 1);   // unsigned shift: safe for negatives
            a ^= b;                                       // sum without carry
            b = carry;
        }
        return a;
    }
};
```

## Explain
**Time** O(32), **space** O(1). This is how a hardware adder works.
