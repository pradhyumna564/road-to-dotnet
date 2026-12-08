# 303. Range Sum Query - Immutable
note: Precompute prefix[i] = sum of the first i numbers; any range sum is prefix[r+1] − prefix[l].

## Problem
Build a class over a fixed integer array that answers many "sum of elements from index left to right (inclusive)" queries quickly.

## Hint 1
Summing the range on every query is O(n) each time. The array never changes — what could you compute once up front?

## Hint 2
Store running totals: prefix[i] is the sum of nums[0..i−1], with prefix[0] = 0.

## Hint 3
The sum of nums[l..r] is everything up to r minus everything before l: prefix[r + 1] − prefix[l].

## Starter
```csharp
public class NumArray {
    public NumArray(int[] nums) {
        
    }

    public int SumRange(int left, int right) {
        
    }
}
```

```java
class NumArray {
    public NumArray(int[] nums) {
        
    }

    public int sumRange(int left, int right) {
        
    }
}
```

```python
class NumArray:
    def __init__(self, nums: List[int]):
        pass

    def sumRange(self, left: int, right: int) -> int:
        pass
```

## Solution
```csharp
public class NumArray {
    private readonly int[] prefix;

    public NumArray(int[] nums) {
        prefix = new int[nums.Length + 1];
        for (int i = 0; i < nums.Length; i++) prefix[i + 1] = prefix[i] + nums[i];
    }

    public int SumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];
    }
}
```

```java
class NumArray {
    private final int[] prefix;

    public NumArray(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
    }

    public int sumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];
    }
}
```

```python
class NumArray:
    def __init__(self, nums: List[int]):
        self.prefix = [0]
        for x in nums:
            self.prefix.append(self.prefix[-1] + x)

    def sumRange(self, left: int, right: int) -> int:
        return self.prefix[right + 1] - self.prefix[left]
```

## Explain
**Time** O(n) to build, O(1) per query. **Space** O(n). The extra leading 0 removes the special case for left = 0.
