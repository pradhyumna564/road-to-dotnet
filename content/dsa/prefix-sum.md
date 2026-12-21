## What is a prefix sum?
A **prefix sum** array stores running totals: `prefix[i]` is the sum of the first `i` elements. Building it takes one O(n) pass. After that, the sum of **any** range `[l, r]` costs one subtraction:

`sum(l..r) = prefix[r + 1] − prefix[l]`

Without it, each range query loops over the range in O(n). With it, every query is O(1). That matters as soon as you have many queries, or a loop that keeps asking "what's the sum between these two points?".

```text
nums   =    [3,  1,  4,  1,  5]
prefix = [0, 3,  4,  8,  9, 14]      prefix[i] = nums[0] + … + nums[i-1]

sum(1..3) = 1 + 4 + 1 = prefix[4] − prefix[1] = 9 − 3 = 6
```

The leading `0` means the empty prefix, which has sum 0. It removes the special case for ranges that start at index 0.

> Remember: `prefix` has **n + 1** entries, and the sum of `nums[l..r]` (inclusive) is `prefix[r+1] − prefix[l]`.

> **In real projects:** Running balances on a bank statement, cumulative sales for "revenue between two dates" dashboards (SQL: `SUM(x) OVER (ORDER BY day)`), and the summed-area tables image filters use to blur fast.

## When should you reach for it?
| Signal in the problem | Technique |
|---|---|
| Many "sum of range [l, r]" queries on an array that doesn't change | Prefix sum array |
| "Count / find subarrays whose sum equals K" (negatives allowed) | Prefix sum + hash map |
| "…sum divisible by K" / "…sum is a multiple of K" | Prefix sum mod K + hash map |
| "Equal number of 0s and 1s" (or of two kinds) | Map to ±1, then prefix sum + hash map |
| Many "add v to every element in [l, r]" updates, then read the results | Difference array |
| Sums over rectangles of a grid | 2D prefix sum |
| "Pivot / balance point" — left total equals right total | Running total vs. overall total |

If the array changes **between** queries, a plain prefix sum would need rebuilding every time. Use a Fenwick tree or segment tree instead; that's beyond this lesson.

> Remember: "subarray" + "sum" + negative numbers allowed → think prefix sums before sliding window (a window needs all values ≥ 0 to shrink correctly).

> **In real projects:** Analytics queries such as "orders between 9:00 and 17:00" against per-minute counters use pre-aggregated running totals for exactly this reason.

## Pattern 1 — Build once, answer range queries in O(1)
```csharp
int[] prefix = new int[nums.Length + 1];
for (int i = 0; i < nums.Length; i++) prefix[i + 1] = prefix[i] + nums[i];

int RangeSum(int l, int r) => prefix[r + 1] - prefix[l];   // inclusive l..r
```

```java
int[] prefix = new int[nums.length + 1];
for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];

int rangeSum(int l, int r) { return prefix[r + 1] - prefix[l]; }   // inclusive l..r
```

```python
prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)          # or: list(itertools.accumulate(nums, initial=0))

def range_sum(l, r):                        # inclusive l..r
    return prefix[r + 1] - prefix[l]
```

```cpp
vector<int> prefix(nums.size() + 1, 0);
for (size_t i = 0; i < nums.size(); i++) prefix[i + 1] = prefix[i] + nums[i];

int rangeSum(int l, int r) { return prefix[r + 1] - prefix[l]; }   // inclusive l..r
```

> Remember: off-by-one errors are the main bug here. Always write down what `prefix[i]` means ("sum of the first i elements") before you use it.

> **In real projects:** Pre-computing cumulative totals once (in a materialised view or a cache) so a dashboard can answer thousands of date-range queries without rescanning raw rows.

## Pattern 2 — Balance points (left total vs right total)
You don't always need the whole prefix array. Keep the **total** and a running `left` sum. At index `i`, the right side is `total − left − nums[i]`. That finds pivots, equilibrium points and "split the array into two equal halves" in O(1) space.

```csharp
int total = nums.Sum(), left = 0;
for (int i = 0; i < nums.Length; i++)
{
    if (left == total - left - nums[i]) return i;   // left side equals right side
    left += nums[i];
}
return -1;
```

```java
int total = Arrays.stream(nums).sum(), left = 0;
for (int i = 0; i < nums.length; i++) {
    if (left == total - left - nums[i]) return i;   // left side equals right side
    left += nums[i];
}
return -1;
```

