## What is the two-pointer technique?
A **pointer** here is just an index into an array or string. The technique keeps **two** indexes and moves them through the data by a rule, so that each step rules out a whole group of answers. Many problems that look like they need a double loop, checking every pair `(i, j)` in O(n²), become a single O(n) pass this way.

Take a sorted array where you need two numbers that add up to 10. Brute force tries every pair. Two pointers start at the smallest and largest values. If their sum is too small, the smallest value can't work with *anything*, since it already has the largest partner, so drop it. If the sum is too big, drop the largest. Every step throws away one element for good, so after at most n steps you're done.

```text
nums = [1, 3, 4, 6, 8, 11], target = 10
 L=1                 R=11   sum 12 > 10 → R moves left
 L=1            R=8         sum  9 < 10 → L moves right
    L=3         R=8         sum 11 > 10 → R moves left
    L=3      R=6            sum  9 < 10 → L moves right
       L=4   R=6            sum 10 ✓
```

> Remember: two pointers are worth using when each move **provably discards** part of the search space. If you can't say why a move is safe, it probably isn't.

> **In real projects:** Merging two sorted lists, such as order histories from two systems or log files by timestamp, de-duplicating a sorted export, and comparing two versions of a sorted list (a diff) all use the same walk.

## When should you reach for it?
Look for these signals in a problem statement:

