# 525. Contiguous Array
note: Treat 0 as −1; equal counts means a subarray summing to 0 — remember the first index of each running sum.

## Problem
In a binary array, find the length of the longest contiguous piece that contains the same number of 0s and 1s.

## Hint 1
"Same number of 0s and 1s" is awkward to track directly. What if every 0 counted as −1?

## Hint 2
Then a balanced subarray is one whose sum is 0 — the running sum is the same at both of its ends.

## Hint 3
Store the FIRST index where each running sum appears (sum 0 at index −1). When a sum repeats, the distance between the two indices is a candidate length.

## Starter
```csharp
public class Solution {
    public int FindMaxLength(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int findMaxLength(int[] nums) {
        
    }
}
```

```python
class Solution:
    def findMaxLength(self, nums: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int FindMaxLength(int[] nums) {
        var first = new Dictionary<int, int> { [0] = -1 };
        int sum = 0, best = 0;
        for (int i = 0; i < nums.Length; i++) {
            sum += nums[i] == 1 ? 1 : -1;
            if (first.TryGetValue(sum, out int j)) best = Math.Max(best, i - j);
            else first[sum] = i;
        }
        return best;
    }
}
```

```java
class Solution {
    public int findMaxLength(int[] nums) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);
        int sum = 0, best = 0;
        for (int i = 0; i < nums.length; i++) {
            sum += nums[i] == 1 ? 1 : -1;
            Integer j = first.get(sum);
            if (j != null) best = Math.max(best, i - j);
            else first.put(sum, i);
        }
        return best;
    }
}
```

```python
class Solution:
    def findMaxLength(self, nums: List[int]) -> int:
        first = {0: -1}
        total = best = 0
        for i, x in enumerate(nums):
            total += 1 if x == 1 else -1
            if total in first:
                best = max(best, i - first[total])
            else:
                first[total] = i
        return best
```

## Explain
**Time** O(n), **space** O(n). Keeping only the first occurrence of each sum maximises the length.
