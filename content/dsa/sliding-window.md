## Fixed-size window
Add the new element, remove the one leaving.

```csharp
int MaxSumOfK(int[] a, int k)
{
    int sum = a.Take(k).Sum(), best = sum;
    for (int i = k; i < a.Length; i++) { sum += a[i] - a[i - k]; best = Math.Max(best, sum); }
    return best;
}
```

> **In real projects:** Moving averages of the last 7 days on a dashboard, or rate limiting per 60-second window.

## Variable-size window
Expand right; while the window breaks the rule, shrink left.

```csharp
int LengthOfLongestSubstring(string s)
{
    var last = new Dictionary<char, int>();
    int left = 0, best = 0;
    for (int right = 0; right < s.Length; right++)
    {
        if (last.TryGetValue(s[right], out var i) && i >= left) left = i + 1;
        last[s[right]] = right;
        best = Math.Max(best, right - left + 1);
    }
    return best;
}
```

> **In real projects:** Finding the shortest time span in logs that contains all error types.

## Window with a frequency map
Keep counts of what's inside the window (`int[26]` for lowercase letters) to check "is this a permutation / has enough of each char".

> **In real projects:** Spotting suspicious bursts — the same card used in many cities within a short window.

## Monotonic deque
For "max in every window of size k", keep indexes in a deque whose values are decreasing; the front is the max. O(n).

> Pattern hint: "longest/shortest substring/subarray such that…" → sliding window.

> **In real projects:** Sliding-window maximum, e.g. peak CPU over the last 5 minutes on a monitor.
