# 46. Permutations
note: Build the permutation position by position, using each unused number once (a `used` array tracks them).

## Problem
Return every ordering (permutation) of an array of distinct integers.

## Hint 1
For the first position you can pick any of the n numbers, for the second any of the remaining n − 1, and so on.

## Hint 2
Backtrack with a `used` flag per element. At each level, try every unused number, mark it, recurse, unmark it.

## Hint 3
When the current list has n numbers, record a copy.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> Permute(int[] nums) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        
    }
}
```

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<IList<int>> Permute(int[] nums) {
        var res = new List<IList<int>>();
        var cur = new List<int>();
        var used = new bool[nums.Length];
        void Go() {
            if (cur.Count == nums.Length) { res.Add(new List<int>(cur)); return; }
            for (int i = 0; i < nums.Length; i++) {
                if (used[i]) continue;
                used[i] = true; cur.Add(nums[i]);
                Go();
                used[i] = false; cur.RemoveAt(cur.Count - 1);
            }
        }
        Go();
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        go(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }

    private void go(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {
        if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true; cur.add(nums[i]);
            go(nums, used, cur, res);
            used[i] = false; cur.remove(cur.size() - 1);
        }
    }
}
```

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        res, cur, used = [], [], [False] * len(nums)
        def go():
            if len(cur) == len(nums):
                res.append(cur[:])
                return
            for i, x in enumerate(nums):
                if used[i]:
                    continue
                used[i] = True; cur.append(x)
                go()
                used[i] = False; cur.pop()
        go()
        return res
```

## Explain
**Time** O(n · n!), **space** O(n) besides the output. Swapping elements in place is an alternative that avoids the `used` array.
