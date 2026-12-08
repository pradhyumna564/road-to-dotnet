## Array traversal
Most array problems are one pass with some state carried along.

```csharp
int max = int.MinValue;
foreach (var x in nums) max = Math.Max(max, x);
```

```java
int max = Integer.MIN_VALUE;
for (int x : nums) max = Math.max(max, x);
```

```python
best = float("-inf")
for x in nums:
    best = max(best, x)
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

```java
boolean containsDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int n : nums) if (!seen.add(n)) return true;
    return false;
}
```

```python
def contains_duplicate(nums):
    seen = set()
    for n in nums:
        if n in seen:
            return True
        seen.add(n)
    return False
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

```java
int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> index = new HashMap<>();   // value -> index
    for (int i = 0; i < nums.length; i++) {
        Integer j = index.get(target - nums[i]);
        if (j != null) return new int[] { j, i };
        index.put(nums[i], i);
    }
    return new int[0];
}
```

```python
def two_sum(nums, target):
    index = {}                         # value -> index
    for i, x in enumerate(nums):
        if target - x in index:
            return [index[target - x], i]
        index[x] = i
    return []
```

> **In real projects:** Counting page views per URL or orders per product in memory before writing a report.

## Bucket sort idea
When values are bounded (counts ≤ n), put items in buckets by count instead of sorting — O(n). Used in *Top K Frequent Elements*.

> Pattern hint: "pairs that sum to", "duplicates", "anagram", "frequency" → hashing.

> **In real projects:** "Top 10 most frequent search terms" without fully sorting millions of entries.
