# 39. Combination Sum
note: Backtrack with a start index; you may reuse the same candidate, so recurse with i (not i + 1).

## Problem
Given distinct positive candidates and a target, list every combination (each candidate may be used any number of times) that adds up to the target. Combinations are unordered and must be unique.

## Hint 1
To avoid producing [2,3] and [3,2] separately, only ever pick candidates at or after the last one you picked.

## Hint 2
Recurse with (start index, remaining target). Picking candidates[i] keeps the start at i because reuse is allowed.

## Hint 3
Stop when remaining is 0 (record the combination) or negative (dead end). Sorting first lets you break early once a candidate is too big.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> CombinationSum(int[] candidates, int target) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        
    }
}
```

```python
class Solution:
    def combinationSum(self, candidates: List[int], target: int) -> List[List[int]]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<IList<int>> CombinationSum(int[] candidates, int target) {
        Array.Sort(candidates);
        var res = new List<IList<int>>();
        var cur = new List<int>();
        void Go(int start, int remain) {
            if (remain == 0) { res.Add(new List<int>(cur)); return; }
            for (int i = start; i < candidates.Length && candidates[i] <= remain; i++) {
                cur.Add(candidates[i]);
                Go(i, remain - candidates[i]);          // i, not i + 1: reuse allowed
                cur.RemoveAt(cur.Count - 1);
            }
        }
        Go(0, target);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> res = new ArrayList<>();
        go(candidates, 0, target, new ArrayList<>(), res);
        return res;
    }

    private void go(int[] c, int start, int remain, List<Integer> cur, List<List<Integer>> res) {
        if (remain == 0) { res.add(new ArrayList<>(cur)); return; }
        for (int i = start; i < c.length && c[i] <= remain; i++) {
            cur.add(c[i]);
            go(c, i, remain - c[i], cur, res);
            cur.remove(cur.size() - 1);
        }
    }
}
```

```python
class Solution:
    def combinationSum(self, candidates: List[int], target: int) -> List[List[int]]:
        candidates.sort()
        res, cur = [], []
        def go(start, remain):
            if remain == 0:
                res.append(cur[:])
                return
            for i in range(start, len(candidates)):
                if candidates[i] > remain:
                    break
                cur.append(candidates[i])
                go(i, remain - candidates[i])  # i, not i + 1: reuse allowed
                cur.pop()
        go(0, target)
        return res
```

## Explain
**Time** exponential — roughly O(N^(T/M)) for target T and smallest candidate M. **Space** O(T/M) recursion depth.
