# 7. Reverse Integer
note: Pop digits off the end and push them onto the result, checking for 32-bit overflow before each push.

## Problem
Reverse the decimal digits of a signed 32-bit integer. Return 0 if the reversed value doesn't fit in 32 bits. Assume you can't store 64-bit integers.

## Hint 1
x % 10 gives the last digit and x / 10 removes it (truncating toward zero keeps the sign right in C#, Java and C++).

## Hint 2
Build result = result · 10 + digit. The danger is overflow on that multiplication.

## Hint 3
Before multiplying, check whether result > MAX / 10 or result < MIN / 10 — if so, return 0.

## Starter
```csharp
public class Solution {
    public int Reverse(int x) {
        
    }
}
```

```java
class Solution {
    public int reverse(int x) {
        
    }
}
```

```python
class Solution:
    def reverse(self, x: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int reverse(int x) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int Reverse(int x) {
        int result = 0;
        while (x != 0) {
            int digit = x % 10;
            x /= 10;
            if (result > int.MaxValue / 10 || result < int.MinValue / 10) return 0;
            result = result * 10 + digit;
        }
        return result;
    }
}
```

```java
class Solution {
    public int reverse(int x) {
        int result = 0;
        while (x != 0) {
            int digit = x % 10;
            x /= 10;
            if (result > Integer.MAX_VALUE / 10 || result < Integer.MIN_VALUE / 10) return 0;
            result = result * 10 + digit;
        }
        return result;
    }
}
```

```python
class Solution:
    def reverse(self, x: int) -> int:
        sign = -1 if x < 0 else 1
        result = sign * int(str(abs(x))[::-1])
        return result if -2**31 <= result <= 2**31 - 1 else 0
```

```cpp
class Solution {
public:
    int reverse(int x) {
        int result = 0;
        while (x != 0) {
            int digit = x % 10;
            x /= 10;
            if (result > INT_MAX / 10 || result < INT_MIN / 10) return 0;   // would overflow
            result = result * 10 + digit;
        }
        return result;
    }
};
```

## Explain
**Time** O(log |x|), **space** O(1). Python handles big numbers natively, so it just checks the range at the end.
