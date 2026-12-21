# 23. Merge k Sorted Lists
note: Merge the lists in pairs (1+2, 3+4, …) and repeat — log k rounds of linear merging; a min-heap of the k current heads works too.
tags: Linked List, Divide and Conquer, Heap (Priority Queue), Merge Sort

## Problem
You get an array of `k` linked lists, each sorted ascending. Merge them all into one sorted linked list and return its head.

## Examples
**Example 1**
```text
Input:  lists = [1 -> 4 -> 5, 1 -> 3 -> 4, 2 -> 6]
Output: 1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6
```

**Example 2**
```text
Input:  lists = []
Output: (empty)
```

**Example 3**
```text
Input:  lists = [(empty)]
Output: (empty)
```

## Constraints
- 0 ≤ k ≤ 10^4
- 0 ≤ length of each list ≤ 500, with at most 10^4 nodes in total (N)
- −10^4 ≤ Node.val ≤ 10^4

## Hint 1
You already know how to merge **two** sorted lists in linear time. What's the cost of merging the lists one by one into a growing result?

## Hint 2
That's O(N·k), because the early nodes get re-walked k times. Merge **pairs** instead: after one round there are k/2 lists, then k/4, and so on.

## Hint 3
Alternatively, keep the current head of every list in a min-heap. Pop the smallest, append it, and push its `next`.

## Starter
```csharp
public class Solution {
    public ListNode MergeKLists(ListNode[] lists) {
        
    }
}
```

```java
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        
    }
}
```

```python
class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        pass
```

```cpp
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {

    }
};
```

## Tests
- `to_list(Solution().mergeKLists([build_list([1, 4, 5]), build_list([1, 3, 4]), build_list([2, 6])]))` => `[1, 1, 2, 3, 4, 4, 5, 6]`
- `to_list(Solution().mergeKLists([]))` => `[]`
- `to_list(Solution().mergeKLists([build_list([])]))` => `[]`
- `to_list(Solution().mergeKLists([build_list([]), build_list([3]), build_list([]), build_list([1, 2])]))` => `[1, 2, 3]`
- `to_list(Solution().mergeKLists([build_list([5]), build_list([4]), build_list([3]), build_list([2]), build_list([1])]))` => `[1, 2, 3, 4, 5]`

## Understanding
Let N be the total number of nodes. The goal is O(N log k): every node takes part in log k comparisons, either as it passes through each merge round, or as it enters and leaves a heap of size k. Empty lists (`null` entries) and an empty array must be handled.

## Approach 1: Collect, sort, rebuild
```csharp
public class Solution {
    public ListNode MergeKLists(ListNode[] lists) {
        var vals = new List<int>();
        foreach (var l in lists) for (var c = l; c != null; c = c.next) vals.Add(c.val);
        vals.Sort();
        var dummy = new ListNode(0); var tail = dummy;
        foreach (int v in vals) { tail.next = new ListNode(v); tail = tail.next; }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode l : lists) for (ListNode c = l; c != null; c = c.next) vals.add(c.val);
        Collections.sort(vals);
        ListNode dummy = new ListNode(0), tail = dummy;
        for (int v : vals) { tail.next = new ListNode(v); tail = tail.next; }
        return dummy.next;
    }
}
```

```python
class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        vals = []
        for l in lists:
            while l:
                vals.append(l.val)
                l = l.next
        return build_list(sorted(vals))
```

```cpp
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        vector<int> vals;
        for (ListNode* l : lists) for (ListNode* c = l; c; c = c->next) vals.push_back(c->val);
        sort(vals.begin(), vals.end());
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int v : vals) { tail->next = new ListNode(v); tail = tail->next; }
        return dummy.next;
    }
};
```

### Complexity
- **Time:** O(N log N)
- **Space:** O(N), and it creates new nodes instead of relinking.

## Approach 2: Min-heap of current heads
### Algorithm
1. Push every non-empty list's head into a min-heap keyed by value.
2. Pop the smallest node, append it to the result, and push its `next` if there is one.
3. Repeat until the heap is empty.

```csharp
public class Solution {
    public ListNode MergeKLists(ListNode[] lists) {
        var pq = new PriorityQueue<ListNode, int>();
        foreach (var l in lists) if (l != null) pq.Enqueue(l, l.val);
        var dummy = new ListNode(0); var tail = dummy;
        while (pq.Count > 0) {
            var n = pq.Dequeue();
            tail.next = n; tail = n;
            if (n.next != null) pq.Enqueue(n.next, n.next.val);
        }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> a.val - b.val);
        for (ListNode l : lists) if (l != null) pq.offer(l);
        ListNode dummy = new ListNode(0), tail = dummy;
        while (!pq.isEmpty()) {
            ListNode n = pq.poll();
            tail.next = n; tail = n;
            if (n.next != null) pq.offer(n.next);
        }
        return dummy.next;
    }
}
```

