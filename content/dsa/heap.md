## Min-heap vs max-heap
A min-heap always gives the smallest item in O(1) and removes it in O(log n).

## PriorityQueue<TElement, TPriority> in C#
```csharp
var pq = new PriorityQueue<string, int>();          // min-heap by priority
pq.Enqueue("b", 2); pq.Enqueue("a", 1);
pq.Dequeue();                                        // "a"
var maxHeap = new PriorityQueue<int, int>(Comparer<int>.Create((x, y) => y.CompareTo(x)));
```

## Top-K pattern
Keep a **min-heap of size k**; when it grows past k, remove the smallest. What's left is the k largest. O(n log k).

```csharp
int FindKthLargest(int[] nums, int k)
{
    var pq = new PriorityQueue<int, int>();
    foreach (var n in nums) { pq.Enqueue(n, n); if (pq.Count > k) pq.Dequeue(); }
    return pq.Peek();
}
```

## Two heaps for a median
A max-heap holds the smaller half, a min-heap the larger half. Keep their sizes balanced; the median comes from the tops.

> Pattern hint: "k largest/closest/most frequent", "always pick the cheapest next" → heap.
