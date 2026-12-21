# 77. Combinations
note: Start-index backtracking that records only paths of length k; prune when there aren't enough numbers left to fill the path.
tags: Backtracking

## Problem
Given two integers `n` and `k`, return every way to choose `k` distinct numbers from `1 … n`. Each combination is a set, so `[1,2]` and `[2,1]` are the same and appear once. Any order of combinations is fine.

## Examples
**Example 1**
```text
Input:  n = 4, k = 2
Output: [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
```

**Example 2**
```text
Input:  n = 1, k = 1
Output: [[1]]
```

## Constraints
- 1 ≤ n ≤ 20
- 1 ≤ k ≤ n

## Hint 1
To avoid listing `[2,1]` after `[1,2]`, only ever pick numbers larger than the last one you picked.

## Hint 2
Recurse with a `start` number. When the path has k numbers, record it.

## Hint 3
Prune: if the path has `len` numbers, you still need `k − len`, so the loop only needs to go up to `n − (k − len) + 1`.

## Starter
```csharp
public class Solution {
    public IList<IList<int>> Combine(int n, int k) {
        
    }
}
```

```java
class Solution {
    public List<List<Integer>> combine(int n, int k) {
        
    }
}
```

```python
class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        pass
```

```cpp
class Solution {
public:
    vector<vector<int>> combine(int n, int k) {

    }
};
```

## Tests
- `sorted(map(sorted, Solution().combine(4, 2)))` => `[[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]`
- `sorted(map(sorted, Solution().combine(1, 1)))` => `[[1]]`
- `sorted(map(sorted, Solution().combine(3, 3)))` => `[[1, 2, 3]]`
- `len(Solution().combine(6, 3))` => `20`

## Understanding
The answer has C(n, k) combinations, up to C(20, 10) = 184,756. It's the subsets tree, but you only record paths of length k, and you can stop exploring as soon as a path can't reach length k.

## Approach 1: Include or skip each number
### Intuition
For each number from 1 to n, decide: take it or not. Record when k numbers are taken; stop when you run out of numbers.

```csharp
public class Solution {
    public IList<IList<int>> Combine(int n, int k) {
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Go(int x) {
            if (path.Count == k) { res.Add(new List<int>(path)); return; }
            if (x > n) return;
            path.Add(x); Go(x + 1); path.RemoveAt(path.Count - 1);   // take x
            Go(x + 1);                                                // skip x
        }
        Go(1);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> res = new ArrayList<>();
        go(1, n, k, new ArrayList<>(), res);
        return res;
    }
    private void go(int x, int n, int k, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == k) { res.add(new ArrayList<>(path)); return; }
        if (x > n) return;
        path.add(x); go(x + 1, n, k, path, res); path.remove(path.size() - 1);
        go(x + 1, n, k, path, res);
    }
}
```

```python
class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        res, path = [], []

        def go(x):
            if len(path) == k:
                res.append(list(path))
                return
            if x > n:
                return
            path.append(x); go(x + 1); path.pop()   # take x
            go(x + 1)                               # skip x

        go(1)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> combine(int n, int k) {
        vector<vector<int>> res;
        vector<int> path;
        go(1, n, k, path, res);
        return res;
    }
private:
    void go(int x, int n, int k, vector<int>& path, vector<vector<int>>& res) {
        if ((int)path.size() == k) { res.push_back(path); return; }
        if (x > n) return;
        path.push_back(x); go(x + 1, n, k, path, res); path.pop_back();   // take x
        go(x + 1, n, k, path, res);                                       // skip x
    }
};
```

### Complexity
- **Time:** O(k · C(n, k)) plus wasted branches that run out of numbers (up to O(2ⁿ)).
- **Space:** O(n)

## Approach 2: Start index with pruning
### Algorithm
1. `dfs(start)`: if `path` has k numbers, record a copy and return.
2. `need = k − path.length`. For `x` from `start` to `n − need + 1`: append `x`, `dfs(x + 1)`, pop.

```csharp
public class Solution {
    public IList<IList<int>> Combine(int n, int k) {
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Dfs(int start) {
            if (path.Count == k) { res.Add(new List<int>(path)); return; }
            int need = k - path.Count;
            for (int x = start; x <= n - need + 1; x++) {
                path.Add(x);
                Dfs(x + 1);
                path.RemoveAt(path.Count - 1);
            }
        }
        Dfs(1);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(1, n, k, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int start, int n, int k, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == k) { res.add(new ArrayList<>(path)); return; }
        int need = k - path.size();
        for (int x = start; x <= n - need + 1; x++) {
            path.add(x);
            dfs(x + 1, n, k, path, res);
            path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        res, path = [], []

        def dfs(start):
            if len(path) == k:
                res.append(list(path))
                return
            need = k - len(path)
            for x in range(start, n - need + 2):
                path.append(x)
                dfs(x + 1)
                path.pop()

        dfs(1)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> combine(int n, int k) {
        vector<vector<int>> res;
        vector<int> path;
        dfs(1, n, k, path, res);
        return res;
    }
private:
    void dfs(int start, int n, int k, vector<int>& path, vector<vector<int>>& res) {
        if ((int)path.size() == k) { res.push_back(path); return; }
        int need = k - path.size();
        for (int x = start; x <= n - need + 1; x++) {   // leave room for the rest
            path.push_back(x);
            dfs(x + 1, n, k, path, res);
            path.pop_back();
        }
    }
};
```

### Dry run — n = 4, k = 2
| path | loop range for next | recorded |
|------|---------------------|----------|
| [] | 1 … 3 (4 can't start a pair) | |
| [1] | 2 … 4 | [1,2] [1,3] [1,4] |
| [2] | 3 … 4 | [2,3] [2,4] |
| [3] | 4 … 4 | [3,4] |

### Complexity
- **Time:** O(k · C(n, k)); pruning means every branch leads to an answer.
- **Space:** O(k) recursion, besides the output

## Explain
Give Approach 2 and explain the pruning bound `n − need + 1`: starting any later leaves too few numbers to finish. It's the subsets template plus a length check, and the start index is what stops `[1,2]` and `[2,1]` both appearing.
