# 128. Longest Consecutive Sequence
note: Put everything in a set; only start counting at numbers whose predecessor (x−1) is missing.

## Problem
Given an unsorted array, find the length of the longest run of consecutive integers (like 1,2,3,4) that can be formed from its values, in O(n) time.

## Hint 1
Sorting would make this easy but costs O(n log n). A hash set gives O(1) "is x in the array?" checks.

## Hint 2
A run starts at x only if x − 1 is NOT in the set. That's how you avoid re-counting the same run from its middle.

## Hint 3
For each start, count upward x+1, x+2, … while they exist. Each number is visited at most twice overall.

## Starter
```csharp
public class Solution {
    public int LongestConsecutive(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        
    }
}
```

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int LongestConsecutive(int[] nums) {
        var set = new HashSet<int>(nums);
        int best = 0;
        foreach (var x in set) {
            if (set.Contains(x - 1)) continue;   // not the start of a run
            int len = 1;
            while (set.Contains(x + len)) len++;
            best = Math.Max(best, len);
        }
        return best;
    }
}
```

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int n : nums) set.add(n);
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;
            int len = 1;
            while (set.contains(x + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }
}
```

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        s = set(nums)
        best = 0
        for x in s:
            if x - 1 in s:
                continue  # not the start of a run
            length = 1
            while x + length in s:
                length += 1
            best = max(best, length)
        return best
```

## Explain
**Time** O(n) — every element is the start of at most one count, and inner loops only run from starts. **Space** O(n) for the set.
