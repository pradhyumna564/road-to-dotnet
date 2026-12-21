## Time vs space complexity
**Time complexity** describes how the number of steps grows with input size `n`. **Space complexity** describes how extra memory grows. We drop constants and keep the biggest term: `3n² + 5n` → `O(n²)`.

> **In real projects:** Caching trades memory (space) for speed (time) — the same trade-off you make in algorithms.

## O(1), O(log n), O(n), O(n log n), O(n²)
| Big-O | Example | n = 1,000,000 |
|---|---|---|
| O(1) | array index, dictionary lookup | 1 step |
| O(log n) | binary search | ~20 steps |
| O(n) | one loop | 1M steps |
| O(n log n) | sorting | ~20M steps |
| O(n²) | nested loops | 10¹² — too slow |

```csharp
int Sum(int[] a) { int s = 0; foreach (var x in a) s += x; return s; }   // O(n) time, O(1) space
```

```java
int sum(int[] a) { int s = 0; for (int x : a) s += x; return s; }   // O(n) time, O(1) space
```

```python
def total(a):                        # O(n) time, O(1) space
    s = 0
    for x in a:
        s += x
    return s
```

```cpp
int sum(const vector<int>& a) { int s = 0; for (int x : a) s += x; return s; }   // O(n) time, O(1) space
```

> Remember: about 10⁸ simple operations take ~1 second. Use the input limits to guess the expected complexity.

> **In real projects:** A nested loop that's fine on 100 test rows times out on 100,000 production rows.

## Best, average, worst case
Quick sort: average O(n log n), worst O(n²). Interviews usually ask for the worst case unless stated.

> **In real projects:** Quick sort is usually fast, but a worst-case input can make an endpoint slow — interviewers love this.

## Amortized analysis
`List<T>.Add` is usually O(1), but occasionally copies everything into a bigger array (O(n)). Averaged over many adds, it's **amortized O(1)**.

> **In real projects:** `List<T>.Add` is O(1) on average even though it occasionally copies the whole array to grow.

## Complexity of C# collections
| Operation | List | Dictionary / HashSet | SortedDictionary | PriorityQueue |
|---|---|---|---|---|
| Lookup | O(n) by value, O(1) by index | O(1) | O(log n) | peek O(1) |
| Insert | O(1) amortized at end | O(1) | O(log n) | O(log n) |
| Remove | O(n) | O(1) | O(log n) | O(log n) |

> **In real projects:** Replacing `list.Contains` in a loop with a HashSet turned a 30-second import into 1 second.
