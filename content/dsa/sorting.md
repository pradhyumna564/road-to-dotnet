## Bubble, selection, insertion
All O(n²). Insertion sort is fast on nearly sorted data and is used inside real sorts for small arrays.

> **In real projects:** Insertion sort is used inside real sorts for tiny ranges because it is fast on small, nearly-sorted data.

## Merge sort
Split in half, sort each half, merge. Always O(n log n), stable, O(n) extra space.

```csharp
void MergeSort(int[] a, int l, int r)
{
    if (l >= r) return;
    int m = (l + r) / 2;
    MergeSort(a, l, m); MergeSort(a, m + 1, r);
    var tmp = new List<int>(); int i = l, j = m + 1;
    while (i <= m && j <= r) tmp.Add(a[i] <= a[j] ? a[i++] : a[j++]);
    while (i <= m) tmp.Add(a[i++]); while (j <= r) tmp.Add(a[j++]);
    for (int k = 0; k < tmp.Count; k++) a[l + k] = tmp[k];
}
```

> **In real projects:** Stable sorting keeps equal items in order — sorting orders by date keeps the earlier sort by customer intact. Also used for external sorts of files too big for memory.

## Quick sort
Pick a pivot, partition smaller items left and larger right, recurse. Average O(n log n), worst O(n²), in place, not stable.

> **In real projects:** The basis of .NET's `Array.Sort` (introsort) — what your code calls every day.

## Heap sort
Build a max-heap, repeatedly move the max to the end. O(n log n), in place.

> **In real projects:** Guaranteed O(n log n) with no extra memory; introsort falls back to it to avoid quick sort's worst case.

## Counting sort
When values are small integers: count each value, then rebuild. O(n + k). *Sort Colors* (0/1/2) is a counting/three-pointer problem.

> **In real projects:** Sorting millions of records by a small-range key like age or star rating in linear time.

## Array.Sort and custom comparers
```csharp
Array.Sort(nums);                                        // introsort: quick + heap + insertion
people.Sort((a, b) => a.Age.CompareTo(b.Age));
var ordered = people.OrderBy(p => p.Age).ThenBy(p => p.Name);   // stable
```

> **In real projects:** Sorting products by price then name with `OrderBy(...).ThenBy(...)` or an IComparer.