```python
total, left = sum(nums), 0
for i, x in enumerate(nums):
    if left == total - left - x:                    # left side equals right side
        return i
    left += x
return -1
```

```cpp
int total = accumulate(nums.begin(), nums.end(), 0), left = 0;
for (int i = 0; i < (int)nums.size(); i++) {
    if (left == total - left - nums[i]) return i;   // left side equals right side
    left += nums[i];
}
return -1;
```

> Remember: right = total − left − current. One running variable replaces the second array.

> **In real projects:** Splitting a batch of work into two halves with equal total weight, or finding the point where cumulative cost passes half the budget.

## Pattern 3 — Prefix sum + hash map (count subarrays with sum K)
A subarray `nums[j..i]` has sum `K` exactly when `prefix[i+1] − prefix[j] = K`, which rearranges to `prefix[j] = prefix[i+1] − K`. So walk once, keep a map of **how many times each prefix sum has appeared**, and at every step add `count[running − K]` to the answer. Seed the map with `{0: 1}` so that subarrays starting at index 0 are counted.

```csharp
var seen = new Dictionary<int, int> { [0] = 1 };
int running = 0, count = 0;
foreach (int x in nums)
{
    running += x;
    count += seen.GetValueOrDefault(running - k);    // earlier prefixes that complete a sum of k
    seen[running] = seen.GetValueOrDefault(running) + 1;
}
```

```java
Map<Integer, Integer> seen = new HashMap<>();
seen.put(0, 1);
int running = 0, count = 0;
for (int x : nums) {
    running += x;
    count += seen.getOrDefault(running - k, 0);     // earlier prefixes that complete a sum of k
    seen.merge(running, 1, Integer::sum);
}
```

```python
seen = Counter({0: 1})
running = count = 0
for x in nums:
    running += x
    count += seen[running - k]                       # earlier prefixes that complete a sum of k
    seen[running] += 1
```

```cpp
unordered_map<int, int> seen{{0, 1}};
int running = 0, count = 0;
for (int x : nums) {
    running += x;
    auto it = seen.find(running - k);               // earlier prefixes that complete a sum of k
    if (it != seen.end()) count += it->second;
    seen[running]++;
}
```

This is the *Two Sum* idea applied to prefix sums: look up the complement you need among the values you've already seen.

**Variations:**
- **Divisible by K:** two prefixes with the same `running mod K` enclose a subarray divisible by K. Count equal remainders.
- **Longest subarray** instead of count: store the **first index** where each prefix value appeared, and maximise `i − firstIndex[running − K]`.
- **Equal 0s and 1s:** replace each 0 with −1. "Equal counts" then means "sum = 0".

> Remember: seed the map with prefix 0 (count 1 for counting problems, index −1 for length problems). Forgetting it misses every subarray that starts at index 0.

> **In real projects:** "How many time windows had net zero change?" in ledger reconciliation, and finding periods where inflows exactly matched outflows.

## Pattern 4 — Difference array (many range updates)
This is the reverse problem: many updates of the form "add v to every element in [l, r]", followed by reading the final array. Rather than touching r − l + 1 cells per update, record two marks: `diff[l] += v` and `diff[r+1] −= v`. One prefix-sum pass over `diff` at the end rebuilds every value.

```csharp
int[] diff = new int[n + 1];
foreach (var (l, r, v) in updates) { diff[l] += v; diff[r + 1] -= v; }
int[] result = new int[n];
for (int i = 0, run = 0; i < n; i++) { run += diff[i]; result[i] = run; }
```

```java
int[] diff = new int[n + 1];
for (int[] u : updates) { diff[u[0]] += u[2]; diff[u[1] + 1] -= u[2]; }   // u = {l, r, v}
int[] result = new int[n];
for (int i = 0, run = 0; i < n; i++) { run += diff[i]; result[i] = run; }
```

```python
diff = [0] * (n + 1)
for l, r, v in updates:
    diff[l] += v
    diff[r + 1] -= v
result = list(itertools.accumulate(diff[:n]))
```

```cpp
vector<int> diff(n + 1, 0);
for (auto& u : updates) { diff[u[0]] += u[2]; diff[u[1] + 1] -= u[2]; }   // u = {l, r, v}
vector<int> result(n);
for (int i = 0, run = 0; i < n; i++) { run += diff[i]; result[i] = run; }
```

That's O(n + number of updates), instead of O(n × updates).

