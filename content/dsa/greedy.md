## When greedy works
Greedy takes the best-looking choice now and never undoes it. It's only correct when you can prove a local best choice never hurts the final answer — try a counter-example before trusting it.

> **In real projects:** Choosing the fewest coins for change, or scheduling the most meetings into one room.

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

```java
int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) { cur = Math.max(nums[i], cur + nums[i]); best = Math.max(best, cur); }
    return best;
}
```

```python
def max_sub_array(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best
```

```cpp
int maxSubArray(const vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); i++) { cur = max(nums[i], cur + nums[i]); best = max(best, cur); }
    return best;
}
```

> **In real projects:** Finding the best period to have held a stock, or the most profitable run of days in sales data.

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

```java
boolean canJump(int[] nums) {
    int far = 0;
    for (int i = 0; i < nums.length; i++) { if (i > far) return false; far = Math.max(far, i + nums[i]); }
    return true;
}
```

```python
def can_jump(nums):
    far = 0
    for i, x in enumerate(nums):
        if i > far:
            return False
        far = max(far, i + x)
    return True
```

```cpp
bool canJump(const vector<int>& nums) {
    int far = 0;
    for (int i = 0; i < (int)nums.size(); i++) { if (i > far) return false; far = max(far, i + nums[i]); }
    return true;
}
```

> **In real projects:** Checking whether a delivery route can reach the destination with fuel stops along the way.
