## What is a sliding window?
A **window** is a contiguous stretch `[l, r]` of an array or string. The sliding-window technique moves the window's two edges forward **only**. The right edge grows to take in new elements, and the left edge moves up to drop old ones. You keep some running state about what's inside (a sum, a count map, a set) and update it in O(1) as elements enter and leave. You never recompute the window from scratch.

Every element enters once and leaves at most once, so a problem that would check all O(n²) subarrays takes O(n) instead.

```text
"longest substring without repeating characters" in  a b c a b b
                                                     l r            window "ab"
                                                     l   r          "abc"   ← best so far 3
                                                     l     r        'a' repeats → move l past the old 'a'
                                                       l   r        "bca"
```

> Remember: a sliding window is two pointers that **both move forward**, plus state describing everything between them.

> **In real projects:** Rate limiters ("at most 100 requests in any 60-second window"), moving averages on dashboards, network protocols (TCP's sliding window for unacknowledged packets) and anomaly detection over the last N minutes of metrics.

## When should you reach for it?
| Signal | Variant |
|---|---|
| "subarray / substring of size **k**" — max, average, count | Fixed-size window |
| "**longest** subarray/substring such that …" (a constraint you can break and repair) | Variable window, shrink while invalid |
| "**shortest / minimum** subarray such that …" | Variable window, shrink while valid |
| "count subarrays with **at most** K …" or "**exactly** K …" | Count windows; exactly(K) = atMost(K) − atMost(K−1) |
| "contains a permutation / anagram of p" | Fixed window of size `len(p)` + frequency counts |
| "max / min of every window of size k" | Monotonic deque |

Sliding window needs the constraint to be **monotonic**: growing the window can only make it "more invalid" and shrinking can only make it "more valid". Sums of non-negative numbers, counts of distinct characters and counts of zeros all behave this way. Sums with negative numbers don't; for those, use prefix sums.

> Remember: contiguous + "longest/shortest/count with a constraint" + the constraint is monotonic → sliding window.

> **In real projects:** Recognising this pattern turns "recompute the last 5 minutes every second" (O(n·k)) into "add the newest event, drop the oldest" (O(1) per event), which is how streaming systems compute rolling metrics.

## Pattern 1 — Fixed-size window
The window always has exactly `k` elements. Add `nums[r]` as it enters; once the window is longer than `k`, remove `nums[r − k]`. Read the answer each time the window is full.

```csharp
int sum = 0, best = int.MinValue;
for (int r = 0; r < nums.Length; r++)
{
    sum += nums[r];                       // element enters
    if (r >= k) sum -= nums[r - k];       // element leaves
    if (r >= k - 1) best = Math.Max(best, sum);
}
```

```java
int sum = 0, best = Integer.MIN_VALUE;
for (int r = 0; r < nums.length; r++) {
    sum += nums[r];                       // element enters
    if (r >= k) sum -= nums[r - k];       // element leaves
    if (r >= k - 1) best = Math.max(best, sum);
}
```

```python
s, best = 0, float("-inf")
for r, x in enumerate(nums):
    s += x                                # element enters
    if r >= k:
        s -= nums[r - k]                  # element leaves
    if r >= k - 1:
        best = max(best, s)
```

```cpp
int sum = 0, best = INT_MIN;
for (int r = 0; r < (int)nums.size(); r++) {
    sum += nums[r];                       // element enters
    if (r >= k) sum -= nums[r - k];       // element leaves
    if (r >= k - 1) best = max(best, sum);
}
```

> Remember: with a fixed size, the left edge is just `r − k + 1`, so you don't need a separate `l` variable.

> **In real projects:** "Average response time over the last 100 requests", or a 7-day moving average of sales.

## Pattern 2 — Variable window: longest valid window
Grow `r` one step at a time. If adding `nums[r]` makes the window **invalid**, move `l` forward until it's valid again. After that, `[l, r]` is the longest valid window ending at `r`, so record `r − l + 1`.

```csharp
int l = 0, best = 0;
var count = new Dictionary<char, int>();
for (int r = 0; r < s.Length; r++)
{
    count[s[r]] = count.GetValueOrDefault(s[r]) + 1;         // add s[r]
    while (/* window invalid, e.g. */ count[s[r]] > 1)
    {
        count[s[l]]--; l++;                                     // remove s[l]
    }
    best = Math.Max(best, r - l + 1);
}
```

```java
int l = 0, best = 0;
Map<Character, Integer> count = new HashMap<>();
for (int r = 0; r < s.length(); r++) {
    count.merge(s.charAt(r), 1, Integer::sum);                  // add s[r]
    while (/* window invalid, e.g. */ count.get(s.charAt(r)) > 1) {
        count.merge(s.charAt(l), -1, Integer::sum); l++;        // remove s[l]
    }
    best = Math.max(best, r - l + 1);
}
```

```python
l, best = 0, 0
count = Counter()
for r, c in enumerate(s):
    count[c] += 1                                               # add s[r]
    while count[c] > 1:                                         # window invalid
        count[s[l]] -= 1                                        # remove s[l]
        l += 1
    best = max(best, r - l + 1)
```

```cpp
int l = 0, best = 0;
unordered_map<char, int> count;
for (int r = 0; r < (int)s.size(); r++) {
    count[s[r]]++;                                  // add s[r]
    while (/* window invalid, e.g. */ count[s[r]] > 1) {
        count[s[l]]--; l++;                         // remove s[l]
    }
    best = max(best, r - l + 1);
}
```

Only the "is it invalid?" test changes between problems. For *Longest Substring Without Repeating Characters* it's "some character appears twice". For *Max Consecutive Ones III* it's "more than k zeros". For *Longest Repeating Character Replacement* it's "window length − most frequent count > k".

> Remember: for **longest**, shrink while **invalid**, then record.

> **In real projects:** "The longest period of uptime with at most 2 failed health checks", or the longest streak of sessions under a latency budget.

## Pattern 3 — Variable window: shortest valid window
This is the mirror image. Grow `r` until the window becomes **valid**, then shrink from the left for as long as it **stays** valid, recording the length at each step.

```csharp
int l = 0, sum = 0, best = int.MaxValue;
for (int r = 0; r < nums.Length; r++)
{
    sum += nums[r];
    while (sum >= target)                 // valid → try to make it shorter
    {
        best = Math.Min(best, r - l + 1);
        sum -= nums[l++];
    }
}
return best == int.MaxValue ? 0 : best;
```

```java
int l = 0, sum = 0, best = Integer.MAX_VALUE;
for (int r = 0; r < nums.length; r++) {
    sum += nums[r];
    while (sum >= target) {               // valid → try to make it shorter
        best = Math.min(best, r - l + 1);
        sum -= nums[l++];
    }
}
return best == Integer.MAX_VALUE ? 0 : best;
```

```python
l = s = 0
best = float("inf")
for r, x in enumerate(nums):
    s += x
    while s >= target:                    # valid → try to make it shorter
        best = min(best, r - l + 1)
        s -= nums[l]
        l += 1
return 0 if best == float("inf") else best
```

```cpp
int l = 0, sum = 0, best = INT_MAX;
for (int r = 0; r < (int)nums.size(); r++) {
    sum += nums[r];
    while (sum >= target) {               // valid → try to make it shorter
        best = min(best, r - l + 1);
        sum -= nums[l++];
    }
}
return best == INT_MAX ? 0 : best;
```

*Minimum Window Substring* is this template with a "have I covered every required character?" counter as the validity check.

> Remember: for **shortest**, shrink while **valid**, recording inside the loop.

> **In real projects:** "The shortest stretch of log lines that contains every error type", or the smallest time range covering all of today's alert codes.

## Pattern 4 — Counting windows: at most K, and exactly K
To count subarrays that satisfy an "at most K" constraint: for each `r`, the valid windows ending at `r` are those starting anywhere in `[l, r]`, so add `r − l + 1`. "Exactly K" isn't monotonic (adding an element can keep it at K or push it past), so compute `atMost(K) − atMost(K − 1)`.

```python
def at_most(k):
    count, l, res = Counter(), 0, 0
    for r, x in enumerate(nums):
        count[x] += 1
        while len(count) > k:             # too many distinct values
            count[nums[l]] -= 1
            if count[nums[l]] == 0:
                del count[nums[l]]
            l += 1
        res += r - l + 1                  # every start in [l, r] works
    return res

exactly_k = at_most(k) - at_most(k - 1)
```

```cpp
auto atMost = [&](int k) {
    unordered_map<int, int> count;
    int l = 0, res = 0;
    for (int r = 0; r < (int)nums.size(); r++) {
        count[nums[r]]++;
        while ((int)count.size() > k) {   // too many distinct values
            if (--count[nums[l]] == 0) count.erase(nums[l]);
            l++;
        }
        res += r - l + 1;                 // every start in [l, r] works
    }
    return res;
};
int exactlyK = atMost(k) - atMost(k - 1);
```

```csharp
int AtMost(int[] nums, int k)
{
    var count = new Dictionary<int, int>();
    int l = 0, res = 0;
    for (int r = 0; r < nums.Length; r++)
    {
        count[nums[r]] = count.GetValueOrDefault(nums[r]) + 1;
        while (count.Count > k)
        {
            if (--count[nums[l]] == 0) count.Remove(nums[l]);
            l++;
        }
        res += r - l + 1;
    }
    return res;
}
```

```java
int atMost(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    int l = 0, res = 0;
    for (int r = 0; r < nums.length; r++) {
        count.merge(nums[r], 1, Integer::sum);
        while (count.size() > k) {
            if (count.merge(nums[l], -1, Integer::sum) == 0) count.remove(nums[l]);
            l++;
        }
        res += r - l + 1;
    }
    return res;
}
```

> Remember: exactly(K) = atMost(K) − atMost(K − 1). It turns a non-monotonic condition into two monotonic ones.

> **In real projects:** Counting how many time ranges had at most K distinct error codes, for alerting thresholds.

## Pattern 5 — Window over character counts (anagram windows)
To find a permutation or anagram of `p` inside `s`, slide a **fixed** window of length `len(p)` and compare its letter counts with those of `p`. With lowercase letters, a comparison is 26 numbers, which is O(1). For a larger alphabet, keep a `matches` counter (how many letters currently have equal counts) and update it as one character enters and one leaves.

```python
need = Counter(p); window = Counter()
for r, c in enumerate(s):
    window[c] += 1
    if r >= len(p):
        old = s[r - len(p)]
        window[old] -= 1
    if r >= len(p) - 1 and window == need:      # 26-letter compare = O(1)
        yield r - len(p) + 1
```

```cpp
array<int, 26> need{}, window{};
for (char c : p) need[c - 'a']++;
vector<int> starts;
for (int r = 0; r < (int)s.size(); r++) {
    window[s[r] - 'a']++;
    if (r >= (int)p.size()) window[s[r - p.size()] - 'a']--;
    if (r >= (int)p.size() - 1 && window == need)   // 26-letter compare = O(1)
        starts.push_back(r - p.size() + 1);
}
```

```csharp
int[] need = new int[26], win = new int[26];
foreach (char c in p) need[c - 'a']++;
for (int r = 0; r < s.Length; r++)
{
    win[s[r] - 'a']++;
    if (r >= p.Length) win[s[r - p.Length] - 'a']--;
    if (r >= p.Length - 1 && need.AsSpan().SequenceEqual(win)) { /* anagram starts at r - p.Length + 1 */ }
}
```

```java
int[] need = new int[26], win = new int[26];
for (char c : p.toCharArray()) need[c - 'a']++;
for (int r = 0; r < s.length(); r++) {
    win[s.charAt(r) - 'a']++;
    if (r >= p.length()) win[s.charAt(r - p.length()) - 'a']--;
    if (r >= p.length() - 1 && Arrays.equals(need, win)) { /* anagram starts at r - p.length() + 1 */ }
}
```

> Remember: comparing two `int[26]` arrays is O(26) = O(1), so a fixed anagram window is O(n) overall.

> **In real projects:** Signature scanning, such as finding a byte pattern in any order inside a stream, and fuzzy matching in search.

## Pattern 6 — Monotonic deque (max/min of every window)
To get the **maximum** of every window of size k, keep a deque of **indexes** whose values decrease from front to back. When a new value arrives, pop smaller values off the back, since they can never be a maximum again. Pop the front when it slides out of the window. The front is always the current maximum.

```csharp
var dq = new LinkedList<int>();               // indexes, values decreasing
var res = new List<int>();
for (int r = 0; r < nums.Length; r++)
{
    while (dq.Count > 0 && nums[dq.Last.Value] <= nums[r]) dq.RemoveLast();
    dq.AddLast(r);
    if (dq.First.Value <= r - k) dq.RemoveFirst();       // fell out of the window
    if (r >= k - 1) res.Add(nums[dq.First.Value]);
}
```

```java
Deque<Integer> dq = new ArrayDeque<>();       // indexes, values decreasing
List<Integer> res = new ArrayList<>();
for (int r = 0; r < nums.length; r++) {
    while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[r]) dq.pollLast();
    dq.addLast(r);
    if (dq.peekFirst() <= r - k) dq.pollFirst();         // fell out of the window
    if (r >= k - 1) res.add(nums[dq.peekFirst()]);
}
```

```python
dq, res = deque(), []                          # indexes, values decreasing
for r, x in enumerate(nums):
    while dq and nums[dq[-1]] <= x:
        dq.pop()
    dq.append(r)
    if dq[0] <= r - k:                         # fell out of the window
        dq.popleft()
    if r >= k - 1:
        res.append(nums[dq[0]])
```

```cpp
deque<int> dq;                                // indexes, values decreasing
vector<int> res;
for (int r = 0; r < (int)nums.size(); r++) {
    while (!dq.empty() && nums[dq.back()] <= nums[r]) dq.pop_back();
    dq.push_back(r);
    if (dq.front() <= r - k) dq.pop_front();  // fell out of the window
    if (r >= k - 1) res.push_back(nums[dq.front()]);
}
```

Each index is pushed once and popped at most once, so this is O(n) overall.

> Remember: a newer, bigger element makes older, smaller ones useless. Throw them away.

> **In real projects:** "Peak CPU in the last 5 minutes" updated every second, or the highest price in a rolling window for trading signals.

## Complexity at a glance
| Variant | Time | Extra space |
|---|---|---|
| Fixed window (sum/count) | O(n) | O(1) |
| Variable window with a counter map | O(n) | O(alphabet) or O(k) |
| atMost(K) − atMost(K−1) | O(n) | O(K) |
| Anagram window with `int[26]` | O(n · 26) = O(n) | O(1) |
| Monotonic deque | O(n) | O(k) |

`l` and `r` each move at most n times in total, which is why the nested `while` doesn't make it O(n²).

## Common mistakes
- **Using a window when values can be negative** (for a sum target). The shrink step is then no longer safe, so use prefix sums.
- **Recording at the wrong time.** For *longest*, record after shrinking; for *shortest*, record inside the shrink loop.
- **Forgetting to remove the outgoing element** from the state (or removing `nums[r]` instead of `nums[l]`).
- **Off-by-one in the window length.** It's `r − l + 1`.
- **Leaving zero counts in the map** when the logic uses `count.Count` / `len(count)` as "number of distinct values". Delete keys that drop to 0.
- **Recomputing the window's state from scratch** each step, which silently brings back O(n·k).

> Remember: write the "add `r`" and "remove `l`" updates first, then the validity check. Most bugs come from those two lines not mirroring each other.

## Sliding window vs two pointers vs prefix sum
| | Sliding window | Two pointers (opposite ends) | Prefix sum + map |
|---|---|---|---|
| Pointer movement | both forward | toward each other | one pass |
| Cares about | everything inside the window | the two elements at the ends | prefix values |
| Needs monotonic constraint | yes | needs sorted order | no |
| Negative numbers in sum targets | ✗ | — | ✓ |

## How to practise this lesson
643 and 219 are fixed windows. 121 is the "track the minimum so far" warm-up. 3, 1004 and 424 are the *longest* template with three different validity checks. 209 is the *shortest* template. 567 and 438 are anagram windows. 76 combines *shortest* with a coverage counter, 239 is the monotonic deque, and 992 is the atMost subtraction trick.

## Interview answers
**What is the sliding window technique?** Two indexes that both move forward over a contiguous range, with running state (a sum, counts, a set) updated in O(1) as elements enter and leave. Each element enters and leaves once, so it's O(n) instead of checking all O(n²) subarrays.

**Fixed vs variable window?** A fixed window has a given size k: add the new element and remove the one k positions back. A variable window grows on the right and shrinks on the left based on a validity condition. Shrink while invalid for "longest"; shrink while valid for "shortest".

**When does a sliding window not work?** When the condition isn't monotonic. The classic case is a sum target with negative numbers: shrinking can increase the sum, so the window can't tell which way to move. Use prefix sums + a hash map instead.

**How do you get the maximum of every window in O(n)?** Use a monotonic deque of indexes with decreasing values. Pop smaller values from the back as each element arrives, pop the front when it leaves the window, and read the front as the maximum.
