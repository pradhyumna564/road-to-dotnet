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

```java
int search(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;          // avoids overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
```

```python
def search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2             # Python ints don't overflow
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

> **In real projects:** Finding a version in a sorted release list, or `git bisect` finding the commit that broke the build.

## Lower and upper bound
Lower bound = first index with `a[i] >= x`. Use `lo < hi` and `hi = mid` when the condition holds — the loop ends with `lo` at the answer.

> **In real projects:** "All orders between two dates" on sorted data — find the first and last positions.

## Search on the answer
If you can check "is answer `x` good enough?" and goodness is monotonic, binary search on `x`. *Koko Eating Bananas*: search the speed from 1 to max pile.

> **In real projects:** Finding the minimum server capacity that handles peak load, by testing a capacity and halving the range.

## Rotated arrays
One half of a rotated sorted array is always sorted. Check which half is sorted and whether the target is inside it.

> Pattern hint: sorted input, "minimum value that satisfies", O(log n) required → binary search.

> **In real projects:** Circular buffers and log rotation produce "sorted but rotated" data.
