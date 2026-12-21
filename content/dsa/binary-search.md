## What is binary search?
Binary search finds something in a **sorted** (or otherwise ordered) space by looking at the middle and throwing away the half that can't contain the answer. Each step halves the space, so 1,000,000 elements take about 20 steps: **O(log n)**.

```text
find 23 in  [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
             lo            mid               hi      16 < 23 → search the right half
                               lo   mid      hi      38 > 23 → search the left half
                               lo/mid                23 found
```

The real skill isn't the idea. It's writing the loop so it never misses the answer, never loops forever, and returns the right index at the boundaries.

> Remember: binary search works whenever you can look at one point and decide **which side** the answer is on. That doesn't require a sorted array, only a yes/no question whose answers flip once.

> **In real projects:** Database B-tree indexes, `git bisect` (find the commit that broke the build), `Array.BinarySearch` / `List<T>.BinarySearch`, finding a row by timestamp in logs, and tuning a parameter (largest batch size that still fits in memory) all use it.

## When should you reach for it?
| Signal in the problem | Pattern |
|---|---|
| Sorted array, "find target / insert position" | Classic or lower bound |
| "First / last position", "how many ≤ x" | Lower / upper bound |
| Sorted then **rotated** | Rotated-array search |
| "Find a peak", "the single element", unsorted but with a local rule | Search on a local property |
| "Minimum speed / capacity / days such that it's possible" | Binary search on the answer |
| "Minimise the maximum" or "maximise the minimum" | Binary search on the answer |
| Value at a time ("as of timestamp t") | Upper bound in a sorted list per key |
| O(log n) required on two sorted arrays | Partition search |
| n up to 10^9 or values up to 10^9 and O(n) is too slow | Something logarithmic, usually binary search |

> Remember: "minimum X such that feasible(X)" where a bigger X is always at least as feasible is the strongest hint there is.

> **In real projects:** Load testing tools binary-search the highest request rate that still meets the latency target, because "meets the target" flips once as the rate grows.

## Pattern 1 — Classic search for an exact value
Keep a closed range `[lo, hi]` that still might contain the target. Stop when it's empty.

```csharp
int lo = 0, hi = nums.Length - 1;
while (lo <= hi)
{
    int mid = lo + (hi - lo) / 2;          // avoids int overflow of (lo + hi)
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;
```

```java
int lo = 0, hi = nums.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;          // avoids int overflow of (lo + hi)
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;
```

```python
lo, hi = 0, len(nums) - 1
while lo <= hi:
    mid = (lo + hi) // 2                   # Python ints don't overflow
    if nums[mid] == target:
        return mid
    if nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
return -1
```

```cpp
int lo = 0, hi = (int)nums.size() - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;          // avoids int overflow of (lo + hi)
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;
```

> Remember: `lo <= hi` with `mid ± 1` on both sides, and `mid = lo + (hi − lo) / 2` in C# and Java.

> **In real projects:** `Array.BinarySearch` returns the bitwise complement (`~index`) of the insertion point when the value is missing. Java's `Arrays.binarySearch` returns `−(insertion point) − 1`.

Practise with: *Binary Search*, *Search a 2D Matrix* (treat the matrix as one sorted array: `row = mid / cols`, `col = mid % cols`).

## Pattern 2 — Lower bound: the first index where a condition becomes true
Most binary-search problems are really "find the **first** index where `ok(i)` is true", where `ok` is false, false, …, true, true. Use a half-open range `[lo, hi)` and keep the answer inside it.

```csharp
// first index i with nums[i] >= target (nums.Length if none)
int lo = 0, hi = nums.Length;
while (lo < hi)
{
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] >= target) hi = mid;     // mid might be the answer — keep it
    else lo = mid + 1;                     // mid is definitely not the answer
}
return lo;
```

```java
// first index i with nums[i] >= target (nums.length if none)
int lo = 0, hi = nums.length;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] >= target) hi = mid;     // mid might be the answer — keep it
    else lo = mid + 1;                     // mid is definitely not the answer
}
return lo;
```

