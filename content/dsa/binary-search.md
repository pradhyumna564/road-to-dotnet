## Classic binary search
```csharp
int Search(int[] a, int target)
{
    int lo = 0, hi = a.Length - 1;
    while (lo <= hi)
    {
        int mid = lo + (hi - lo) / 2;          // avoids overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
```

## Lower and upper bound
Lower bound = first index with `a[i] >= x`. Use `lo < hi` and `hi = mid` when the condition holds — the loop ends with `lo` at the answer.

## Search on the answer
If you can check "is answer `x` good enough?" and goodness is monotonic, binary search on `x`. *Koko Eating Bananas*: search the speed from 1 to max pile.

## Rotated arrays
One half of a rotated sorted array is always sorted. Check which half is sorted and whether the target is inside it.

> Pattern hint: sorted input, "minimum value that satisfies", O(log n) required → binary search.
