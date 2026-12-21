# 136. Single Number
note: XOR everything: pairs cancel (x ^ x = 0), leaving the single number.

## Problem
Every number in the array appears twice except one. Find that one in linear time with constant extra space.

## Hint 1
A hash set works but uses O(n) memory. Is there an operation where a value "cancels" itself?

## Hint 2
XOR: x ^ x = 0 and x ^ 0 = x, and the order of XORs doesn't matter.

## Hint 3
XOR all the numbers together. Every pair disappears and only the single number is left.

## Starter
```csharp
public class Solution {
    public int SingleNumber(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int singleNumber(int[] nums) {
        
    }
}
```

```python
class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int singleNumber(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int SingleNumber(int[] nums) {
        int x = 0;
        foreach (var n in nums) x ^= n;
        return x;
    }
}
```

```java
class Solution {
    public int singleNumber(int[] nums) {
        int x = 0;
        for (int n : nums) x ^= n;
        return x;
    }
}
```

```python
class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        x = 0
        for n in nums:
            x ^= n  # pairs cancel out
        return x
```

```cpp
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int x = 0;
        for (int n : nums) x ^= n;                 // pairs cancel out
        return x;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
