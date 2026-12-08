# 560. Subarray Sum Equals K
note: Count how often each prefix sum has occurred; a subarray sums to k when prefix − k was seen before.

## Problem
Count the contiguous subarrays whose elements add up exactly to k. Values can be negative.

## Hint 1
Negative numbers break the sliding window idea (growing a window doesn't always grow its sum). Think about prefix sums instead.

## Hint 2
The sum of nums[i+1..j] equals prefix[j] − prefix[i]. You want that to be k, i.e. prefix[i] = prefix[j] − k.

## Hint 3
Walk once with a running sum and a map "prefix sum → how many times seen" (start with {0: 1}). Add map[sum − k] to the answer before recording sum.

## Starter
```csharp
public class Solution {
    public int SubarraySum(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int subarraySum(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int SubarraySum(int[] nums, int k) {
        var seen = new Dictionary<int, int> { [0] = 1 };
        int sum = 0, count = 0;
        foreach (var x in nums) {
            sum += x;
            count += seen.GetValueOrDefault(sum - k);
            seen[sum] = seen.GetValueOrDefault(sum) + 1;
        }
        return count;
    }
}
```

```java
class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);
        int sum = 0, count = 0;
        for (int x : nums) {
            sum += x;
            count += seen.getOrDefault(sum - k, 0);
            seen.merge(sum, 1, Integer::sum);
        }
        return count;
    }
}
```

```python
class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        seen = Counter({0: 1})
        total = count = 0
        for x in nums:
            total += x
            count += seen[total - k]
            seen[total] += 1
        return count
```

## Explain
**Time** O(n), **space** O(n). Seeding the map with 0 → 1 counts subarrays that start at index 0.
