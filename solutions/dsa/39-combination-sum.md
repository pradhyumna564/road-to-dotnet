# 39. Combination Sum
note: Start-index backtracking where you recurse with i (not i + 1) so a number can be reused; sort first and break once a candidate exceeds the remaining target.
tags: Array, Backtracking

## Problem
Given an array of **distinct** positive integers `candidates` and a `target`, return every unique combination of candidates that sums to `target`. Each candidate may be used **any number of times**. Two combinations are the same if they use the same numbers the same number of times; return each once, in any order.

## Examples
**Example 1**
```text
Input:  candidates = [2,3,6,7], target = 7
Output: [[2,2,3],[7]]
```

**Example 2**
```text
Input:  candidates = [2,3,5], target = 8
Output: [[2,2,2,2],[2,3,3],[3,5]]
```

**Example 3**
```text
Input:  candidates = [2], target = 1
Output: []
```

## Constraints
- 1 ≤ candidates.length ≤ 30, 2 ≤ candidates[i] ≤ 40, all distinct
- 1 ≤ target ≤ 40
- Fewer than 150 combinations for the given input.

## Hint 1
To avoid `[2,3,2]` and `[2,2,3]` both appearing, build combinations in index order: never go back to an earlier candidate.

## Hint 2
Since reuse is allowed, after picking `candidates[i]` you may pick it again: recurse with `start = i`, not `i + 1`.

## Hint 3
Sort the candidates. Once `candidates[i] > remaining`, every later one is too big as well, so break out of the loop.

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

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {

    }
};
```

## Tests
- `sorted(map(sorted, Solution().combinationSum([2, 3, 6, 7], 7)))` => `[[2, 2, 3], [7]]`
- `sorted(map(sorted, Solution().combinationSum([2, 3, 5], 8)))` => `[[2, 2, 2, 2], [2, 3, 3], [3, 5]]`
- `Solution().combinationSum([2], 1)` => `[]`
- `sorted(map(sorted, Solution().combinationSum([7, 3, 2], 18)))` => `[[2, 2, 2, 2, 2, 2, 2, 2, 2], [2, 2, 2, 2, 2, 2, 3, 3], [2, 2, 2, 2, 3, 7], [2, 2, 2, 3, 3, 3, 3], [2, 2, 7, 7], [2, 3, 3, 3, 7], [3, 3, 3, 3, 3, 3]]`

## Understanding
This is *Combinations* with two twists: sizes vary (you stop on the sum, not the length), and reuse is allowed (recurse with `i`). All candidates are positive, so the remaining target only shrinks, which is what makes pruning safe.

## Approach 1: Take it again, or move on
### Intuition
At index `i` with `remaining`: either take `candidates[i]` (stay at `i`, since it can be taken again) or move to `i + 1`. Record when `remaining` hits 0.

```csharp
public class Solution {
    public IList<IList<int>> CombinationSum(int[] candidates, int target) {
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Go(int i, int remaining) {
            if (remaining == 0) { res.Add(new List<int>(path)); return; }
            if (i == candidates.Length || remaining < 0) return;
            path.Add(candidates[i]);
            Go(i, remaining - candidates[i]);          // take it (maybe again)
            path.RemoveAt(path.Count - 1);
            Go(i + 1, remaining);                      // move on
        }
        Go(0, target);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> res = new ArrayList<>();
        go(candidates, 0, target, new ArrayList<>(), res);
        return res;
    }
    private void go(int[] c, int i, int remaining, List<Integer> path, List<List<Integer>> res) {
        if (remaining == 0) { res.add(new ArrayList<>(path)); return; }
        if (i == c.length || remaining < 0) return;
        path.add(c[i]);
        go(c, i, remaining - c[i], path, res);
        path.remove(path.size() - 1);
        go(c, i + 1, remaining, path, res);
    }
}
```

```python
class Solution:
    def combinationSum(self, candidates: List[int], target: int) -> List[List[int]]:
        res, path = [], []

        def go(i, remaining):
            if remaining == 0:
                res.append(list(path))
                return
            if i == len(candidates) or remaining < 0:
                return
            path.append(candidates[i])
            go(i, remaining - candidates[i])       # take it (maybe again)
            path.pop()
            go(i + 1, remaining)                   # move on

        go(0, target)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        vector<vector<int>> res;
        vector<int> path;
        go(candidates, 0, target, path, res);
        return res;
    }
