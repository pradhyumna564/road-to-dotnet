# 238. Product of Array Except Self
note: answer[i] = (product of everything left of i) × (product of everything right of i) — two passes, no division.

## Problem
Return an array where each position holds the product of every other element in the input. Don't use division, and aim for O(n).

## Hint 1
The product "except me" splits into two parts: everything before index i and everything after it.

## Hint 2
One left-to-right pass can fill answer[i] with the running product of elements before i.

## Hint 3
A second right-to-left pass keeps a running suffix product and multiplies it in. The output array is the only extra memory.

## Starter
```csharp
public class Solution {
    public int[] ProductExceptSelf(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        
    }
}
```

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        pass
```

## Solution
```csharp
public class Solution {
    public int[] ProductExceptSelf(int[] nums) {
        int n = nums.Length;
        var answer = new int[n];
        answer[0] = 1;
        for (int i = 1; i < n; i++) answer[i] = answer[i - 1] * nums[i - 1];   // prefix
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= suffix;
            suffix *= nums[i];
        }
        return answer;
    }
}
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];
        answer[0] = 1;
        for (int i = 1; i < n; i++) answer[i] = answer[i - 1] * nums[i - 1];
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= suffix;
            suffix *= nums[i];
        }
        return answer;
    }
}
```

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums)
        answer = [1] * n
        for i in range(1, n):
            answer[i] = answer[i - 1] * nums[i - 1]  # prefix
        suffix = 1
        for i in range(n - 1, -1, -1):
            answer[i] *= suffix
            suffix *= nums[i]
        return answer
```

## Explain
**Time** O(n), **space** O(1) besides the output. Division would break on zeros, which is why the prefix × suffix trick is preferred.