```python
class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        heap = [(l.val, i, l) for i, l in enumerate(lists) if l]   # i breaks ties
        heapq.heapify(heap)
        dummy = tail = ListNode(0)
        while heap:
            _, i, n = heapq.heappop(heap)
            tail.next = tail = n
            if n.next:
                heapq.heappush(heap, (n.next.val, i, n.next))
        return dummy.next
```

```cpp
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        auto bigger = [](ListNode* a, ListNode* b) { return a->val > b->val; };
        priority_queue<ListNode*, vector<ListNode*>, decltype(bigger)> pq(bigger);   // min-heap by val
        for (ListNode* l : lists) if (l) pq.push(l);
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (!pq.empty()) {
            ListNode* n = pq.top(); pq.pop();
            tail->next = n; tail = n;
            if (n->next) pq.push(n->next);
        }
        return dummy.next;
    }
};
```

### Complexity
- **Time:** O(N log k)
- **Space:** O(k) for the heap

## Approach 3: Divide and conquer (pairwise merging)
### Algorithm
1. While more than one list remains: merge lists `0 & 1`, `2 & 3`, … into a new array (an odd one carries over).
2. Return the single remaining list (or `null`).

```csharp
public class Solution {
    public ListNode MergeKLists(ListNode[] lists) {
        if (lists.Length == 0) return null;
        var cur = new List<ListNode>(lists);
        while (cur.Count > 1) {
            var next = new List<ListNode>();
            for (int i = 0; i < cur.Count; i += 2)
                next.Add(i + 1 < cur.Count ? Merge(cur[i], cur[i + 1]) : cur[i]);
            cur = next;
        }
        return cur[0];
    }

    private static ListNode Merge(ListNode a, ListNode b) {
        var dummy = new ListNode(0); var tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = a ?? b;
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        if (lists.length == 0) return null;
        List<ListNode> cur = new ArrayList<>(Arrays.asList(lists));
        while (cur.size() > 1) {
            List<ListNode> next = new ArrayList<>();
            for (int i = 0; i < cur.size(); i += 2)
                next.add(i + 1 < cur.size() ? merge(cur.get(i), cur.get(i + 1)) : cur.get(i));
            cur = next;
        }
        return cur.get(0);
    }

    private static ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;
        return dummy.next;
    }
}
```

```python
class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        def merge(a, b):
            dummy = tail = ListNode(0)
            while a and b:
                if a.val <= b.val:
                    tail.next, a = a, a.next
                else:
                    tail.next, b = b, b.next
                tail = tail.next
            tail.next = a or b
            return dummy.next

        if not lists:
            return None
        while len(lists) > 1:
            lists = [merge(lists[i], lists[i + 1]) if i + 1 < len(lists) else lists[i]
                     for i in range(0, len(lists), 2)]
        return lists[0]
```

```cpp
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        if (lists.empty()) return nullptr;
        vector<ListNode*> cur = lists;
        while (cur.size() > 1) {                   // merge in pairs, halving each round
            vector<ListNode*> next;
            for (size_t i = 0; i < cur.size(); i += 2)
                next.push_back(i + 1 < cur.size() ? merge(cur[i], cur[i + 1]) : cur[i]);
            cur = next;
        }
        return cur[0];
    }
private:
    ListNode* merge(ListNode* a, ListNode* b) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (a && b) {
            if (a->val <= b->val) { tail->next = a; a = a->next; } else { tail->next = b; b = b->next; }
            tail = tail->next;
        }
        tail->next = a ? a : b;
        return dummy.next;
    }
};
```

### Dry run — `[1 4 5], [1 3 4], [2 6]`
| round | lists |
|-------|-------|
| start | `1 4 5` · `1 3 4` · `2 6` |
| 1 | `1 1 3 4 4 5` · `2 6` (carried) |
| 2 | **`1 1 2 3 4 4 5 6`** |

### Complexity
- **Time:** O(N log k) — log k rounds, each touching every node once.
- **Space:** O(k) for the array of lists (O(1) extra per merge).

## Explain
Either Approach 2 or 3 is the expected answer. The heap version is the one to mention for **streams** (for example, merging sorted log files without loading them). Pairwise merging is merge sort's merge phase, and it reuses *Merge Two Sorted Lists* directly. Say why one-by-one merging is O(N·k): the first list's nodes get walked k times.
