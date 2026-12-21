## Why learn sorting?
In real code you almost always call the library sort. You still need to know how sorts work for three reasons:
- **interviews** ask you to implement merge sort or quick sort and compare them;
- **custom ordering** (sort by length, then alphabetically; "largest number") is about writing the right comparer;
- **the algorithms' inner steps solve other problems.** Quick sort's *partition* sorts three colours in one pass, and merge sort's *merge* can count pairs (inversions) in O(n log n).

```csharp
int[] a = { 5, 2, 9, 1 };
Array.Sort(a);                                           // 1 2 5 9
var people = new List<(string Name, int Age)> { ("Ann", 31), ("Bob", 25) };
people.Sort((x, y) => x.Age.CompareTo(y.Age));            // by age
```

```java
int[] a = { 5, 2, 9, 1 };
Arrays.sort(a);                                          // 1 2 5 9
List<int[]> people = new ArrayList<>(List.of(new int[]{1, 31}, new int[]{2, 25}));
people.sort((x, y) -> Integer.compare(x[1], y[1]));      // by age
```

```python
a = [5, 2, 9, 1]
a.sort()                                                 # 1 2 5 9
people = [("Ann", 31), ("Bob", 25)]
people.sort(key=lambda p: p[1])                          # by age
```

```cpp
vector<int> a{5, 2, 9, 1};
sort(a.begin(), a.end());                                // 1 2 5 9
vector<pair<int, int>> people{{1, 31}, {2, 25}};         // {id, age}
sort(people.begin(), people.end(),
     [](const auto& x, const auto& y) { return x.second < y.second; });   // by age
```

> Remember: comparison sorts can't beat O(n log n) in the worst case. To go faster, you must use something other than comparisons (counting, buckets, radix).

> **In real projects:** Sorting before a merge-join in a database, ordering search results, de-duplicating with sort + scan, and preparing data for binary search all start with a sort.

## When does a problem want sorting?
| Signal | Idea |
|---|---|
| "Pairs / intervals / meetings": order makes the structure obvious | Sort first, then scan (often with two pointers) |
| Small value range (0–1000, three colours, ages) | Counting sort / bucket sort, O(n + k) |
| A custom "which goes first?" rule | Comparator; make sure it's consistent |
| "How many pairs i < j with a[i] > a[j]…" | Count during merge sort |
| Sort a linked list in O(n log n) | Merge sort (no random access needed) |
| Only the k smallest/largest | Heap or quickselect, not a full sort |

## Simple sorts — O(n²)
- **Bubble sort:** repeatedly swap adjacent out-of-order pairs. It's mostly a teaching tool.
- **Selection sort:** find the minimum of the unsorted part and swap it to the front. It makes few swaps but is never fast.
- **Insertion sort:** take the next element and slide it left into place within the sorted prefix. It's O(n) on nearly sorted data and very fast for small arrays.

```csharp
void InsertionSort(int[] a)
{
    for (int i = 1; i < a.Length; i++)
    {
        int x = a[i], j = i - 1;
        while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }   // shift bigger ones right
        a[j + 1] = x;
    }
}
```

```java
void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int x = a[i], j = i - 1;
        while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }   // shift bigger ones right
        a[j + 1] = x;
    }
}
```

```python
def insertion_sort(a):
    for i in range(1, len(a)):
        x, j = a[i], i - 1
        while j >= 0 and a[j] > x:             # shift bigger ones right
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
```

```cpp
void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int x = a[i], j = i - 1;
        while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }   // shift bigger ones right
        a[j + 1] = x;
    }
}
```

> Remember: insertion sort is stable, in place, and the best choice for tiny or almost-sorted inputs.

> **In real projects:** .NET's introsort and Python/Java's Timsort switch to insertion sort for small ranges (16–64 elements) because it beats the clever algorithms there.

## Pattern 1 — Merge sort and the merge step
Split the array in half, sort each half recursively, then **merge** the two sorted halves with two pointers. It's always O(n log n), and **stable**, but needs O(n) extra space for arrays. On linked lists the merge only relinks nodes, so it's the natural way to sort a list.

```csharp
void MergeSort(int[] a, int[] tmp, int lo, int hi)        // sorts a[lo..hi]
{
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    MergeSort(a, tmp, lo, mid);
    MergeSort(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];   // <= keeps it stable
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    Array.Copy(tmp, lo, a, lo, hi - lo + 1);
}
```

```java
void mergeSort(int[] a, int[] tmp, int lo, int hi) {      // sorts a[lo..hi]
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, tmp, lo, mid);
    mergeSort(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];   // <= keeps it stable
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
}
```

```python
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:                # <= keeps it stable
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]
```

```cpp
void mergeSort(vector<int>& a, vector<int>& tmp, int lo, int hi) {   // sorts a[lo..hi]
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, tmp, lo, mid);
    mergeSort(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];   // <= keeps it stable
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    copy(tmp.begin() + lo, tmp.begin() + hi + 1, a.begin() + lo);
}
```