> Remember: the prefix sum turns a difference array back into values. Ranges in, one pass out.

> **In real projects:** Booking systems (seats taken per flight segment), counting overlapping meetings per minute, and calendar occupancy: "add one guest to every night from check-in to check-out".

## Pattern 5 — 2D prefix sums (rectangles)
Extend the idea to grids. `P[r][c]` is the sum of the rectangle from `(0,0)` to `(r−1, c−1)`. You build it with inclusion–exclusion, and each rectangle query is then four lookups:

`sum = P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1]`

```csharp
int[,] P = new int[rows + 1, cols + 1];
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
        P[r + 1, c + 1] = grid[r][c] + P[r, c + 1] + P[r + 1, c] - P[r, c];
```

```java
int[][] P = new int[rows + 1][cols + 1];
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
        P[r + 1][c + 1] = grid[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
```

```python
P = [[0] * (cols + 1) for _ in range(rows + 1)]
for r in range(rows):
    for c in range(cols):
        P[r + 1][c + 1] = grid[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]
```

```cpp
vector<vector<int>> P(rows + 1, vector<int>(cols + 1, 0));
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
        P[r + 1][c + 1] = grid[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
```

The `− P[r][c]` term is there because the block above and the block to the left both contain the top-left corner, so it gets added twice.

> Remember: add the two neighbouring blocks and subtract the overlap when building; for a query, subtract the two strips and add the corner back.

> **In real projects:** Summed-area tables in image processing (box blur, face detection), heat maps that sum events over geographic tiles, and fast "total in this region" queries on a game map.

## Complexity at a glance
| Technique | Build | Query / result | Space |
|---|---|---|---|
| 1D prefix array | O(n) | O(1) per range | O(n) |
| Balance point | O(n) | — | O(1) |
| Prefix + hash map (count sum = K) | O(n) | — | O(n) |
| Difference array (U updates) | O(n + U) | one final pass | O(n) |
| 2D prefix | O(R·C) | O(1) per rectangle | O(R·C) |

## Common mistakes
- **Off-by-one** between `prefix[i]` meaning "including i" and "before i". Pick the n + 1 convention and stick to it.
- **Forgetting the seed** `{0: 1}` (or `{0: -1}` when storing indexes) in hash-map problems.
- **Updating the map before querying it.** With K = 0, every element would then pair with itself.
- **Negative remainders.** In C# and Java, `-3 % 5 == -3`. Normalise with `((x % k) + k) % k`. Python's `%` is already non-negative.
- **Overflow.** Prefix sums of 10^5 values up to 10^9 need `long`.
- **Using a sliding window when values can be negative.** Shrinking the window no longer reliably lowers the sum, so use prefix + hash map instead.

> Remember: when the input can contain negatives, a sliding window usually isn't safe. Prefix sums are.

## Prefix sum vs sliding window vs two pointers
| | Prefix sum (+ map) | Sliding window | Two pointers |
|---|---|---|---|
| Works with negatives? | yes | usually not (for sum targets) | depends |
| Exact sum = K, count all | ✓ natural | only if all ≥ 0 | — |
| Longest/shortest window with a constraint | sometimes | ✓ natural | — |
| Extra space | O(n) | O(1)–O(k) | O(1) |

## How to practise this lesson
1480 and 303 build the prefix array. 724 is the balance-point trick. 560 is **the** key problem of the lesson (prefix + map), and 974, 523, 525 and 930 are four twists on it. 1109 is the difference array, and 304 → 1074 take it to two dimensions. 1074 is 560 run over every pair of rows.

## Interview answers
**What is a prefix sum and why is it useful?** An array of running totals built in O(n). Any range sum then becomes one subtraction, `prefix[r+1] − prefix[l]`, so q queries cost O(n + q) instead of O(n·q).

**How do you count subarrays with sum K when there are negative numbers?** Walk once with a running sum and a hash map of how often each prefix sum has occurred, seeded with `{0: 1}`. At each step add `count[running − K]`. It's O(n), and unlike a sliding window it works with negatives.

**What is a difference array?** The inverse of a prefix sum. To add v to a range [l, r], do `diff[l] += v` and `diff[r+1] −= v`. A final prefix-sum pass gives every value. It makes each range update O(1).

**Prefix sum vs sliding window?** A sliding window needs the condition to change monotonically as the window grows (all values ≥ 0 for sums). Prefix sum + hash map handles arbitrary values and exact targets, at the cost of O(n) memory.