```python
# first index i with nums[i] >= target (len(nums) if none)
lo, hi = 0, len(nums)
while lo < hi:
    mid = (lo + hi) // 2
    if nums[mid] >= target:
        hi = mid                           # mid might be the answer — keep it
    else:
        lo = mid + 1                       # mid is definitely not the answer
return lo                                  # same as bisect.bisect_left(nums, target)
```

```cpp
// first index i with nums[i] >= target (nums.size() if none)
int lo = 0, hi = nums.size();
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] >= target) hi = mid;     // mid might be the answer — keep it
    else lo = mid + 1;                     // mid is definitely not the answer
}
return lo;                                 // same as lower_bound(nums.begin(), nums.end(), target) - nums.begin()
```

| Question | Condition `ok(i)` |
|---|---|
| Insert position / first ≥ target (lower bound) | `nums[i] >= target` |
| First > target (upper bound) | `nums[i] > target` |
| Last position of target | (first > target) − 1 |
| Count of target | upper bound − lower bound |
| Integer square root | last `x` with `x·x ≤ n` = (first `x` with `x·x > n`) − 1 |

> Remember: `while (lo < hi)`, `hi = mid` when `mid` could be the answer, `lo = mid + 1` when it can't. The loop ends with `lo == hi`, the answer. No `−1` special cases.

> **In real projects:** Python's `bisect_left` / `bisect_right`, C++'s `lower_bound`, and .NET's `SortedList` lookups are exactly this. Time-series stores use it to find the first sample at or after a timestamp.

Practise with: *Search Insert Position*, *Sqrt(x)*, *Find First and Last Position*.

## Pattern 3 — Rotated sorted arrays
A sorted array rotated at an unknown point (`[4,5,6,7,0,1,2]`) is two sorted runs. At any `mid`, **at least one half is sorted**. Check which one, see whether the target is inside that sorted half, and discard the other half.

To find the minimum (the rotation point), compare `nums[mid]` with `nums[hi]`: if `nums[mid] > nums[hi]`, the drop is to the right of `mid`.

```csharp
int lo = 0, hi = nums.Length - 1;
while (lo < hi)
{
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1;   // minimum is right of mid
    else hi = mid;                            // mid could be the minimum
}
return nums[lo];
```

```java
int lo = 0, hi = nums.length - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1;   // minimum is right of mid
    else hi = mid;                            // mid could be the minimum
}
return nums[lo];
```

```python
lo, hi = 0, len(nums) - 1
while lo < hi:
    mid = (lo + hi) // 2
    if nums[mid] > nums[hi]:
        lo = mid + 1                          # minimum is right of mid
    else:
        hi = mid                              # mid could be the minimum
return nums[lo]
```

```cpp
int lo = 0, hi = (int)nums.size() - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1;   // minimum is right of mid
    else hi = mid;                            // mid could be the minimum
}
return nums[lo];
```

> Remember: compare with `nums[hi]`, not `nums[lo]`. Comparing with `lo` fails when the array isn't rotated at all.

> **In real projects:** Circular buffers (ring-buffer logs) are "rotated" sorted data: the oldest entry is somewhere in the middle, and finding it is this exact search.

Practise with: *Find Minimum in Rotated Sorted Array*, *Search in Rotated Sorted Array*.

## Pattern 4 — Searching on a local property
The array doesn't have to be sorted. You only need a test at `mid` that tells you which side **certainly** contains an answer.
- **Peak:** if `nums[mid] < nums[mid + 1]`, you're on an upward slope, so a peak exists to the right; otherwise one exists at `mid` or to its left.
- **Single element among pairs:** before the single element, pairs start at even indexes; after it, at odd ones. Check whether `mid`'s pair is intact.

```csharp
int lo = 0, hi = nums.Length - 1;
while (lo < hi)
{
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;  // climbing: a peak lies right
    else hi = mid;                                // falling: mid or left is a peak
}
return lo;
```