**Counting during the merge.** When both halves are sorted, you can count cross pairs quickly. For each element of the left half, the right-half elements smaller than it form a prefix, and a pointer that only moves forward finds that prefix's length. Summing these over the recursion counts every pair `i < j` with some relation between `a[i]` and `a[j]` in O(n log n). That's how *Reverse Pairs* and *Count of Smaller Numbers After Self* are solved.

> Remember: merge sort = "split, solve both halves, merge". Its merge step is the same code as *Merge Two Sorted Lists*.

> **In real projects:** External sorting (data bigger than RAM) is merge sort: sort chunks that fit in memory, write them to disk, then k-way merge. Timsort, the default sort in Python and for objects in Java, is a tuned merge sort.

Practise with: *Merge Sorted Array*, *Sort an Array*, *Sort List*, *Reverse Pairs*, *Count of Smaller Numbers After Self*.

## Pattern 2 — Quick sort and partitioning
Pick a **pivot**, **partition** so smaller elements go left and larger go right, then recurse on both sides. It's in place and very fast on average (O(n log n)). It degrades to O(n²) when pivots are bad (for example, always the first element of sorted input), so pick the pivot at random. It's **not stable**.

```csharp
void QuickSort(int[] a, int lo, int hi)
{
    if (lo >= hi) return;
    int p = Random.Shared.Next(lo, hi + 1);
    (a[p], a[hi]) = (a[hi], a[p]);                       // random pivot moved to the end
    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) { (a[i], a[store]) = (a[store], a[i]); store++; }
    (a[store], a[hi]) = (a[hi], a[store]);               // pivot to its final place
    QuickSort(a, lo, store - 1);
    QuickSort(a, store + 1, hi);
}
```

```java
void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int p = lo + new Random().nextInt(hi - lo + 1);
    int t = a[p]; a[p] = a[hi]; a[hi] = t;               // random pivot moved to the end
    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) { t = a[i]; a[i] = a[store]; a[store] = t; store++; }
    t = a[store]; a[store] = a[hi]; a[hi] = t;           // pivot to its final place
    quickSort(a, lo, store - 1);
    quickSort(a, store + 1, hi);
}
```

```python
def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return
    p = random.randint(lo, hi)
    a[p], a[hi] = a[hi], a[p]                  # random pivot moved to the end
    pivot, store = a[hi], lo
    for i in range(lo, hi):
        if a[i] < pivot:
            a[i], a[store] = a[store], a[i]
            store += 1
    a[store], a[hi] = a[hi], a[store]          # pivot to its final place
    quick_sort(a, lo, store - 1)
    quick_sort(a, store + 1, hi)
```

```cpp
mt19937 rng(42);
void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = lo + rng() % (hi - lo + 1);
    swap(a[p], a[hi]);                                   // random pivot moved to the end
    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) swap(a[i], a[store++]);
    swap(a[store], a[hi]);                               // pivot to its final place
    quickSort(a, lo, store - 1);
    quickSort(a, store + 1, hi);
}
```

With many **duplicates**, a two-way partition still does badly. A **three-way partition** (the Dutch national flag) splits into `< pivot | == pivot | > pivot` in one pass, using three pointers `low`, `mid`, `high`. With only three distinct values (*Sort Colors*), that single partition sorts the whole array.

> Remember: random pivot against adversarial input, three-way partition against duplicates.

> **In real projects:** .NET's `Array.Sort` is **introsort**: quick sort that switches to heap sort if recursion gets too deep, and to insertion sort for small ranges. Java's `Arrays.sort` on primitives is a dual-pivot quick sort.

Practise with: *Sort an Array*, *Sort Colors*.

## Pattern 3 — Heap sort
Build a max-heap in the array (O(n)), then repeatedly swap the maximum to the end and sift the new root down. It's O(n log n) in the worst case and in place, but not stable, and it's slower in practice than quick sort because of poor cache behaviour. It mostly appears as introsort's safety net. The heap itself (a priority queue) gets its own lesson.

## Pattern 4 — Counting and bucket sort (beating n log n)
When values are integers in a small range `[0, k]`, count how many times each value appears and write them back in order: O(n + k) time. The same idea with "buckets" handles ranges of values, and radix sort applies it digit by digit.

```csharp
int[] CountingSort(int[] a, int maxVal)
{
    var count = new int[maxVal + 1];
    foreach (int x in a) count[x]++;
    var res = new int[a.Length];
    int k = 0;
    for (int v = 0; v <= maxVal; v++)
        while (count[v]-- > 0) res[k++] = v;
    return res;
}
```

```java
int[] countingSort(int[] a, int maxVal) {
    int[] count = new int[maxVal + 1];
    for (int x : a) count[x]++;
    int[] res = new int[a.length];
    int k = 0;
    for (int v = 0; v <= maxVal; v++)
        while (count[v]-- > 0) res[k++] = v;
    return res;
}
```

```python
def counting_sort(a, max_val):
    count = [0] * (max_val + 1)
    for x in a:
        count[x] += 1
    return [v for v in range(max_val + 1) for _ in range(count[v])]
```

```cpp
vector<int> countingSort(const vector<int>& a, int maxVal) {
    vector<int> count(maxVal + 1, 0);
    for (int x : a) count[x]++;
    vector<int> res;
    res.reserve(a.size());
    for (int v = 0; v <= maxVal; v++)
        while (count[v]-- > 0) res.push_back(v);
    return res;
}
```

