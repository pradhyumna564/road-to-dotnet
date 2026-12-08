## Sorting intervals
Almost every interval problem starts with sorting by start time.

> **In real projects:** Calendar apps sort meetings by start time before showing a day view.

## Merging
```csharp
int[][] Merge(int[][] iv)
{
    Array.Sort(iv, (a, b) => a[0].CompareTo(b[0]));
    var res = new List<int[]> { iv[0] };
    foreach (var cur in iv.Skip(1))
    {
        var last = res[^1];
        if (cur[0] <= last[1]) last[1] = Math.Max(last[1], cur[1]);
        else res.Add(cur);
    }
    return res.ToArray();
}
```

> **In real projects:** Combining overlapping maintenance windows or booked time slots into free/busy blocks.

## Overlap detection
`[a, b]` and `[c, d]` overlap when `a <= d && c <= b`.

> **In real projects:** Preventing double-booking of a hotel room or meeting room.

## Sweep line
Turn intervals into events (+1 at start, −1 at end), sort, and sweep to find the maximum overlap — e.g. the number of meeting rooms needed.

> **In real projects:** Finding the peak number of concurrent users or rooms needed at the same time.
