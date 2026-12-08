# 1. Two Sum
note: For each number, look up its complement (target − x) in a map of values already seen.

## Problem
Given an array and a target, return the indices of the two different elements that add up to the target. Exactly one answer exists.

## Hint 1
Trying every pair is O(n²). For a number x, what exact value would you need to find?

## Hint 2
You need target − x. A hash map from value → index answers "have I seen it, and where?" in O(1).

## Hint 3
Walk once: check the map for the complement first, then store the current number. Checking first stops you pairing an element with itself.

## Starter
```csharp
public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        
    }
}
```

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        pass
```

## Solution
```csharp
public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        var index = new Dictionary<int, int>();   // value -> position
        for (int i = 0; i < nums.Length; i++) {
            if (index.TryGetValue(target - nums[i], out int j)) return new[] { j, i };
            index[nums[i]] = i;
        }
        return Array.Empty<int>();
    }
}
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> index = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = index.get(target - nums[i]);
            if (j != null) return new int[] { j, i };
            index.put(nums[i], i);
        }
        return new int[0];
    }
}
```

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        index = {}  # value -> position
        for i, x in enumerate(nums):
            if target - x in index:
                return [index[target - x], i]
            index[x] = i
        return []
```

## Explain
**Time** O(n), **space** O(n). One pass with a dictionary. Storing after checking handles duplicates like [3,3] with target 6.
