# 217. Contains Duplicate
note: A set remembers what you've seen; the first repeat answers the question.

## Problem
Given an integer array, say whether any value shows up at least twice.

## Hint 1
The slow way compares every pair — O(n²). What would let you check "have I seen this before?" instantly?

## Hint 2
A hash set gives O(1) average lookups. Walk the array once and keep the values you've already met.

## Hint 3
Before adding a number, check if it's already in the set. If it is, you're done — return true.

## Starter
```csharp
public class Solution {
    public bool ContainsDuplicate(int[] nums) {
        
    }
}
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        
    }
}
```

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        pass
```

## Solution
```csharp
public class Solution {
    public bool ContainsDuplicate(int[] nums) {
        var seen = new HashSet<int>();
        foreach (var n in nums)
            if (!seen.Add(n)) return true;   // Add returns false if already present
        return false;
    }
}
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int n : nums)
            if (!seen.add(n)) return true;
        return false;
    }
}
```

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        seen = set()
        for n in nums:
            if n in seen:
                return True
            seen.add(n)
        return False
```

## Explain
**Time** O(n), **space** O(n). One pass; each set lookup/insert is O(1) on average. Sorting first and comparing neighbours also works in O(n log n) time with O(1) extra space.
