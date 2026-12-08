## Bubble, selection, insertion
All O(n²). Insertion sort is fast on nearly sorted data and is used inside real sorts for small arrays.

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

## Quick sort
Pick a pivot, partition smaller items left and larger right, recurse. Average O(n log n), worst O(n²), in place, not stable.

## Heap sort
Build a max-heap, repeatedly move the max to the end. O(n log n), in place.

## Counting sort
When values are small integers: count each value, then rebuild. O(n + k). *Sort Colors* (0/1/2) is a counting/three-pointer problem.

## Array.Sort and custom comparers
```csharp
Array.Sort(nums);                                        // introsort: quick + heap + insertion
people.Sort((a, b) => a.Age.CompareTo(b.Age));
var ordered = people.OrderBy(p => p.Age).ThenBy(p => p.Name);   // stable
```
