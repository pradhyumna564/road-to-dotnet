# 40. Combination Sum II
note: Like Combination Sum, but recurse with i + 1 (each item once) and skip equal values at the same level.

## Problem
Given candidates that may contain duplicates, list every unique combination that sums to the target, using each candidate at most once.

## Hint 1
Two changes from Combination Sum: each element can be used once, and duplicates in the input must not create duplicate answers.

## Hint 2
"Use once" → recurse with i + 1. "No duplicate answers" → sort, and skip candidates[i] when i > start and it equals candidates[i − 1].

## Hint 3
Because the array is sorted, break the loop as soon as a candidate exceeds the remaining target.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> CombinationSum2(int[] candidates, int target) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        
    }
}
```

```python
class Solution:
    def combinationSum2(self, candidates: List[int], target: int) -> List[List[int]]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<IList<int>> CombinationSum2(int[] candidates, int target) {
        Array.Sort(candidates);
        var res = new List<IList<int>>();
        var cur = new List<int>();
        void Go(int start, int remain) {
            if (remain == 0) { res.Add(new List<int>(cur)); return; }
            for (int i = start; i < candidates.Length && candidates[i] <= remain; i++) {
                if (i > start && candidates[i] == candidates[i - 1]) continue;
                cur.Add(candidates[i]);
                Go(i + 1, remain - candidates[i]);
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
    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> res = new ArrayList<>();
        go(candidates, 0, target, new ArrayList<>(), res);
        return res;
    }

    private void go(int[] c, int start, int remain, List<Integer> cur, List<List<Integer>> res) {
        if (remain == 0) { res.add(new ArrayList<>(cur)); return; }
        for (int i = start; i < c.length && c[i] <= remain; i++) {
            if (i > start && c[i] == c[i - 1]) continue;
            cur.add(c[i]);
            go(c, i + 1, remain - c[i], cur, res);
            cur.remove(cur.size() - 1);
        }
    }
}
```

```python
class Solution:
    def combinationSum2(self, candidates: List[int], target: int) -> List[List[int]]:
        candidates.sort()
        res, cur = [], []
        def go(start, remain):
            if remain == 0:
                res.append(cur[:])
                return
            for i in range(start, len(candidates)):
                if candidates[i] > remain:
                    break
                if i > start and candidates[i] == candidates[i - 1]:
                    continue
                cur.append(candidates[i])
                go(i + 1, remain - candidates[i])
                cur.pop()
        go(0, target)
        return res
```

## Explain
**Time** O(2ⁿ) worst case, **space** O(n).
