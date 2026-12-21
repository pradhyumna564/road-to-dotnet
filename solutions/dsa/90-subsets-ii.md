# 90. Subsets II
note: Sort, then run the subsets backtracking but skip nums[i] when it equals nums[i−1] and i > start — equal values may lead a branch only once per level.
tags: Array, Backtracking, Bit Manipulation

## Problem
Given an integer array `nums` that **may contain duplicates**, return all distinct subsets. Two subsets with the same values (as a multiset) count as the same and must appear only once. Any order is fine.

## Examples
**Example 1**
```text
Input:  nums = [1,2,2]
Output: [[],[1],[1,2],[1,2,2],[2],[2,2]]
```

**Example 2**
```text
Input:  nums = [0]
Output: [[],[0]]
```

## Constraints
- 1 ≤ nums.length ≤ 10
- −10 ≤ nums[i] ≤ 10

## Hint 1
Run plain *Subsets* on `[1,2,2]`: which subsets come out twice, and why?

## Hint 2
`[1,2]` appears once using the first 2 and once using the second. After sorting, equal values sit next to each other.

## Hint 3
In the loop at one recursion level, if `i > start` and `nums[i] == nums[i−1]`, skip it: that value already started a branch at this level.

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

```cpp
class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {

    }
};
```

## Tests
- `sorted(map(sorted, Solution().subsetsWithDup([1, 2, 2])))` => `[[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]`
- `sorted(map(sorted, Solution().subsetsWithDup([0])))` => `[[], [0]]`
- `sorted(map(sorted, Solution().subsetsWithDup([4, 4, 4, 1, 4])))` => `[[], [1], [1, 4], [1, 4, 4], [1, 4, 4, 4], [1, 4, 4, 4, 4], [4], [4, 4], [4, 4, 4], [4, 4, 4, 4]]`
- `len(Solution().subsetsWithDup([2, 1, 2, 1, 3]))` => `18`

## Understanding
With a value that appears c times, a subset can include it 0, 1, …, c times, so the number of distinct subsets is the product of (count + 1). For `[2,1,2,1,3]`: 3 · 3 · 2 = 18. The skip rule generates each multiset exactly once.

## Approach 1: Generate all, deduplicate with a set
### Intuition
Sort, generate all 2ⁿ subsets (each comes out in sorted order), and keep the distinct ones.

```csharp
public class Solution {
    public IList<IList<int>> SubsetsWithDup(int[] nums) {
        var a = nums.OrderBy(x => x).ToArray();
        var seen = new HashSet<string>();
        var res = new List<IList<int>>();
        for (int mask = 0; mask < (1 << a.Length); mask++) {
            var sub = new List<int>();
            for (int i = 0; i < a.Length; i++) if ((mask >> i & 1) == 1) sub.Add(a[i]);
            if (seen.Add(string.Join(",", sub))) res.Add(sub);
        }
        return res;
    }
}
```

```java
class Solution {
    public List<List<Integer>> subsetsWithDup(int[] nums) {
        int[] a = nums.clone();
        Arrays.sort(a);
        Set<List<Integer>> seen = new LinkedHashSet<>();
        for (int mask = 0; mask < (1 << a.length); mask++) {
            List<Integer> sub = new ArrayList<>();
            for (int i = 0; i < a.length; i++) if ((mask >> i & 1) == 1) sub.add(a[i]);
            seen.add(sub);
        }
        return new ArrayList<>(seen);
    }
}
```

```python
class Solution:
    def subsetsWithDup(self, nums: List[int]) -> List[List[int]]:
        a, n = sorted(nums), len(nums)
        seen = {tuple(a[i] for i in range(n) if mask >> i & 1) for mask in range(1 << n)}
        return [list(t) for t in seen]
```

```cpp
class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        vector<int> a = nums;
        sort(a.begin(), a.end());
        set<vector<int>> seen;                     // a set drops the duplicates
        for (int mask = 0; mask < (1 << a.size()); mask++) {
            vector<int> sub;
            for (size_t i = 0; i < a.size(); i++) if (mask >> i & 1) sub.push_back(a[i]);
            seen.insert(sub);
        }
        return vector<vector<int>>(seen.begin(), seen.end());
    }
};
```

### Complexity
- **Time:** O(n · 2ⁿ), even when there are far fewer distinct subsets.
- **Space:** O(n · 2ⁿ) for the set

## Approach 2: Backtracking that skips equal siblings
### Algorithm
1. Sort `nums`.
2. `dfs(start)`: record `path`; for `i` from `start`: if `i > start` and `nums[i] == nums[i−1]`, continue; else append, `dfs(i + 1)`, pop.

```csharp
public class Solution {
    public IList<IList<int>> SubsetsWithDup(int[] nums) {
        var a = nums.OrderBy(x => x).ToArray();
        var res = new List<IList<int>>();
        var path = new List<int>();
        void Dfs(int start) {
            res.Add(new List<int>(path));
            for (int i = start; i < a.Length; i++) {
                if (i > start && a[i] == a[i - 1]) continue;
                path.Add(a[i]);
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
    public List<List<Integer>> subsetsWithDup(int[] nums) {
        int[] a = nums.clone();
        Arrays.sort(a);
        List<List<Integer>> res = new ArrayList<>();
        dfs(a, 0, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] a, int start, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));
        for (int i = start; i < a.length; i++) {
            if (i > start && a[i] == a[i - 1]) continue;
            path.add(a[i]);
            dfs(a, i + 1, path, res);
            path.remove(path.size() - 1);
        }
    }
}
```

```python
class Solution:
    def subsetsWithDup(self, nums: List[int]) -> List[List[int]]:
        a = sorted(nums)
        res, path = [], []

        def dfs(start):
            res.append(list(path))
            for i in range(start, len(a)):
                if i > start and a[i] == a[i - 1]:
                    continue                       # this value already led a branch here
                path.append(a[i])
                dfs(i + 1)
                path.pop()

        dfs(0)
        return res
```

```cpp
class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        vector<int> a = nums;
        sort(a.begin(), a.end());
        vector<vector<int>> res;
        vector<int> path;
        dfs(a, 0, path, res);
        return res;
    }
private:
    void dfs(const vector<int>& a, int start, vector<int>& path, vector<vector<int>>& res) {
        res.push_back(path);
        for (int i = start; i < (int)a.size(); i++) {
            if (i > start && a[i] == a[i - 1]) continue;   // same value at the same level: skip
            path.push_back(a[i]);
            dfs(a, i + 1, path, res);
            path.pop_back();
        }
    }
};
```

### Dry run — `[1,2,2]`
| call (start) | path recorded | loop |
|--------------|---------------|------|
| 0 | [] | 1; 2 (i=1); 2 (i=2) **skipped** |
| 1 | [1] | 2 (i=1); 2 (i=2) **skipped** |
| 2 | [1,2] | 2 (i=2, i == start → allowed) |
| 3 | [1,2,2] | — |
| 2 | [2] | 2 (i=2, allowed) |
| 3 | [2,2] | — |

### Complexity
- **Time:** O(n · 2ⁿ) worst case (all distinct), and proportional to the number of distinct subsets otherwise.
- **Space:** O(n) besides the output

## Explain
Give Approach 2 and explain why the condition is `i > start` and not `i > 0`: the second 2 must still be usable **deeper** in the same path (giving `[2,2]`); it's only banned as a sibling of the first 2 at the same level.
