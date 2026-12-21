# 40. Combination Sum II
note: Sort; start-index backtracking with i + 1 (each number used once), skip equal siblings (i > start && c[i] == c[i−1]), and break when a candidate exceeds the remaining target.
tags: Array, Backtracking

## Problem
Given an array `candidates` (which **may contain duplicates**) and a `target`, return all unique combinations that sum to `target`. Each array element may be used **at most once**, and the result must not contain the same combination twice.

## Examples
**Example 1**
```text
Input:  candidates = [10,1,2,7,6,1,5], target = 8
Output: [[1,1,6],[1,2,5],[1,7],[2,6]]
```

**Example 2**
```text
Input:  candidates = [2,5,2,1,2], target = 5
Output: [[1,2,2],[5]]
```

## Constraints
- 1 ≤ candidates.length ≤ 100
- 1 ≤ candidates[i] ≤ 50
- 1 ≤ target ≤ 30

## Hint 1
Two changes from *Combination Sum*: each element is used once, and the input has duplicates.

## Hint 2
"Used once" → recurse with `i + 1`. "No duplicate combinations" → sort and apply the same skip rule as *Subsets II*.

## Hint 3
In the loop: `if (i > start && c[i] == c[i−1]) continue;` and `if (c[i] > remaining) break;`.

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

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {

    }
};
```

## Tests
- `sorted(map(sorted, Solution().combinationSum2([10, 1, 2, 7, 6, 1, 5], 8)))` => `[[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]`
- `sorted(map(sorted, Solution().combinationSum2([2, 5, 2, 1, 2], 5)))` => `[[1, 2, 2], [5]]`
- `Solution().combinationSum2([3], 2)` => `[]`
- `sorted(map(sorted, Solution().combinationSum2([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 4)))` => `[[1, 1, 1, 1]]`

## Understanding
The last test shows why deduplicating afterwards is a bad idea: twelve 1s give C(12, 4) = 495 index choices for the same answer `[1,1,1,1]`. Skipping equal siblings produces it once without ever generating the copies.

## Approach 1: Backtrack, then deduplicate with a set
```csharp
public class Solution {
    public IList<IList<int>> CombinationSum2(int[] candidates, int target) {
        var c = candidates.OrderBy(x => x).ToArray();
        var seen = new HashSet<string>();
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Dfs(int start, int remaining) {
            if (remaining == 0) {
                if (seen.Add(string.Join(",", path))) res.Add(new List<int>(path));
                return;
            }
            for (int i = start; i < c.Length && c[i] <= remaining; i++) {
                path.Add(c[i]);
                Dfs(i + 1, remaining - c[i]);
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
    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        int[] c = candidates.clone();
        Arrays.sort(c);
        Set<List<Integer>> seen = new LinkedHashSet<>();
        dfs(c, 0, target, new ArrayList<>(), seen);
        return new ArrayList<>(seen);
    }
    private void dfs(int[] c, int start, int remaining, List<Integer> path, Set<List<Integer>> seen) {
        if (remaining == 0) { seen.add(new ArrayList<>(path)); return; }
        for (int i = start; i < c.length && c[i] <= remaining; i++) {
            path.add(c[i]);
            dfs(c, i + 1, remaining - c[i], path, seen);
            path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def combinationSum2(self, candidates: List[int], target: int) -> List[List[int]]:
        c = sorted(candidates)
        seen, path = set(), []

        def dfs(start, remaining):
            if remaining == 0:
                seen.add(tuple(path))
                return
            for i in range(start, len(c)):
                if c[i] > remaining:
                    break
                path.append(c[i])
                dfs(i + 1, remaining - c[i])
                path.pop()

        dfs(0, target)
        return [list(t) for t in seen]
```

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        vector<int> c = candidates;
        sort(c.begin(), c.end());
        set<vector<int>> seen;
        vector<int> path;
        dfs(c, 0, target, path, seen);
        return vector<vector<int>>(seen.begin(), seen.end());
    }
private:
    void dfs(const vector<int>& c, int start, int remaining, vector<int>& path, set<vector<int>>& seen) {
        if (remaining == 0) { seen.insert(path); return; }
        for (int i = start; i < (int)c.size() && c[i] <= remaining; i++) {
            path.push_back(c[i]);
            dfs(c, i + 1, remaining - c[i], path, seen);
            path.pop_back();
        }
    }
};
```

### Complexity
- **Time:** O(2ⁿ) in the worst case, including all the duplicate paths.
- **Space:** O(n) plus the set

## Approach 2: Skip equal siblings
### Algorithm
1. Sort the candidates.
2. `dfs(start, remaining)`: if `remaining == 0`, record. For `i` from `start`: skip if `i > start` and `c[i] == c[i−1]`; break if `c[i] > remaining`; else append, `dfs(i + 1, remaining − c[i])`, pop.

```csharp
public class Solution {
    public IList<IList<int>> CombinationSum2(int[] candidates, int target) {
        var c = candidates.OrderBy(x => x).ToArray();
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Dfs(int start, int remaining) {
            if (remaining == 0) { res.Add(new List<int>(path)); return; }
            for (int i = start; i < c.Length; i++) {
                if (i > start && c[i] == c[i - 1]) continue;
                if (c[i] > remaining) break;
                path.Add(c[i]);
                Dfs(i + 1, remaining - c[i]);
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
    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        int[] c = candidates.clone();
        Arrays.sort(c);
        List<List<Integer>> res = new ArrayList<>();
        dfs(c, 0, target, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] c, int start, int remaining, List<Integer> path, List<List<Integer>> res) {
        if (remaining == 0) { res.add(new ArrayList<>(path)); return; }
        for (int i = start; i < c.length; i++) {
            if (i > start && c[i] == c[i - 1]) continue;
            if (c[i] > remaining) break;
            path.add(c[i]);
            dfs(c, i + 1, remaining - c[i], path, res);
            path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def combinationSum2(self, candidates: List[int], target: int) -> List[List[int]]:
        c = sorted(candidates)
        res, path = [], []

        def dfs(start, remaining):
            if remaining == 0:
                res.append(list(path))
                return
            for i in range(start, len(c)):
                if i > start and c[i] == c[i - 1]:
                    continue                       # same value already tried at this level
                if c[i] > remaining:
                    break
                path.append(c[i])
                dfs(i + 1, remaining - c[i])       # i + 1: each element once
                path.pop()

        dfs(0, target)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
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
            if (i > start && c[i] == c[i - 1]) continue;   // skip duplicate choices at this level
            if (c[i] > remaining) break;
            path.push_back(c[i]);
            dfs(c, i + 1, remaining - c[i], path, res);
            path.pop_back();
        }
    }
};
```

### Dry run — `[2,5,2,1,2]`, target 5 → sorted `[1,2,2,2,5]`
| path | remaining | loop at this level |
|------|-----------|--------------------|
| [] | 5 | 1, 2, (2, 2 skipped), 5 |
| [1] | 4 | 2, (2, 2 skipped); 5 > 4 → break |
| [1,2] | 2 | 2 (i == start, allowed) |
| [1,2,2] | 0 | **record** |
| [2] | 3 | 2, (2 skipped); 5 > 3 → break |
| [2,2] | 1 | 2 > 1 → break |
| [5] | 0 | **record** |

### Complexity
- **Time:** O(2ⁿ) worst case, but no duplicate branches are ever explored.
- **Space:** O(n) recursion

## Explain
Give Approach 2 and compare it with *Combination Sum*: `i + 1` instead of `i` (no reuse), plus the *Subsets II* skip rule (duplicates in the input). Sorting does double duty: it groups duplicates for the skip and enables the `break`.
