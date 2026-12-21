# 46. Permutations
note: Fill positions one at a time, trying every element not yet used (a used[] array); record when the path is full, and undo both the path and the flag.
tags: Array, Backtracking

## Problem
Given an array `nums` of **distinct** integers, return every possible ordering (permutation) of its elements, in any order.

## Examples
**Example 1**
```text
Input:  nums = [1,2,3]
Output: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
```

**Example 2**
```text
Input:  nums = [0,1]
Output: [[0,1],[1,0]]
```

**Example 3**
```text
Input:  nums = [1]
Output: [[1]]
```

## Constraints
- 1 ≤ nums.length ≤ 6
- −10 ≤ nums[i] ≤ 10; all distinct.

## Hint 1
How many choices are there for the first position? For the second, once the first is fixed?

## Hint 2
Unlike subsets, order matters, so a start index is wrong: at every position, any unused element may go next.

## Hint 3
Keep a `used[]` array. At each level, loop over all indices, skip the used ones, mark, recurse, unmark.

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

```cpp
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {

    }
};
```

## Tests
- `sorted(map(list, Solution().permute([1, 2, 3])))` => `[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]`
- `sorted(map(list, Solution().permute([0, 1])))` => `[[0, 1], [1, 0]]`
- `Solution().permute([1])` => `[[1]]`
- `len(Solution().permute([1, 2, 3, 4, 5]))` => `120`

## Understanding
There are n! permutations, each of length n, so O(n · n!) is the floor. The difference from subsets/combinations: `[1,2]` and `[2,1]` are **different** answers here, so every level considers every unused element.

## Approach 1: Insert into every position
### Intuition
Build permutations of the first i elements, then insert the next element into every gap of each one.

```csharp
public class Solution {
    public IList<IList<int>> Permute(int[] nums) {
        var res = new List<List<int>> { new List<int>() };
        foreach (int x in nums) {
            var next = new List<List<int>>();
            foreach (var p in res)
                for (int pos = 0; pos <= p.Count; pos++) {
                    var q = new List<int>(p);
                    q.Insert(pos, x);
                    next.Add(q);
                }
            res = next;
        }
        return res.Cast<IList<int>>().ToList();
    }
}
```

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        res.add(new ArrayList<>());
        for (int x : nums) {
            List<List<Integer>> next = new ArrayList<>();
            for (List<Integer> p : res)
                for (int pos = 0; pos <= p.size(); pos++) {
                    List<Integer> q = new ArrayList<>(p);
                    q.add(pos, x);
                    next.add(q);
                }
            res = next;
        }
        return res;
    }
}
```

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        res = [[]]
        for x in nums:
            res = [p[:pos] + [x] + p[pos:] for p in res for pos in range(len(p) + 1)]
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> res{{}};
        for (int x : nums) {                       // insert x into every gap
            vector<vector<int>> next;
            for (auto& p : res)
                for (size_t pos = 0; pos <= p.size(); pos++) {
                    vector<int> q = p;
                    q.insert(q.begin() + pos, x);
                    next.push_back(q);
                }
            res = next;
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(n · n!)
- **Space:** O(n · n!) — the intermediate lists

## Approach 2: Backtracking with a used array
### Algorithm
1. If `path` has n elements, record a copy.
2. Otherwise, for each `i` with `!used[i]`: mark it, append `nums[i]`, recurse, then pop and unmark.

```csharp
public class Solution {
    public IList<IList<int>> Permute(int[] nums) {
        var res = new List<IList<int>>();
        var path = new List<int>();
        var used = new bool[nums.Length];
        void Dfs() {
            if (path.Count == nums.Length) { res.Add(new List<int>(path)); return; }
            for (int i = 0; i < nums.Length; i++) {
                if (used[i]) continue;
                used[i] = true; path.Add(nums[i]);
                Dfs();
                used[i] = false; path.RemoveAt(path.Count - 1);
            }
        }
        Dfs();
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true; path.add(nums[i]);
            dfs(nums, used, path, res);
            used[i] = false; path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        res, path, used = [], [], [False] * len(nums)

        def dfs():
            if len(path) == len(nums):
                res.append(list(path))
                return
            for i in range(len(nums)):
                if used[i]:
                    continue
                used[i] = True; path.append(nums[i])
                dfs()
                used[i] = False; path.pop()

        dfs()
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> res;
        vector<int> path;
        vector<bool> used(nums.size(), false);
        dfs(nums, used, path, res);
        return res;
    }
private:
    void dfs(const vector<int>& nums, vector<bool>& used, vector<int>& path, vector<vector<int>>& res) {
        if (path.size() == nums.size()) { res.push_back(path); return; }
        for (size_t i = 0; i < nums.size(); i++) {
            if (used[i]) continue;
            used[i] = true; path.push_back(nums[i]);
            dfs(nums, used, path, res);
            used[i] = false; path.pop_back();
        }
    }
};
```

### Dry run — `[1,2,3]` (first branch)
| path | used | next options |
|------|------|--------------|
| [] | — | 1, 2, 3 |
| [1] | 1 | 2, 3 |
| [1,2] | 1, 2 | 3 → **[1,2,3]** |
| [1,3] | 1, 3 | 2 → **[1,3,2]** |
| [2] | 2 | 1, 3 → … |

### Complexity
- **Time:** O(n · n!)
- **Space:** O(n) besides the output

## Explain
Give Approach 2 and contrast it with *Subsets*: a start index says "order doesn't matter", a `used[]` array says "order matters". For inputs with duplicates (*Permutations II*), sort and skip `nums[i] == nums[i−1]` when `used[i−1]` is false.
