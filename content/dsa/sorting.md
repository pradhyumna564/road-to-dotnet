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

```java
void mergeSort(int[] a, int l, int r) {
    if (l >= r) return;
    int m = (l + r) / 2;
    mergeSort(a, l, m); mergeSort(a, m + 1, r);
    int[] tmp = new int[r - l + 1]; int i = l, j = m + 1, k = 0;
    while (i <= m && j <= r) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    System.arraycopy(tmp, 0, a, l, tmp.length);
}
```

```python
def merge_sort(a):
    if len(a) <= 1:
        return a
    m = len(a) // 2
    left, right = merge_sort(a[:m]), merge_sort(a[m:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]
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

```java
Arrays.sort(nums);                                       // primitives: dual-pivot quicksort
people.sort(Comparator.comparingInt(p -> p.age));        // objects: TimSort, stable
people.sort(Comparator.comparingInt((Person p) -> p.age).thenComparing(p -> p.name));
```

```python
nums.sort()                                              # TimSort: stable, O(n log n)
people.sort(key=lambda p: p.age)
ordered = sorted(people, key=lambda p: (p.age, p.name))  # new list, stable
```

> **In real projects:** Sorting products by price then name with `OrderBy(...).ThenBy(...)` or an IComparer.
