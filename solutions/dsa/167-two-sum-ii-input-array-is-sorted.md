# 167. Two Sum II - Input Array Is Sorted
note: Sorted input → two pointers: sum too small, move left up; too big, move right down.

## Problem
The array is sorted ascending. Find the two numbers that add up to the target and return their positions counted from 1. Use only constant extra space.

## Hint 1
A hash map would work, but the "sorted" detail is a big clue you can do it with O(1) space.

## Hint 2
Start with the smallest (left) and largest (right) values. Compare their sum with the target.

## Hint 3
If the sum is too small, the only way to grow it is to move left forward; if too big, move right back. Stop when it matches.

## Starter
```csharp
public class Solution {
    public int[] TwoSum(int[] numbers, int target) {
        
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        
    }
}
```

```python
class Solution:
    def twoSum(self, numbers: List[int], target: int) -> List[int]:
        pass
```

## Solution
```csharp
public class Solution {
    public int[] TwoSum(int[] numbers, int target) {
        int l = 0, r = numbers.Length - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return new[] { l + 1, r + 1 };
            if (sum < target) l++; else r--;
        }
        return Array.Empty<int>();
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int l = 0, r = numbers.length - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return new int[] { l + 1, r + 1 };
            if (sum < target) l++; else r--;
        }
        return new int[0];
    }
}
```

```python
class Solution:
    def twoSum(self, numbers: List[int], target: int) -> List[int]:
        l, r = 0, len(numbers) - 1
        while l < r:
            s = numbers[l] + numbers[r]
            if s == target:
                return [l + 1, r + 1]
            if s < target:
                l += 1
            else:
                r -= 1
        return []
```

## Explain
**Time** O(n), **space** O(1). Each step discards one value that can't be part of any answer.
