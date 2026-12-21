# 190. Reverse Bits
note: Take the lowest bit of n and push it onto the result from the right, 32 times.

## Problem
Reverse the order of the 32 bits of an unsigned integer and return the result.

## Hint 1
Build the answer one bit at a time.

## Hint 2
Each step: shift the result left by 1, then add n's lowest bit (n & 1), then shift n right by 1.

## Hint 3
Do exactly 32 steps so leading zeros of n become trailing zeros of the result. Use unsigned types (or >>> in Java) to avoid sign issues.

## Starter
```csharp
public class Solution {
    public uint reverseBits(uint n) {
        
    }
}
```

```java
class Solution {
    public int reverseBits(int n) {
        
    }
}
```

```python
class Solution:
    def reverseBits(self, n: int) -> int:
        pass
```

```cpp
class Solution {
public:
    uint32_t reverseBits(uint32_t n) {

    }
};
```

## Solution
```csharp
public class Solution {
    public uint reverseBits(uint n) {
        uint result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>= 1;
        }
        return result;
    }
}
```

```java
class Solution {
    public int reverseBits(int n) {
        int result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>>= 1;   // unsigned shift
        }
        return result;
    }
}
```

```python
class Solution:
    def reverseBits(self, n: int) -> int:
        result = 0
        for _ in range(32):
            result = (result << 1) | (n & 1)
            n >>= 1
        return result
```

```cpp
class Solution {
public:
    uint32_t reverseBits(uint32_t n) {
        uint32_t result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);      // take n's lowest bit
            n >>= 1;                               // uint32_t: shifts in zeros
        }
        return result;
    }
};
```

## Explain
**Time** O(32) = O(1), **space** O(1). Swapping bit groups (16, 8, 4, 2, 1) with masks is a branch-free O(1) alternative.
