# 179. Largest Number
note: Sort numbers as strings with the rule "a before b if a+b > b+a", then join (and turn "000" into "0").

## Problem
Arrange a list of non-negative integers so that, written side by side, they form the largest possible number. Return it as a string.

## Hint 1
Sorting by numeric value fails: 9 should come before 30 even though 30 is bigger.

## Hint 2
Compare two numbers by which concatenation is bigger: does "9"+"30" beat "30"+"9"?

## Hint 3
Sort with that comparator and join. If the first item is "0", every item is 0 — return "0".

## Starter
```csharp
public class Solution {
    public string LargestNumber(int[] nums) {
        
    }
}
```

```java
class Solution {
    public String largestNumber(int[] nums) {
        
    }
}
```

```python
class Solution:
    def largestNumber(self, nums: List[int]) -> str:
        pass
```

## Solution
```csharp
public class Solution {
    public string LargestNumber(int[] nums) {
        var s = nums.Select(n => n.ToString()).ToArray();
        Array.Sort(s, (a, b) => string.CompareOrdinal(b + a, a + b));
        return s[0] == "0" ? "0" : string.Concat(s);
    }
}
```

```java
class Solution {
    public String largestNumber(int[] nums) {
        String[] s = new String[nums.length];
        for (int i = 0; i < nums.length; i++) s[i] = String.valueOf(nums[i]);
        Arrays.sort(s, (a, b) -> (b + a).compareTo(a + b));
        return s[0].equals("0") ? "0" : String.join("", s);
    }
}
```

```python
class Solution:
    def largestNumber(self, nums: List[int]) -> str:
        s = [str(n) for n in nums]
        s.sort(key=functools.cmp_to_key(lambda a, b: (b + a > a + b) - (b + a < a + b)))
        return "0" if s[0] == "0" else "".join(s)
```

## Explain
**Time** O(n log n · L) where L is the digit length, **space** O(n · L). The comparator is transitive, so sorting with it is valid.
