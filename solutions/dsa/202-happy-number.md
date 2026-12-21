# 202. Happy Number
note: Repeatedly replace n by the sum of the squares of its digits; detect a loop with a set (or Floyd's cycle check).

## Problem
A number is "happy" if repeatedly replacing it with the sum of the squares of its digits eventually reaches 1. Decide whether n is happy.

## Hint 1
The sequence either reaches 1 or falls into a cycle that never contains 1.

## Hint 2
Detecting "we've been here before" is a set lookup.

## Hint 3
Loop: if n == 1 return true; if n is in the seen set return false; otherwise add it and compute the next value. Floyd's slow/fast pointers do it in O(1) space.

## Starter
```csharp
public class Solution {
    public bool IsHappy(int n) {
        
    }
}
```

```java
class Solution {
    public boolean isHappy(int n) {
        
    }
}
```

```python
class Solution:
    def isHappy(self, n: int) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool isHappy(int n) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool IsHappy(int n) {
        int Next(int x) { int s = 0; while (x > 0) { int d = x % 10; s += d * d; x /= 10; } return s; }
        int slow = n, fast = Next(n);
        while (fast != 1 && slow != fast) {
            slow = Next(slow);
            fast = Next(Next(fast));
        }
        return fast == 1;
    }
}
```

```java
class Solution {
    public boolean isHappy(int n) {
        int slow = n, fast = next(n);
        while (fast != 1 && slow != fast) {
            slow = next(slow);
            fast = next(next(fast));
        }
        return fast == 1;
    }

    private int next(int x) {
        int s = 0;
        while (x > 0) { int d = x % 10; s += d * d; x /= 10; }
        return s;
    }
}
```

```python
class Solution:
    def isHappy(self, n: int) -> bool:
        seen = set()
        while n != 1 and n not in seen:
            seen.add(n)
            n = sum(int(d) ** 2 for d in str(n))
        return n == 1
```

```cpp
class Solution {
public:
    bool isHappy(int n) {
        int slow = n, fast = next(n);
        while (fast != 1 && slow != fast) {        // Floyd: a loop or 1
            slow = next(slow);
            fast = next(next(fast));
        }
        return fast == 1;
    }
private:
    int next(int x) {
        int s = 0;
        while (x > 0) { int d = x % 10; s += d * d; x /= 10; }
        return s;
    }
};
```

## Explain
**Time** O(log n) per step and few steps in practice, **space** O(1) with Floyd's or small with a set — values quickly drop below 243.
