## Building a prefix array
`prefix[i]` = sum of the first `i` elements. Build once in O(n).

```csharp
int[] prefix = new int[nums.Length + 1];
for (int i = 0; i < nums.Length; i++) prefix[i + 1] = prefix[i] + nums[i];
```

## Range sum queries
Sum of `nums[l..r]` = `prefix[r + 1] - prefix[l]` → O(1) per query.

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

> Pattern hint: "subarray sum equals", "range sum", "balance point" → prefix sums.
