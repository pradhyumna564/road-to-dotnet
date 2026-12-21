# 78. Subsets
note: Every node of the start-index recursion is a subset — record the path on entry, then try each later element, recurse with i + 1, and undo.
tags: Array, Backtracking, Bit Manipulation

## Problem
Given an array `nums` of **distinct** integers, return all of its subsets (the power set), including the empty set and the array itself. No subset may appear twice; the order of the subsets doesn't matter.

## Examples
**Example 1**
```text
Input:  nums = [1,2,3]
Output: [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]
```

**Example 2**
```text
Input:  nums = [0]
Output: [[],[0]]
```

## Constraints
- 1 ≤ nums.length ≤ 10
- −10 ≤ nums[i] ≤ 10; all values are distinct.

## Hint 1
For each element there are exactly two options: it's in the subset or it isn't. How many subsets does that give?

## Hint 2
2ⁿ subsets ↔ the numbers 0 … 2ⁿ − 1: bit i says whether `nums[i]` is included.

## Hint 3
Backtracking: record the current path, then for each index `i ≥ start` add `nums[i]`, recurse with `start = i + 1`, and remove it.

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

```cpp
class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {

    }
};
```

## Tests
- `sorted(map(sorted, Solution().subsets([1, 2, 3])))` => `[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]`
- `sorted(map(sorted, Solution().subsets([0])))` => `[[], [0]]`
- `len(Solution().subsets([1, 2, 3, 4, 5]))` => `32`

## Understanding
The output has 2ⁿ subsets, so no algorithm beats O(n · 2ⁿ) (each subset has to be written out). The task is to generate each exactly once. Values are distinct here; *Subsets II* adds duplicates.

## Approach 1: Bitmask
### Intuition
Count from 0 to 2ⁿ − 1; each number's bits pick a subset.

```csharp
public class Solution {
    public IList<IList<int>> Subsets(int[] nums) {
        int n = nums.Length;
        var res = new List<IList<int>>();
        for (int mask = 0; mask < (1 << n); mask++) {
            var sub = new List<int>();
            for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) sub.Add(nums[i]);
            res.Add(sub);
        }
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        int n = nums.length;
        List<List<Integer>> res = new ArrayList<>();
        for (int mask = 0; mask < (1 << n); mask++) {
            List<Integer> sub = new ArrayList<>();
            for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) sub.add(nums[i]);
            res.add(sub);
        }
        return res;
    }
}
```

```python
class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        n = len(nums)
        return [[nums[i] for i in range(n) if mask >> i & 1] for mask in range(1 << n)]
```

```cpp
class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        int n = nums.size();
        vector<vector<int>> res;
        for (int mask = 0; mask < (1 << n); mask++) {   // bit i set = take nums[i]
            vector<int> sub;
            for (int i = 0; i < n; i++) if (mask >> i & 1) sub.push_back(nums[i]);
            res.push_back(sub);
        }
        return res;
    }
};
```

### Complexity
- **Time:** O(n · 2ⁿ)
- **Space:** O(n) besides the output

## Approach 2: Backtracking with a start index
### Algorithm
1. `dfs(start)`: add a copy of `path` to the result.
2. For `i` from `start` to n − 1: append `nums[i]`, call `dfs(i + 1)`, pop.

```csharp
public class Solution {
    public IList<IList<int>> Subsets(int[] nums) {
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Dfs(int start) {
            res.Add(new List<int>(path));
            for (int i = start; i < nums.Length; i++) {
                path.Add(nums[i]);
                Dfs(i + 1);
                path.RemoveAt(path.Count - 1);
            }
        }
        Dfs(0);
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(nums, 0, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);
            dfs(nums, i + 1, path, res);
            path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        res, path = [], []

        def dfs(start):
            res.append(list(path))
            for i in range(start, len(nums)):
                path.append(nums[i])
                dfs(i + 1)
                path.pop()

        dfs(0)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        vector<vector<int>> res;
        vector<int> path;
        dfs(nums, 0, path, res);
        return res;
    }
private:
    void dfs(const vector<int>& nums, int start, vector<int>& path, vector<vector<int>>& res) {
        res.push_back(path);                       // every node of the tree is a subset
        for (int i = start; i < (int)nums.size(); i++) {
            path.push_back(nums[i]);
            dfs(nums, i + 1, path, res);
            path.pop_back();                       // undo the choice
        }
    }
};
```

### Dry run — `[1,2,3]`
| call | path recorded | next choices |
|------|---------------|--------------|
| dfs(0) | [] | 1, 2, 3 |
| dfs(1) | [1] | 2, 3 |
| dfs(2) | [1,2] | 3 |
| dfs(3) | [1,2,3] | — |
| dfs(3) | [1,3] | — |
| dfs(2) | [2] | 3 |
| dfs(3) | [2,3] | — |
| dfs(3) | [3] | — |

### Complexity
- **Time:** O(n · 2ⁿ)
- **Space:** O(n) recursion depth, besides the output

## Explain
Either approach is fine; the backtracking version is the one to know because it extends to *Subsets II*, *Combinations* and *Combination Sum* with one-line changes. Point out that the result count is 2ⁿ, so the complexity can't be improved.