```java
int lo = 0, hi = nums.length - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;  // climbing: a peak lies right
    else hi = mid;                                // falling: mid or left is a peak
}
return lo;
```

```python
lo, hi = 0, len(nums) - 1
while lo < hi:
    mid = (lo + hi) // 2
    if nums[mid] < nums[mid + 1]:
        lo = mid + 1                              # climbing: a peak lies right
    else:
        hi = mid                                  # falling: mid or left is a peak
return lo
```

```cpp
int lo = 0, hi = (int)nums.size() - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;  // climbing: a peak lies right
    else hi = mid;                                // falling: mid or left is a peak
}
return lo;
```

> Remember: binary search needs a **decision**, not sorted data. Ask: "looking only at `mid` and a neighbour, can I prove the answer is on one side?"

> **In real projects:** `git bisect` works on an unsorted history. The only property it needs is "good before the bad commit, bad after it".

Practise with: *Find Peak Element*, *Single Element in a Sorted Array*.

## Pattern 5 — Binary search on the answer
When the question is "the **minimum** value `x` such that `feasible(x)`", and a larger `x` is never less feasible, binary-search over `x` itself. Write `feasible(x)` as a simple greedy check (usually O(n)), then find the first `x` where it's true with the lower-bound template.

```csharp
// minimum eating speed so all piles finish within h hours
int lo = 1, hi = piles.Max();
while (lo < hi)
{
    int k = lo + (hi - lo) / 2;
    long hours = 0;
    foreach (int p in piles) hours += (p + k - 1) / k;   // ceil(p / k)
    if (hours <= h) hi = k;                             // fast enough — try slower
    else lo = k + 1;                                     // too slow
}
return lo;
```

```java
// minimum eating speed so all piles finish within h hours
int lo = 1, hi = Arrays.stream(piles).max().getAsInt();
while (lo < hi) {
    int k = lo + (hi - lo) / 2;
    long hours = 0;
    for (int p : piles) hours += (p + k - 1) / k;        // ceil(p / k)
    if (hours <= h) hi = k;                             // fast enough — try slower
    else lo = k + 1;                                     // too slow
}
return lo;
```

```python
# minimum eating speed so all piles finish within h hours
lo, hi = 1, max(piles)
while lo < hi:
    k = (lo + hi) // 2
    hours = sum((p + k - 1) // k for p in piles)         # ceil(p / k)
    if hours <= h:
        hi = k                                           # fast enough — try slower
    else:
        lo = k + 1                                       # too slow
return lo
```

```cpp
// minimum eating speed so all piles finish within h hours
int lo = 1, hi = *max_element(piles.begin(), piles.end());
while (lo < hi) {
    int k = lo + (hi - lo) / 2;
    long long hours = 0;
    for (int p : piles) hours += (p + k - 1) / k;      // ceil(p / k)
    if (hours <= h) hi = k;                           // fast enough — try slower
    else lo = k + 1;                                  // too slow
}
return lo;
```

Choosing the range: `lo` = the smallest answer that could possibly work (for ship capacity, the heaviest package), `hi` = an answer that certainly works (the sum of all packages).

> Remember: the recipe is (1) the answer range, (2) a monotonic `feasible(x)`, (3) the lower-bound template. Total O(n · log(range)).

> **In real projects:** Capacity planning ("smallest instance count that keeps p99 under 200 ms"), choosing a compression level or a batch size, and tuning rate limits are all binary searches on the answer with a simulation as the feasibility check.

Practise with: *Koko Eating Bananas*, *Capacity To Ship Packages Within D Days*, *Split Array Largest Sum*.

## Pattern 6 — Partition search
*Median of Two Sorted Arrays* binary-searches **how many elements to take from the smaller array** for the left half. A cut is right when everything on the left is ≤ everything on the right: `A[i−1] ≤ B[j]` and `B[j−1] ≤ A[i]`. If `A[i−1]` is too big, take fewer from A; otherwise take more.

> Remember: when you need O(log(min(m, n))) on two sorted arrays, search over the partition of the smaller one.

