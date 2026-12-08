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

## Subsets and permutations
Subsets: each element is in or out → 2ⁿ. Permutations: pick any unused element for each position → n!.

## Pruning
Stop exploring a branch as soon as it can't lead to an answer (e.g. the running sum already exceeds the target).

## Handling duplicates
Sort first; skip `nums[i]` if it equals `nums[i-1]` at the same recursion level.

> Pattern hint: "all combinations/permutations/partitions", N-Queens, word search → backtracking.