| Signal | Likely variant |
|---|---|
| Array is **sorted** (or you're allowed to sort) + find a pair/triplet with a sum | Opposite ends |
| "Palindrome", "reverse", compare from both ends | Opposite ends |
| "**In place**", "O(1) extra space", remove/move/compact elements | Read/write (same direction) |
| Two sorted arrays or strings that need merging or comparing | One pointer per array |
| "Pair people / items so that…" with a limit | Greedy pairing from both ends |
| Linked list cycle, middle node, k-th from end | Fast and slow (see the Linked list lesson) |

If the problem is about a **contiguous range** whose contents matter (sum of a subarray, longest substring with some property), that's usually *sliding window*. It's a close cousin, covered in the next lesson.

> Remember: sorted + pair → opposite ends; in-place → read/write; two sorted inputs → one pointer each.

> **In real projects:** Recognising the pattern is the point. Once you spot "sorted + pair", you write an O(n) loop where someone else would write a nested one that falls over at 10^5 rows.

## Pattern 1 — Opposite ends (converging pointers)
Start `l` at index 0 and `r` at the last index, and move them toward each other until they meet. At each step, look at the two elements and decide which pointer to move, or whether you've found the answer.

```csharp
int l = 0, r = nums.Length - 1;
while (l < r)
{
    int sum = nums[l] + nums[r];
    if (sum == target) return new[] { l, r };
    if (sum < target) l++;      // need bigger → drop the smallest
    else r--;                   // need smaller → drop the largest
}
return new[] { -1, -1 };
```

```java
int l = 0, r = nums.length - 1;
while (l < r) {
    int sum = nums[l] + nums[r];
    if (sum == target) return new int[] { l, r };
    if (sum < target) l++;      // need bigger → drop the smallest
    else r--;                   // need smaller → drop the largest
}
return new int[] { -1, -1 };
```

```python
l, r = 0, len(nums) - 1
while l < r:
    s = nums[l] + nums[r]
    if s == target:
        return [l, r]
    if s < target:
        l += 1          # need bigger → drop the smallest
    else:
        r -= 1          # need smaller → drop the largest
return [-1, -1]
```

```cpp
int l = 0, r = (int)nums.size() - 1;
while (l < r) {
    int s = nums[l] + nums[r];
    if (s == target) return {l, r};
    if (s < target) l++;        // need bigger → drop the smallest
    else r--;                   // need smaller → drop the largest
}
return {-1, -1};
```

The same loop with a different rule handles palindromes (compare `s[l]` and `s[r]`, then move both), *Container With Most Water* (move the shorter wall) and *Squares of a Sorted Array* (take the larger absolute value and fill the result from the back).

> Remember: `while (l < r)` for pairs of **different** positions; `while (l <= r)` when the middle element still needs handling on its own (Boats to Save People).

> **In real projects:** Checking whether a string or ID is symmetric, finding two prices that hit a budget in a sorted catalogue, or trimming whitespace from both ends of a buffer in place.

## Why is moving a pointer safe?
This is the question interviewers ask after you've written the code. Here's the argument for the sorted pair-sum. Say `nums[l] + nums[r] < target`. Every partner of `nums[l]` sits at an index ≤ `r`, so it's no bigger than `nums[r]`. That means **every** pair containing `nums[l]` is too small. `nums[l]` can't be in any answer, so `l++` loses nothing. The mirror argument covers `r--` when the sum is too big.

*Container With Most Water* uses the same shape of argument. If `h[l] ≤ h[r]`, any other container that uses line `l` is narrower **and** still capped at height `h[l]`, so it can't beat the one you just measured. Line `l` is finished.

> Remember: say it as "this element can't be part of a better answer, so I discard it". That one sentence is the proof.

> **In real projects:** The same habit, proving that a skipped branch can't contain the answer, is what makes optimisations like early exits in search code and index range scans safe.

## Pattern 2 — Read/write pointers (same direction)
Both pointers move left to right. `r` (read) visits every element; `w` (write) marks where the next **kept** element goes. Everything before `w` is the finished answer. This is how you filter or compact an array in place with O(1) extra space.

```csharp
// keep only the elements that pass a test, in order; return the new length
int w = 0;
for (int r = 0; r < nums.Length; r++)
{
    if (Keep(nums[r]))
        nums[w++] = nums[r];
}
return w;
```

```java
// keep only the elements that pass a test, in order; return the new length
int w = 0;
for (int r = 0; r < nums.length; r++) {
    if (keep(nums[r]))
        nums[w++] = nums[r];
}
return w;
```

```python
# keep only the elements that pass a test, in order; return the new length
w = 0
for r in range(len(nums)):
    if keep(nums[r]):
        nums[w] = nums[r]
        w += 1
return w
```

```cpp
// keep only the elements that pass a test, in order; return the new length
int w = 0;
for (int r = 0; r < (int)nums.size(); r++) {
    if (keep(nums[r])) nums[w++] = nums[r];
}
return w;
```

Change `Keep` and you get a family of problems. *Remove Duplicates from Sorted Array*: keep `nums[r]` if it differs from `nums[w-1]`. *Remove Element*: keep it if it isn't `val`. *Move Zeroes*: keep non-zeros, but **swap** instead of copying, so the zeroes end up at the back.

> Remember: the slow pointer marks the end of the finished part; the fast pointer is the scanner. Writing never gets ahead of reading, so you never overwrite something you still need.

> **In real projects:** Compacting a buffer after removing deleted records, filtering a large array in place to avoid allocations in hot paths (the same idea as `List<T>.RemoveAll`), and stripping unwanted characters from a string builder.

## Pattern 3 — Fix one, two-pointer the rest (k-Sum)
For triplets, sort, fix `nums[i]` with a loop, then run Pattern 1 on the part to the right for the pair that completes the sum. For quadruplets, add one more outer loop. Skipping equal neighbours at every level is what keeps the answers distinct without a hash set.

```csharp
Array.Sort(nums);
for (int i = 0; i < nums.Length - 2; i++)
{
    if (i > 0 && nums[i] == nums[i - 1]) continue;     // same first value → same answers
    int l = i + 1, r = nums.Length - 1;
    while (l < r)
    {
        int sum = nums[i] + nums[l] + nums[r];
        if (sum < 0) l++;
        else if (sum > 0) r--;
        else
        {
            Record(nums[i], nums[l], nums[r]);
            l++; r--;
            while (l < r && nums[l] == nums[l - 1]) l++;   // skip repeated second value
        }
    }
}
```

```java
Arrays.sort(nums);
for (int i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] == nums[i - 1]) continue;     // same first value → same answers
    int l = i + 1, r = nums.length - 1;
    while (l < r) {
        int sum = nums[i] + nums[l] + nums[r];
        if (sum < 0) l++;
        else if (sum > 0) r--;
        else {
            record(nums[i], nums[l], nums[r]);
            l++; r--;
            while (l < r && nums[l] == nums[l - 1]) l++;   // skip repeated second value
        }
    }
}
```

```python
nums.sort()
for i in range(len(nums) - 2):
    if i > 0 and nums[i] == nums[i - 1]:
        continue                                   # same first value → same answers
    l, r = i + 1, len(nums) - 1
    while l < r:
        s = nums[i] + nums[l] + nums[r]
        if s < 0:
            l += 1
        elif s > 0:
            r -= 1
        else:
            record(nums[i], nums[l], nums[r])
            l, r = l + 1, r - 1
            while l < r and nums[l] == nums[l - 1]:
                l += 1                             # skip repeated second value
```

```cpp
sort(nums.begin(), nums.end());
for (int i = 0; i + 2 < (int)nums.size(); i++) {
    if (i > 0 && nums[i] == nums[i - 1]) continue;    // same first value → same answers
    int l = i + 1, r = (int)nums.size() - 1;
    while (l < r) {
        int s = nums[i] + nums[l] + nums[r];
        if (s < 0) l++;
        else if (s > 0) r--;
        else {
            record(nums[i], nums[l], nums[r]);
            l++; r--;
            while (l < r && nums[l] == nums[l - 1]) l++;  // skip repeated second value
        }
    }
}
```

Cost: 3Sum is O(n²), 4Sum is O(n³), and kSum is O(n^(k−1)). *3Sum Closest* keeps the best sum seen instead of recording hits.

> Remember: sort first, skip duplicates at **every** level, and in C#/Java add large values as `long` (4Sum's values reach 10^9).

> **In real projects:** Finding combinations of line items that hit an exact invoice total during reconciliation, or matching trades whose amounts net to zero.

## Pattern 4 — One pointer per input (merge)
With two sorted sequences, keep `i` in the first and `j` in the second. At each step, handle the smaller current element and advance only that pointer. This is the merge step of merge sort, and it also finds intersections, differences and "is A a subsequence of B".

```csharp
var res = new List<int>();
int i = 0, j = 0;
while (i < a.Length && j < b.Length)
    res.Add(a[i] <= b[j] ? a[i++] : b[j++]);
while (i < a.Length) res.Add(a[i++]);
while (j < b.Length) res.Add(b[j++]);
```

```java
List<Integer> res = new ArrayList<>();
int i = 0, j = 0;
while (i < a.length && j < b.length)
    res.add(a[i] <= b[j] ? a[i++] : b[j++]);
while (i < a.length) res.add(a[i++]);
while (j < b.length) res.add(b[j++]);
```

```python
res, i, j = [], 0, 0
while i < len(a) and j < len(b):
    if a[i] <= b[j]:
        res.append(a[i]); i += 1
    else:
        res.append(b[j]); j += 1
res.extend(a[i:]); res.extend(b[j:])
```

```cpp
vector<int> res;
size_t i = 0, j = 0;
while (i < a.size() && j < b.size()) {
    if (a[i] <= b[j]) res.push_back(a[i++]);
    else res.push_back(b[j++]);
}
while (i < a.size()) res.push_back(a[i++]);
while (j < b.size()) res.push_back(b[j++]);
```

To merge **in place** into an array that has spare room at the end (*Merge Sorted Array*), run the merge **from the back**, so you never overwrite values you haven't read yet. *Squares of a Sorted Array* fills from the back for the same reason.

> Remember: advance the pointer whose element you just used, and don't forget the leftovers once one input runs out.

> **In real projects:** Merging two sorted streams of events by timestamp, joining two sorted files without loading them into memory (what a database's *merge join* does), and diffing two sorted ID lists to find what was added or removed.

## Pattern 5 — Greedy pairing from both ends
Sort, then pair the most extreme element on one side with the best match from the other side. In *Boats to Save People*, the heaviest person always needs a boat. If the lightest person fits alongside, they share; if not, nobody else would fit either. Sorting plus two pointers turns the greedy choice into an O(n) scan.

```python
people.sort()
l, r, boats = 0, len(people) - 1, 0
while l <= r:
    if people[l] + people[r] <= limit:
        l += 1          # the lightest rides along
    r -= 1              # the heaviest always takes this boat
    boats += 1
```

```cpp
sort(people.begin(), people.end());
int l = 0, r = (int)people.size() - 1, boats = 0;
while (l <= r) {
    if (people[l] + people[r] <= limit) l++;   // the lightest rides along
    r--;                                       // the heaviest always takes this boat
    boats++;
}
```

```csharp
Array.Sort(people);
int l = 0, r = people.Length - 1, boats = 0;
while (l <= r)
{
    if (people[l] + people[r] <= limit) l++;   // the lightest rides along
    r--; boats++;                              // the heaviest always takes this boat
}
```

```java
Arrays.sort(people);
int l = 0, r = people.length - 1, boats = 0;
while (l <= r) {
    if (people[l] + people[r] <= limit) l++;   // the lightest rides along
    r--; boats++;                              // the heaviest always takes this boat
}
```

> Remember: a greedy claim needs a one-line justification, usually an exchange argument: "swapping in my choice never makes the answer worse".

> **In real projects:** Packing pairs of items into fixed-size shipments, pairing the longest and shortest tasks to balance two workers, and matching buy and sell orders by price.

## Fast and slow pointers (preview)
On a linked list you can't index from the back, so the two pointers move at **different speeds** instead. `slow` moves one step at a time and `fast` moves two. When `fast` reaches the end, `slow` is at the middle. If the list has a cycle, `fast` eventually laps `slow` and they meet (Floyd's algorithm). This variant is covered in full in the Linked list lesson.

> Remember: different speeds instead of different ends. The same idea finds the k-th node from the end: start `fast` k steps ahead.

> **In real projects:** Detecting loops in chains of references, such as redirect chains or parent pointers in a corrupted tree, without the extra memory of a visited set.

## Complexity at a glance
| Variant | Time | Extra space |
|---|---|---|
| Opposite ends on a sorted array | O(n) | O(1) |
| … if you have to sort first | O(n log n) | O(1)–O(n) for the sort |
| Read/write compaction | O(n) | O(1) |
| 3Sum / 4Sum / kSum | O(n²) / O(n³) / O(n^(k−1)) | O(1) |
| Merge two sorted inputs | O(n + m) | O(n + m) output, O(1) in place from the back |

The reason it's linear: each step moves at least one pointer, and no pointer ever moves backward, so the total number of steps is at most about 2n.

## Common mistakes
- **Using it on unsorted data.** The elimination argument depends on the order. On unsorted input, either sort first (if the original positions don't matter) or use a hash map (Two Sum I returns indexes, so sorting would lose them).
- **Off-by-one in the loop condition.** Use `l < r` when the pointers must be different elements, and `l <= r` when a single element left in the middle still has to be processed.
- **Forgetting duplicates.** In 3Sum and 4Sum, skip equal values at the outer level **and** after a hit; otherwise the same triplet comes out several times.
- **Moving the wrong pointer.** In Container With Most Water, moving the taller wall can never help. If you can't explain why a move is safe, it's probably wrong.
- **Integer overflow.** Summing four values near 10^9 overflows a 32-bit `int` in C# and Java, so cast to `long`.
- **Overwriting unread data in place.** When writing into the same array you read from, make sure the write pointer can't get ahead of the read pointer, or fill from the back.

> Remember: before coding, say which variant you're using, why each pointer move is safe, and what the loop condition is. Those three sentences prevent most bugs.

## Two pointers vs hash map vs sliding window
| | Two pointers | Hash map | Sliding window |
|---|---|---|---|
| Needs sorted input? | Usually yes | No | No |
| Extra space | O(1) | O(n) | O(1)–O(k) |
| Keeps original indexes? | Not if you sort | Yes | Yes |
| Best for | pairs/triplets, palindromes, in-place edits, merging | "have I seen the complement?" on unsorted data | best contiguous range (subarray/substring) |

## How to practise this lesson
Work through the sheet below in order. The first five are warm-ups for each pointer shape. 167 → 15 → 16 → 18 builds the k-Sum ladder one step at a time. 881 is the greedy proof, and 11 → 42 are the classic "why is this move safe?" interview problems. For each one, try for 15–20 minutes, open one hint at a time, and read the editorial only after you've submitted, even if your code was wrong.

## Interview answers
**When would you use two pointers instead of a hash map?** When the input is sorted, or can be sorted without losing what the question asks for, and you need pairs or triplets. Two pointers give O(n) time with O(1) space; the hash map needs O(n) space but works on unsorted data and keeps the original indexes.

**Why is it safe to move the shorter wall in Container With Most Water?** Every other container that uses the shorter wall is narrower and still capped at that wall's height, so none can beat the area you just measured. The shorter wall is finished and can be discarded.

**How do you avoid duplicate triplets in 3Sum without a set?** Sort first. Skip `i` when `nums[i] == nums[i-1]`, and after recording a triplet, move `l` forward past values equal to the one you just used. Equal values are next to each other after sorting, so these two skips remove every repeat.

**Two pointers vs sliding window: what's the difference?** A sliding window is a special case where both pointers move in the same direction and you care about **everything between them** (a contiguous range with some property). General two pointers often care only about the two elements under the pointers (a pair sum, a palindrome check) and may move toward each other.