> **In real projects:** Distributed databases find a global percentile (p50/p99) across sorted shards with the same partition reasoning, without merging the data.

## Complexity at a glance
| Pattern | Time | Space |
|---|---|---|
| Classic / lower bound / rotated / peak | O(log n) | O(1) |
| 2D matrix as one array | O(log(m·n)) | O(1) |
| Binary search on the answer | O(n · log(range)) | O(1) |
| Time-based store (`get`) | O(log k) per query | O(total entries) |
| Median of two arrays | O(log(min(m, n))) | O(1) |

## Common mistakes
- **Infinite loops:** with `while (lo < hi)` you must use `lo = mid + 1` (never `lo = mid`) when `mid` rounds down.
- **Mixing templates:** `lo <= hi` belongs with `hi = mid − 1`, and `lo < hi` belongs with `hi = mid`. Pick one per problem.
- **Overflow:** `(lo + hi) / 2` can overflow `int` in C#/Java when both are near 2^31. Use `lo + (hi − lo) / 2`. In *Sqrt(x)*, `mid * mid` needs `long`.
- **Wrong `hi` for insert positions:** the answer can be `n` (insert at the end), so start with `hi = n`, not `n − 1`.
- **Non-monotonic predicates:** binary search on the answer only works if feasibility never flips back. Check that "bigger is never worse".
- **Ceiling division:** `p / k` rounds down. Hours per pile is `(p + k − 1) / k`.
- **Duplicates in rotated arrays** break the "one half is sorted" test (*Search in Rotated Sorted Array II*). Then you can only shrink by one when `nums[lo] == nums[mid] == nums[hi]`.

## Binary search vs two pointers vs hashing
| Technique | Needs | Cost per query |
|---|---|---|
| Binary search | Sorted data or a monotonic predicate | O(log n), works for "≤ x" and "closest" queries |
| Two pointers | Sorted data, a pair/range relation | O(n) for the whole scan |
| Hash map | Exact-match lookups only | O(1), but no ordering, ranges or "nearest" |

If you only need "is x present?", a hash set wins. If you need "first ≥ x", "how many < x" or "closest to x", you need order, so use binary search (or a sorted structure such as `SortedSet`/`TreeMap`).

## How to practise this lesson
Learn **one** template well (the lower-bound `lo < hi` version handles almost everything), then do the problems in order. Easy: exact and insert positions. Medium: rotated arrays and local properties (no sorted array, just a decision). Then binary search on the answer, where the work is writing `feasible(x)`. Before coding, always write down: the range `[lo, hi]`, what `ok(mid)` means, and which side keeps `mid`.

## Interview answers
**Why is binary search O(log n), and what does it require?**
Every comparison discards half of the remaining candidates, so after k steps n/2^k remain, and that reaches 1 after log₂ n steps. It requires a way to decide, from one probe, which half can't contain the answer: sorted data, or more generally a predicate that is false then true (monotonic).

**How do you avoid off-by-one errors and infinite loops?**
Use one template and its invariant consistently. My default: half-open `[lo, hi)` with `while (lo < hi)`, `hi = mid` when `mid` may be the answer and `lo = mid + 1` when it can't. Because `mid` rounds down, `lo` always moves or `hi` shrinks, so the loop terminates, and it ends with `lo == hi` at the first true index. I also test with 1- and 2-element inputs.

**What is "binary search on the answer"?**
Instead of searching an array, you search the range of possible answers (speeds, capacities, maximum sums). You write a function `feasible(x)` that checks, usually greedily in O(n), whether `x` works, and that's monotonic (if `x` works, anything larger works). Then the lower-bound search finds the smallest feasible `x` in O(n log range).

**How do you search a rotated sorted array?**
At every `mid`, one of the two halves is sorted; you can tell by comparing `nums[lo]` with `nums[mid]`. If the target lies within the sorted half's range, search there; otherwise search the other half. That's still O(log n). To find the rotation point (the minimum), compare `nums[mid]` with `nums[hi]`.
