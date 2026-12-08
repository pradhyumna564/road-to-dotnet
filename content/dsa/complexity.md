## Time vs space complexity
**Time complexity** describes how the number of steps grows with input size `n`. **Space complexity** describes how extra memory grows. We drop constants and keep the biggest term: `3n² + 5n` → `O(n²)`.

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

> Remember: about 10⁸ simple operations take ~1 second. Use the input limits to guess the expected complexity.

## Best, average, worst case
Quick sort: average O(n log n), worst O(n²). Interviews usually ask for the worst case unless stated.

## Amortized analysis
`List<T>.Add` is usually O(1), but occasionally copies everything into a bigger array (O(n)). Averaged over many adds, it's **amortized O(1)**.

## Complexity of C# collections
| Operation | List | Dictionary / HashSet | SortedDictionary | PriorityQueue |
|---|---|---|---|---|
| Lookup | O(n) by value, O(1) by index | O(1) | O(log n) | peek O(1) |
| Insert | O(1) amortized at end | O(1) | O(log n) | O(log n) |
| Remove | O(n) | O(1) | O(log n) | O(log n) |
