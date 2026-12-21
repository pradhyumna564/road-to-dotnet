# 268. Missing Number
note: XOR all indices 0..n with all values; every present number cancels, leaving the missing one.

## Problem
An array holds n distinct numbers from the range 0..n, so exactly one number in that range is missing. Find it.

## Hint 1
The sum of 0..n is n(n + 1)/2; subtracting the array's sum gives the missing number.

## Hint 2
To avoid any overflow worries, XOR works too: each number that appears both as an index and a value cancels out.

## Hint 3
Start with x = n, then XOR in every index i and every value nums[i]. What's left is the missing number.

## Starter
```csharp
public class Solution {
    public int MissingNumber(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int missingNumber(int[] nums) {
        
    }
}
```

```python
class Solution:
    def missingNumber(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int missingNumber(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int MissingNumber(int[] nums) {
        int x = nums.Length;
        for (int i = 0; i < nums.Length; i++) x ^= i ^ nums[i];
        return x;
    }
}
```

```java
class Solution {
    public int missingNumber(int[] nums) {
        int x = nums.length;
        for (int i = 0; i < nums.length; i++) x ^= i ^ nums[i];
        return x;
    }
}
```

```python
class Solution:
    def missingNumber(self, nums: List[int]) -> int:
        x = len(nums)
        for i, v in enumerate(nums):
            x ^= i ^ v
        return x
```

```cpp
class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int x = nums.size();
        for (int i = 0; i < (int)nums.size(); i++) x ^= i ^ nums[i];   // every present number cancels
        return x;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
