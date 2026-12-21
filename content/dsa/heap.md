## What is a heap?
A **heap** (priority queue) is a collection that always gives you its **smallest** item (a min-heap) or its **largest** item (a max-heap) quickly:

| Operation | Cost |
|---|---|
| Look at the top (min or max) | O(1) |
| Push an item | O(log n) |
| Pop the top | O(log n) |
| Build from n items | O(n) |

It's **not** sorted. It only guarantees that every parent is ≤ its children (for a min-heap), so the root is the minimum. That weaker promise is what makes it cheap to keep up to date while items come and go.

> Remember: a heap answers "what's the smallest/largest **right now**?" over and over while the data changes. If you only need it once, a single scan or a sort is enough.

> **In real projects:** Job schedulers (run the most urgent job next), Dijkstra's shortest paths, timers and delayed queues, "top 10 products by sales" dashboards, merging sorted log files, and rate limiters all use priority queues.

## How a binary heap works
A binary heap is a complete binary tree stored in an **array**: the children of index `i` are `2i + 1` and `2i + 2`, and its parent is `(i − 1) / 2`. No pointers are needed.

- **Push:** append at the end, then **sift up**: swap with the parent while the item is smaller than it.
- **Pop:** take the root, move the last item to the root, then **sift down**: swap with the smaller child while that child is smaller.

Both walk one root-to-leaf path, which is O(log n) because the tree is complete.

```text
min-heap as a tree          as an array
        1                   [1, 3, 2, 7, 4, 5]
      /   \                  0  1  2  3  4  5
     3     2
    / \   /
   7   4 5
```

## Priority queues in C#, Java, Python and C++
Each language ships a heap; know its defaults (C++ is the odd one out: a max-heap by default):

```csharp
// .NET 6+: PriorityQueue<TElement, TPriority> — a MIN-heap on the priority
var pq = new PriorityQueue<string, int>();
pq.Enqueue("low", 5);
pq.Enqueue("urgent", 1);
string next = pq.Dequeue();                   // "urgent"
// max-heap: negate the priority, or pass a reversed comparer
var maxPq = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
```

```java
// java.util.PriorityQueue — a MIN-heap by natural order
PriorityQueue<Integer> pq = new PriorityQueue<>();
pq.offer(5); pq.offer(1);
int next = pq.poll();                          // 1
// max-heap
PriorityQueue<Integer> maxPq = new PriorityQueue<>(Collections.reverseOrder());
// by a field
PriorityQueue<int[]> byDist = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
```

```python
import heapq                                    # functions on a plain list — a MIN-heap
h = []
heapq.heappush(h, 5)
heapq.heappush(h, 1)
nxt = heapq.heappop(h)                          # 1
# max-heap: push negated values
heapq.heappush(h, -7); biggest = -heapq.heappop(h)
# tuples compare element by element: (priority, tiebreak, item)
heapq.heappush(h, (2, 0, "task"))
```

```cpp
// std::priority_queue is a MAX-heap by default (the opposite of C# and Java)
priority_queue<int> maxPq;
maxPq.push(5); maxPq.push(1);
int next = maxPq.top(); maxPq.pop();             // 5: read top(), then pop()
// min-heap
priority_queue<int, vector<int>, greater<int>> minPq;
// by a field: pairs compare by .first, so put the key first
priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> byDist;   // {dist, node}
```

