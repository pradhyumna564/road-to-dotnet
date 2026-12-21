# 66. Plus One
note: Add one from the last digit; a 9 becomes 0 and carries. If every digit was 9, prepend a 1.

## Problem
A large non-negative integer is stored as an array of digits (most significant first). Return the digits of that number plus one.

## Hint 1
Work from the last digit, like adding by hand.

## Hint 2
If the digit is less than 9, increment it and you're done. If it's 9, it becomes 0 and the carry moves left.

## Hint 3
If you carry past the first digit (e.g. 999), the answer is 1 followed by all zeros.

## Starter
```csharp
public class Solution {
    public int[] PlusOne(int[] digits) {
        
    }
}
```

```java
class Solution {
    public int[] plusOne(int[] digits) {
        
    }
}
```

```python
class Solution:
    def plusOne(self, digits: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> plusOne(vector<int>& digits) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int[] PlusOne(int[] digits) {
        for (int i = digits.Length - 1; i >= 0; i--) {
            if (digits[i] < 9) { digits[i]++; return digits; }
            digits[i] = 0;
        }
        var res = new int[digits.Length + 1];
        res[0] = 1;
        return res;
    }
}
```

```java
class Solution {
    public int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) { digits[i]++; return digits; }
            digits[i] = 0;
        }
        int[] res = new int[digits.length + 1];
        res[0] = 1;
        return res;
    }
}
```

```python
class Solution:
    def plusOne(self, digits: List[int]) -> List[int]:
        for i in range(len(digits) - 1, -1, -1):
            if digits[i] < 9:
                digits[i] += 1
                return digits
            digits[i] = 0  # 9 -> 0, carry on
        return [1] + digits
```

```cpp
class Solution {
public:
    vector<int> plusOne(vector<int>& digits) {
        for (int i = (int)digits.size() - 1; i >= 0; i--) {
            if (digits[i] < 9) { digits[i]++; return digits; }
            digits[i] = 0;                         // 9 becomes 0, carry on
        }
        digits.insert(digits.begin(), 1);          // all nines: 999 -> 1000
        return digits;
    }
};
```

## Explain
**Time** O(n), **space** O(1) except the rare all-9s case, which needs a new array.
