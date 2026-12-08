## Choose / explore / un-choose template
```csharp
IList<IList<int>> Subsets(int[] nums)
{
    var res = new List<IList<int>>(); var cur = new List<int>();
    void Dfs(int i)
    {
        if (i == nums.Length) { res.Add(new List<int>(cur)); return; }
        cur.Add(nums[i]); Dfs(i + 1);              // choose
        cur.RemoveAt(cur.Count - 1); Dfs(i + 1);   // un-choose, explore without it
    }
    Dfs(0);
    return res;
}
```

```java
List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(nums, 0, new ArrayList<>(), res);
    return res;
}
void dfs(int[] nums, int i, List<Integer> cur, List<List<Integer>> res) {
    if (i == nums.length) { res.add(new ArrayList<>(cur)); return; }
    cur.add(nums[i]); dfs(nums, i + 1, cur, res);              // choose
    cur.remove(cur.size() - 1); dfs(nums, i + 1, cur, res);    // un-choose, explore without it
}
```

```python
def subsets(nums):
    res, cur = [], []
    def dfs(i):
        if i == len(nums):
            res.append(cur[:])
            return
        cur.append(nums[i]); dfs(i + 1)   # choose
        cur.pop(); dfs(i + 1)             # un-choose, explore without it
    dfs(0)
    return res
```

> **In real projects:** Solvers for timetables and seating plans try a choice, go deeper, and undo it when it fails.

## Subsets and permutations
Subsets: each element is in or out → 2ⁿ. Permutations: pick any unused element for each position → n!.

> **In real projects:** Generating every combination of discount codes or product bundles to test pricing rules.

## Pruning
Stop exploring a branch as soon as it can't lead to an answer (e.g. the running sum already exceeds the target).

> **In real projects:** A meeting-scheduler stops exploring as soon as a slot clashes, instead of trying every full calendar.

## Handling duplicates
Sort first; skip `nums[i]` if it equals `nums[i-1]` at the same recursion level.

> Pattern hint: "all combinations/permutations/partitions", N-Queens, word search → backtracking.

> **In real projects:** Generating unique test cases when the input list has repeated values.
