## When greedy works
Greedy takes the best-looking choice now and never undoes it. It's only correct when you can prove a local best choice never hurts the final answer — try a counter-example before trusting it.

## Kadane's algorithm
Maximum subarray sum: extend the current run, or restart when it goes negative.

```csharp
int MaxSubArray(int[] nums)
{
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.Length; i++) { cur = Math.Max(nums[i], cur + nums[i]); best = Math.Max(best, cur); }
    return best;
}
```

## Jump game reasoning
Track the farthest index reachable so far. If you ever stand beyond it, you're stuck.

```csharp
bool CanJump(int[] nums)
{
    int far = 0;
    for (int i = 0; i < nums.Length; i++) { if (i > far) return false; far = Math.Max(far, i + nums[i]); }
    return true;
}
```
