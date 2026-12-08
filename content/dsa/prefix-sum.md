## Building a prefix array
`prefix[i]` = sum of the first `i` elements. Build once in O(n).

```csharp
int[] prefix = new int[nums.Length + 1];
for (int i = 0; i < nums.Length; i++) prefix[i + 1] = prefix[i] + nums[i];
```

```java
int[] prefix = new int[nums.length + 1];
for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
```

```python
prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)      # or: list(itertools.accumulate(nums, initial=0))
```

> **In real projects:** Pre-computing cumulative daily sales once so any date range total is instant.

## Range sum queries
Sum of `nums[l..r]` = `prefix[r + 1] - prefix[l]` → O(1) per query.

> **In real projects:** Analytics dashboards answering "revenue between day X and Y" for any range in O(1).

## Prefix sum + hash map
Count subarrays with sum k: if `prefix[j] - prefix[i] = k`, then `prefix[i] = prefix[j] - k`. Count earlier prefixes in a dictionary.

```csharp
int SubarraySum(int[] nums, int k)
{
    var count = new Dictionary<int, int> { [0] = 1 };
    int sum = 0, result = 0;
    foreach (var n in nums)
    {
        sum += n;
        result += count.GetValueOrDefault(sum - k);
        count[sum] = count.GetValueOrDefault(sum) + 1;
    }
    return result;
}
```

```java
int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    count.put(0, 1);
    int sum = 0, result = 0;
    for (int n : nums) {
        sum += n;
        result += count.getOrDefault(sum - k, 0);
        count.merge(sum, 1, Integer::sum);
    }
    return result;
}
```

```python
def subarray_sum(nums, k):
    count = Counter({0: 1})
    total = result = 0
    for n in nums:
        total += n
        result += count[total - k]
        count[total] += 1
    return result
```

> Pattern hint: "subarray sum equals", "range sum", "balance point" → prefix sums.

> **In real projects:** Finding periods where spending added up to exactly a budget amount.