private:
    void go(const vector<int>& c, int i, int remaining, vector<int>& path, vector<vector<int>>& res) {
        if (remaining == 0) { res.push_back(path); return; }
        if (i == (int)c.size() || remaining < 0) return;
        path.push_back(c[i]);
        go(c, i, remaining - c[i], path, res);     // use c[i] again
        path.pop_back();
        go(c, i + 1, remaining, path, res);        // move past c[i]
    }
};
```

### Complexity
- **Time:** O(2^(T/m)) roughly, where T = target and m = the smallest candidate (depth of the tree).
- **Space:** O(T/m) recursion

## Approach 2: Sorted start index with pruning
### Algorithm
1. Sort the candidates.
2. `dfs(start, remaining)`: if `remaining == 0`, record. For `i` from `start`: if `candidates[i] > remaining`, **break**; else append, `dfs(i, remaining − candidates[i])`, pop.

```csharp
public class Solution {
    public IList<IList<int>> CombinationSum(int[] candidates, int target) {
        var c = candidates.OrderBy(x => x).ToArray();
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Dfs(int start, int remaining) {
            if (remaining == 0) { res.Add(new List<int>(path)); return; }
            for (int i = start; i < c.Length; i++) {
                if (c[i] > remaining) break;
                path.Add(c[i]);
                Dfs(i, remaining - c[i]);
                path.RemoveAt(path.Count - 1);
            }
        }
        Dfs(0, target);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        int[] c = candidates.clone();
        Arrays.sort(c);
        List<List<Integer>> res = new ArrayList<>();
        dfs(c, 0, target, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] c, int start, int remaining, List<Integer> path, List<List<Integer>> res) {
        if (remaining == 0) { res.add(new ArrayList<>(path)); return; }
        for (int i = start; i < c.length; i++) {
            if (c[i] > remaining) break;
            path.add(c[i]);
            dfs(c, i, remaining - c[i], path, res);
            path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def combinationSum(self, candidates: List[int], target: int) -> List[List[int]]:
        c = sorted(candidates)
        res, path = [], []

        def dfs(start, remaining):
            if remaining == 0:
                res.append(list(path))
                return
            for i in range(start, len(c)):
                if c[i] > remaining:
                    break                          # sorted: the rest are bigger
                path.append(c[i])
                dfs(i, remaining - c[i])           # i, not i + 1: reuse allowed
                path.pop()

        dfs(0, target)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        vector<int> c = candidates;
        sort(c.begin(), c.end());
        vector<vector<int>> res;
        vector<int> path;
        dfs(c, 0, target, path, res);
        return res;
    }
private:
    void dfs(const vector<int>& c, int start, int remaining, vector<int>& path, vector<vector<int>>& res) {
        if (remaining == 0) { res.push_back(path); return; }
        for (int i = start; i < (int)c.size(); i++) {
            if (c[i] > remaining) break;           // sorted: the rest are bigger too
            path.push_back(c[i]);
            dfs(c, i, remaining - c[i], path, res);
            path.pop_back();
        }
    }
};
```

### Dry run — `[2,3,6,7]`, target 7
| path | remaining | next |
|------|-----------|------|
| [2] | 5 | 2, 3 (6 > 5 → break) |
| [2,2] | 3 | 2, 3 |
| [2,2,2] | 1 | 2 > 1 → break |
| [2,2,3] | 0 | **record** |
| [2,3] | 2 | 3 > 2 → break |
| [3] | 4 | 3 (6 > 4 → break) |
| [3,3] | 1 | break |
| [6] | 1 | break |
| [7] | 0 | **record** |

### Complexity
- **Time:** exponential in T/m, but pruning cuts every branch that overshoots.
- **Space:** O(T/m) recursion

## Explain
Give Approach 2. The two things to say out loud: recurse with `i` because reuse is allowed (contrast with *Combination Sum II*, which uses `i + 1`), and sort so you can `break` instead of `continue` when a candidate is too big. If only the **number** of combinations were asked, this becomes a coin-change DP.
