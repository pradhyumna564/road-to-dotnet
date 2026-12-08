# 90. Subsets II
note: Sort, then at each recursion level skip a value equal to the one just tried at that same level.

## Problem
Return every distinct subset of an array that may contain duplicates (no repeated subsets in the output).

## Hint 1
With duplicates, [1,2] built from the first 2 and [1,2] built from the second 2 are the same subset. Sorting puts duplicates side by side.

## Hint 2
Use the "for loop" form of backtracking: at each level, choose the next element to add from index start onward. Every node of the recursion is a subset to record.

## Hint 3
In that loop, skip i if i > start and nums[i] == nums[i − 1] — that value has already been tried at this level.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> SubsetsWithDup(int[] nums) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> subsetsWithDup(int[] nums) {
        
    }
}
```

```python
class Solution:
    def subsetsWithDup(self, nums: List[int]) -> List[List[int]]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<IList<int>> SubsetsWithDup(int[] nums) {
        Array.Sort(nums);
        var res = new List<IList<int>>();
        var cur = new List<int>();
        void Go(int start) {
            res.Add(new List<int>(cur));
            for (int i = start; i < nums.Length; i++) {
                if (i > start && nums[i] == nums[i - 1]) continue;   // same value already tried here
                cur.Add(nums[i]);
                Go(i + 1);
                cur.RemoveAt(cur.Count - 1);
            }
        }
        Go(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        go(nums, 0, new ArrayList<>(), res);
        return res;
    }

    private void go(int[] nums, int start, List<Integer> cur, List<List<Integer>> res) {
        res.add(new ArrayList<>(cur));
        for (int i = start; i < nums.length; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;
            cur.add(nums[i]);
            go(nums, i + 1, cur, res);
            cur.remove(cur.size() - 1);
        }
    }
}
```

```python
class Solution:
    def subsetsWithDup(self, nums: List[int]) -> List[List[int]]:
        nums.sort()
        res, cur = [], []
        def go(start):
            res.append(cur[:])
            for i in range(start, len(nums)):
                if i > start and nums[i] == nums[i - 1]:
                    continue  # same value already tried at this level
                cur.append(nums[i])
                go(i + 1)
                cur.pop()
        go(0)
        return res
```

## Explain
**Time** O(n · 2ⁿ), **space** O(n) besides the output.
