## Array traversal
Most array problems are one pass with some state carried along.

```csharp
int max = int.MinValue;
foreach (var x in nums) max = Math.Max(max, x);
```

> **In real projects:** A single pass over today's transactions to find the largest payment or flag suspicious ones.

## HashSet for seen-before
"Have I seen this before?" → HashSet, turning O(n²) into O(n).

```csharp
bool ContainsDuplicate(int[] nums)
{
    var seen = new HashSet<int>();
    foreach (var n in nums) if (!seen.Add(n)) return true;
    return false;
}
```

> **In real projects:** Ignoring duplicate webhook deliveries by remembering event ids already processed.

## Dictionary for counting
```csharp
int[] TwoSum(int[] nums, int target)
{
    var index = new Dictionary<int, int>();      // value -> index
    for (int i = 0; i < nums.Length; i++)
    {
        if (index.TryGetValue(target - nums[i], out var j)) return [j, i];
        index[nums[i]] = i;
    }
    return [];
}
```

> **In real projects:** Counting page views per URL or orders per product in memory before writing a report.

## Bucket sort idea
When values are bounded (counts ≤ n), put items in buckets by count instead of sorting — O(n). Used in *Top K Frequent Elements*.

> Pattern hint: "pairs that sum to", "duplicates", "anagram", "frequency" → hashing.

> **In real projects:** "Top 10 most frequent search terms" without fully sorting millions of entries.