> Remember: all three are **min-heaps by default**. For a max-heap, negate (C#, Python) or reverse the comparator (C#, Java).

> **In real projects:** .NET's `PriorityQueue` doesn't support "update priority"; the usual workaround is to push the new entry and skip stale ones when they're popped ("lazy deletion").

## When should you reach for a heap?
| Signal | Pattern |
|---|---|
| "k largest / k smallest / k closest / k-th" | Size-k heap of the opposite kind |
| Repeatedly take the biggest/smallest and put something back | Simulation with a heap |
| "Schedule / pick the best available option as you go" | Greedy + heap |
| "Median of a stream" | Two heaps |
| "Merge k sorted lists/rows/feeds" | Heap of the k current heads |
| Shortest paths with weights | Dijkstra (Graphs lesson) |

## Pattern 1 — Top k with a size-k heap
To keep the **k largest** of a stream, use a **min**-heap of size k: its root is the smallest of the k largest, which is exactly the k-th largest. When a new item beats the root, replace the root. The cost is O(n log k), which is better than sorting (O(n log n)) when k is small, and it works on streams where you can't sort.

```csharp
int KthLargest(int[] nums, int k)
{
    var heap = new PriorityQueue<int, int>();     // min-heap of the k largest
    foreach (int x in nums)
    {
        heap.Enqueue(x, x);
        if (heap.Count > k) heap.Dequeue();          // drop the smallest
    }
    return heap.Peek();
}
```

```java
int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();   // min-heap of the k largest
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();                  // drop the smallest
    }
    return heap.peek();
}
```

```python
def kth_largest(nums, k):
    heap = []                                   # min-heap of the k largest
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)                 # drop the smallest
    return heap[0]
```

```cpp
int kthLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap;   // min-heap of the k largest
    for (int x : nums) {
        heap.push(x);
        if ((int)heap.size() > k) heap.pop();              // drop the smallest
    }
    return heap.top();
}
```

> Remember: k **largest** → **min**-heap; k **smallest** → **max**-heap. The heap's root is the one about to be kicked out.

> **In real projects:** "Top 10 search queries in the last hour", "100 nearest restaurants" and leaderboards over huge or streaming data use size-k heaps.

Practise with: *Kth Largest Element in a Stream*, *Kth Largest Element in an Array*, *K Closest Points to Origin*.

## Pattern 2 — Greedy simulation and scheduling
Many problems say "repeatedly take the largest (or most frequent, or cheapest) thing, do something, maybe put it back". A heap makes each step O(log n). Often the greedy choice is also what proves the answer is optimal: use the scarce resource (ladders, idle slots, capital) where it matters most.

```csharp
int LastStone(int[] stones)
{
    var pq = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));   // max-heap
    foreach (int s in stones) pq.Enqueue(s, s);
    while (pq.Count > 1)
    {
        int a = pq.Dequeue(), b = pq.Dequeue();
        if (a != b) pq.Enqueue(a - b, a - b);
    }
    return pq.Count == 0 ? 0 : pq.Peek();
}
```

```java
int lastStone(int[] stones) {
    PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());   // max-heap
    for (int s : stones) pq.offer(s);
    while (pq.size() > 1) {
        int a = pq.poll(), b = pq.poll();
        if (a != b) pq.offer(a - b);
    }
    return pq.isEmpty() ? 0 : pq.peek();
}
```

```python
def last_stone(stones):
    h = [-s for s in stones]                    # max-heap via negation
    heapq.heapify(h)
    while len(h) > 1:
        a, b = -heapq.heappop(h), -heapq.heappop(h)
        if a != b:
            heapq.heappush(h, -(a - b))
    return -h[0] if h else 0
```

```cpp
int lastStone(const vector<int>& stones) {
    priority_queue<int> pq(stones.begin(), stones.end());  // max-heap
    while (pq.size() > 1) {
        int a = pq.top(); pq.pop();
        int b = pq.top(); pq.pop();
        if (a != b) pq.push(a - b);
    }
    return pq.empty() ? 0 : pq.top();
}
```

> Remember: when "the best choice depends on what's left", keep what's left in a heap.

> **In real projects:** CPU and Kubernetes schedulers, hospital triage queues, and "process the most valuable order next" in trading systems.

Practise with: *Last Stone Weight*, *Furthest Building You Can Reach*, *Task Scheduler*, *Reorganize String*, *IPO*.

## Pattern 3 — Two heaps for the median
Keep the smaller half of the numbers in a **max**-heap `low` and the larger half in a **min**-heap `high`, with sizes equal or `low` one bigger. The median is `low`'s top (odd count) or the average of both tops (even count). Each insert is O(log n) and each median query O(1).

```csharp
var low = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));  // max-heap
var high = new PriorityQueue<int, int>();                                                // min-heap
void Add(int x)
{
    low.Enqueue(x, x);
    int t = low.Dequeue(); high.Enqueue(t, t);           // move low's max to high
    if (high.Count > low.Count) { t = high.Dequeue(); low.Enqueue(t, t); }
}
double Median() => low.Count > high.Count ? low.Peek() : (low.Peek() + (double)high.Peek()) / 2;
```

```java
PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());  // max-heap
PriorityQueue<Integer> high = new PriorityQueue<>();                           // min-heap
void add(int x) {
    low.offer(x);
    high.offer(low.poll());                              // move low's max to high
    if (high.size() > low.size()) low.offer(high.poll());
}
double median() { return low.size() > high.size() ? low.peek() : (low.peek() + (double) high.peek()) / 2; }
```

```python
low, high = [], []                              # low: max-heap (negated), high: min-heap
def add(x):
    heapq.heappush(low, -x)
    heapq.heappush(high, -heapq.heappop(low))   # move low's max to high
    if len(high) > len(low):
        heapq.heappush(low, -heapq.heappop(high))
def median():
    return -low[0] if len(low) > len(high) else (-low[0] + high[0]) / 2
```

```cpp
priority_queue<int> low;                                   // max-heap
priority_queue<int, vector<int>, greater<int>> high;       // min-heap
void add(int x) {
    low.push(x);
    high.push(low.top()); low.pop();                       // move low's max to high
    if (high.size() > low.size()) { low.push(high.top()); high.pop(); }
}
double median() { return low.size() > high.size() ? low.top() : (low.top() + (double)high.top()) / 2; }
```

> Remember: push through one heap into the other, then rebalance. That keeps every value in `low` ≤ every value in `high`.

> **In real projects:** Monitoring dashboards showing the median (p50) latency over a sliding window, and order-book style matching (best bid vs best ask), use two opposite heaps.

Practise with: *Find Median from Data Stream*.

## Pattern 4 — Merging k sorted sources
When you have k sorted lists (rows of a matrix, per-user feeds, files), keep the current head of each in a min-heap. Pop the smallest, output it, and push the next item from the same source. Producing the first m items costs O(k + m log k).

> Remember: store **(value, source, position)** in the heap so you know where the next item comes from.

> **In real projects:** Building a news feed from the timelines of people you follow, merging sorted shards of search results, and the merge phase of external sorting.

Practise with: *Kth Smallest Element in a Sorted Matrix*, *Design Twitter* (and *Merge k Sorted Lists* in the Linked list lesson).

## Complexity at a glance
| Task | With a heap | Alternative |
|---|---|---|
| k-th largest of n | O(n log k) | Sort: O(n log n); Quickselect: O(n) average |
| Top k of a stream | O(log k) per item | Not possible with sorting |
| Running median | O(log n) add, O(1) query | Re-sort: O(n log n) per query |
| Merge k sorted lists (N items) | O(N log k) | Merge one by one: O(N·k) |

## Common mistakes
- **Wrong heap direction:** using a max-heap of size k for the k largest (it keeps the wrong ones).
- **Forgetting `PriorityQueue` is a min-heap** in all three languages.
- **Comparator overflow:** `(a, b) -> a - b` can overflow; use `Integer.compare`.
- **Python tuple ties:** when priorities tie, Python compares the next tuple element. If that's an object without `<`, it crashes, so add a counter as a tiebreaker.
- **Expecting sorted iteration:** iterating a heap's array doesn't give sorted order; only popping does.
- **Changing an item's priority in place:** the heap won't notice. Push a new entry and skip stale ones.

## Heap vs neighbouring structures
| Need | Best tool |
|---|---|
| Min/max with frequent inserts and removals | Heap |
| Min/max over a sliding window | Monotonic deque (Sliding window lesson) |
| Sorted order of everything, once | Sort |
| Ordered set with delete-any and range queries | Balanced BST (`SortedSet`, `TreeMap`) |
| Single k-th element, offline | Quickselect |

## How to practise this lesson
First get fluent with your language's priority queue API (min, max, custom comparers, tuples). Do the top-k problems and decide each time which heap direction you need. Then do the greedy ones: say out loud what "best next choice" the heap gives you and why it's safe. Finish with the two-heap median and *IPO*, which uses two heaps for a different purpose.

## Interview answers
**How is a binary heap stored, and what do push and pop cost?**
As a complete binary tree in an array: the children of `i` are at `2i + 1` and `2i + 2`. Push appends and sifts up; pop moves the last element to the root and sifts down. Both follow one path of length log n, so they're O(log n); peeking is O(1), and building a heap from n items with heapify is O(n).

**How do you find the k largest elements efficiently?**
Scan once, keeping a min-heap of size k; when it grows past k, pop the smallest. At the end the heap holds the k largest and its root is the k-th largest. That's O(n log k) time and O(k) space, and it works on streams. For a one-off k-th element, quickselect is O(n) on average.

**How do you keep a running median of a stream?**
Two heaps: a max-heap with the smaller half and a min-heap with the larger half, balanced so the max-heap has the same size or one more. Insert by pushing through one into the other, then rebalance; the median is the max-heap's top or the average of both tops. That's O(log n) per insert and O(1) per query.

**When would you use a heap instead of sorting?**
When data arrives over time or changes between queries (streams, schedulers, simulations), or when you only need the top few items (k much smaller than n). Sorting is better when you need the full order once. Heaps are also the engine inside Dijkstra and k-way merges.
