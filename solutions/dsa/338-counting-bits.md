# 338. Counting Bits
note: bits[i] = bits[i >> 1] + (i & 1): i has the same bits as i/2 plus its last bit.

## Problem
For every number from 0 to n, return how many 1-bits it has, ideally in O(n) total.

## Hint 1
Counting bits for each number separately is O(n log n). Can each answer reuse an earlier one?

## Hint 2
Shifting i right by one drops its last bit, giving i / 2, whose answer you've already computed.

## Hint 3
bits[i] = bits[i >> 1] + (i & 1). (Alternatively bits[i] = bits[i & (i − 1)] + 1.)

## Starter
```csharp
public class Solution {
    public int[] CountBits(int n) {
        
    }
}
```

```java
class Solution {
    public int[] countBits(int n) {
        
    }
}
```

```python
class Solution:
    def countBits(self, n: int) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> countBits(int n) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int[] CountBits(int n) {
        var bits = new int[n + 1];
        for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
        return bits;
    }
}
```

```java
class Solution {
    public int[] countBits(int n) {
        int[] bits = new int[n + 1];
        for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
        return bits;
    }
}
```

```python
class Solution:
    def countBits(self, n: int) -> List[int]:
        bits = [0] * (n + 1)
        for i in range(1, n + 1):
            bits[i] = bits[i >> 1] + (i & 1)
        return bits
```

```cpp
class Solution {
public:
    vector<int> countBits(int n) {
        vector<int> bits(n + 1, 0);
        for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
        return bits;
    }
};
```

## Explain
**Time** O(n), **space** O(n) for the output. A tiny DP over the binary representation.