> Remember: look at the constraints. "1 ≤ heights[i] ≤ 100" or "values 0, 1, 2" is an invitation to count instead of compare.

> **In real projects:** Radix sort is used for sorting large numbers of fixed-width keys (IDs, IP addresses) and inside GPU sorting. Histograms and leaderboards built from score buckets use the counting idea.

Practise with: *Height Checker*, *Relative Sort Array*, *H-Index*.

## Pattern 5 — Custom comparers and stability
A comparer answers "should `a` come before `b`?" It must be **consistent**: if a < b and b < c, then a < c. An inconsistent comparer can crash .NET's sort ("IComparer.Compare() method returns inconsistent results"). A **stable** sort keeps equal elements in their original order. That lets you sort by a secondary key first and then by the primary key, and it matters when sorting records that already have a meaningful order.

```csharp
// sort words by length, then alphabetically
words.Sort((a, b) => a.Length != b.Length ? a.Length.CompareTo(b.Length)
                                          : string.CompareOrdinal(a, b));
// LINQ's OrderBy is stable: words.OrderBy(w => w.Length).ThenBy(w => w)
```

```java
// sort words by length, then alphabetically
words.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
```

```python
# sort words by length, then alphabetically (Python's sort is stable)
words.sort(key=lambda w: (len(w), w))
```

```cpp
// sort words by length, then alphabetically
sort(words.begin(), words.end(), [](const string& x, const string& y) {
    return x.size() != y.size() ? x.size() < y.size() : x < y;
});
// stable_sort keeps equal items in their original order; sort does not promise that
```

> Remember: `Array.Sort` and `List.Sort` in .NET are **not** stable; `OrderBy` is. Java's object sort and Python's sort are stable.

> **In real projects:** Sorting grid columns ("by status, then by date"), ordering API results deterministically (always add a unique tiebreaker like the ID), and natural-sort of file names are all comparer problems.

Practise with: *Largest Number*, *Relative Sort Array*.

## Complexity at a glance
| Algorithm | Best | Average | Worst | Extra space | Stable |
|---|---|---|---|---|---|
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick (random pivot) | O(n log n) | O(n log n) | O(n²) | O(log n) | No |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | No |
| Counting | O(n + k) | O(n + k) | O(n + k) | O(k) | Yes (stable version) |

## Common mistakes
- **Overflow in comparers:** `(a, b) => a - b` breaks for large values of opposite signs. Use `a.CompareTo(b)` / `Integer.compare`.
- **Inconsistent comparers**, such as random results or rules that aren't transitive.
- **Sorting when you only need the top k**, which costs O(n log n) instead of O(n log k).
- **Quick sort on sorted input with a fixed pivot**, which gives O(n²) and deep recursion.
- **Forgetting the leftovers** in a merge (one half usually runs out first).
- **Assuming `Array.Sort` is stable** in .NET.

## Sorting vs neighbouring patterns
| Need | Better tool |
|---|---|
| k smallest / k-th largest | Heap (O(n log k)) or quickselect (O(n) average) |
| Membership or counts, order irrelevant | Hash map, O(n) |
| Repeated insert + get min | Priority queue |
| Find a value in sorted data | Binary search |

## How to practise this lesson
Implement merge sort and quick sort from memory once each (*Sort an Array*). Then do the counting problems, the custom-comparer problems and *Sort List*. Finish with the two hard ones; they're the same "count during merge" template with a different condition. For each problem, check the value range first to see whether counting beats comparing.

## Interview answers
**Compare merge sort and quick sort.**
Both are divide and conquer and O(n log n) on average. Merge sort splits blindly and does its work in the merge; it's always O(n log n), stable, needs O(n) extra space on arrays, and is ideal for linked lists and external sorting. Quick sort does its work in the partition and then recurses; it's in place and usually faster thanks to cache-friendly scanning, but it's O(n²) in the worst case (mitigated with random pivots or introsort) and not stable.

**What does it mean for a sort to be stable, and when does it matter?**
A stable sort keeps elements that compare equal in their original relative order. It matters when records are sorted by one key after another (sort by date, then stably by status, and each status group stays date-ordered) and when the input order carries meaning. Merge sort, insertion sort, Timsort and LINQ's `OrderBy` are stable; quick sort, heap sort and .NET's `Array.Sort` aren't.

**When can you beat O(n log n)?**
Only by not relying purely on comparisons. With small integer ranges, counting sort is O(n + k). With fixed-width keys, radix sort is O(d·(n + b)). With uniformly distributed values, bucket sort is O(n) on average. Also, if you only need part of the order (the top k, or the median), a heap or quickselect does less work.

**What does Array.Sort / List.Sort use in .NET?**
Introsort: quick sort with a median-of-three pivot, switching to heap sort when recursion depth exceeds about 2·log n (guaranteeing O(n log n)), and to insertion sort for partitions of 16 elements or fewer. It's in place and **not stable**. For a stable sort use LINQ `OrderBy`/`ThenBy`, which costs extra memory.
