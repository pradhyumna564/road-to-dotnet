# 78. Subsets
note: For each element, branch twice: leave it out or put it in. Every leaf of that tree is a subset.

## Problem
Return every possible subset of an array of distinct integers (including the empty set), in any order.

## Hint 1
Each element is either in a subset or not — that's 2ⁿ subsets.

## Hint 2
Backtracking: walk the elements left to right; at each one, recurse once without it and once with it.

## Hint 3
Or build iteratively: start with [[]], and for each number add a copy of every existing subset with that number appended.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> Subsets(int[] nums) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        
    }
}
```

```python
class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<IList<int>> Subsets(int[] nums) {
        var res = new List<IList<int>>();
        var cur = new List<int>();
        void Go(int i) {
            if (i == nums.Length) { res.Add(new List<int>(cur)); return; }
            Go(i + 1);                    // skip nums[i]
            cur.Add(nums[i]);
            Go(i + 1);                    // take nums[i]
            cur.RemoveAt(cur.Count - 1);
        }
        Go(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        go(nums, 0, new ArrayList<>(), res);
        return res;
    }

    private void go(int[] nums, int i, List<Integer> cur, List<List<Integer>> res) {
        if (i == nums.length) { res.add(new ArrayList<>(cur)); return; }
        go(nums, i + 1, cur, res);
        cur.add(nums[i]);
        go(nums, i + 1, cur, res);
        cur.remove(cur.size() - 1);
    }
}
```

```python
class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        res, cur = [], []
        def go(i):
            if i == len(nums):
                res.append(cur[:])
                return
            go(i + 1)            # skip nums[i]
            cur.append(nums[i])
            go(i + 1)            # take nums[i]
            cur.pop()
        go(0)
        return res
```

## Explain
**Time** O(n · 2ⁿ), **space** O(n) recursion besides the output. A bitmask from 0 to 2ⁿ − 1 is a third way.
