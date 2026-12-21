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

```java
int[][] merge(int[][] iv) {
    Arrays.sort(iv, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> res = new ArrayList<>();
    for (int[] cur : iv) {
        if (!res.isEmpty() && cur[0] <= res.get(res.size() - 1)[1])
            res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);
        else res.add(cur);
    }
    return res.toArray(new int[0][]);
}
```

```python
def merge(iv):
    iv.sort(key=lambda x: x[0])
    res = [iv[0]]
    for cur in iv[1:]:
        if cur[0] <= res[-1][1]:
            res[-1][1] = max(res[-1][1], cur[1])
        else:
            res.append(cur)
    return res
```

```cpp
vector<vector<int>> merge(vector<vector<int>>& iv) {
    sort(iv.begin(), iv.end());                    // vectors compare by [0] first, then [1]
    vector<vector<int>> res;
    for (auto& cur : iv) {
        if (!res.empty() && cur[0] <= res.back()[1])
            res.back()[1] = max(res.back()[1], cur[1]);
        else res.push_back(cur);
    }
    return res;
}
```

> **In real projects:** Combining overlapping maintenance windows or booked time slots into free/busy blocks.

## Overlap detection
`[a, b]` and `[c, d]` overlap when `a <= d && c <= b`.

> **In real projects:** Preventing double-booking of a hotel room or meeting room.

## Sweep line
Turn intervals into events (+1 at start, −1 at end), sort, and sweep to find the maximum overlap — e.g. the number of meeting rooms needed.

> **In real projects:** Finding the peak number of concurrent users or rooms needed at the same time.
