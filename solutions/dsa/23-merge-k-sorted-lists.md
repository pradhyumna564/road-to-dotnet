# 23. Merge k Sorted Lists
note: A min-heap holding the current head of each list always gives the next smallest node.

## Problem
Merge k sorted linked lists into one sorted linked list.

## Hint 1
Merging lists one by one into a growing result is O(k · N). Can you pick the overall smallest head faster?

## Hint 2
Put the first node of every list into a min-heap keyed by value.

## Hint 3
Pop the smallest, append it to the result, and push its next node (if any). Repeat until the heap is empty.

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

## Solution
```csharp
public class Solution {
    public ListNode MergeKLists(ListNode[] lists) {
        var pq = new PriorityQueue<ListNode, int>();
        foreach (var l in lists) if (l != null) pq.Enqueue(l, l.val);
        var dummy = new ListNode();
        var tail = dummy;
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
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode l : lists) if (l != null) pq.add(l);
        ListNode dummy = new ListNode(), tail = dummy;
        while (!pq.isEmpty()) {
            ListNode n = pq.poll();
            tail.next = n; tail = n;
            if (n.next != null) pq.add(n.next);
        }
        return dummy.next;
    }
}
```

```python
class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        heap = [(l.val, i, l) for i, l in enumerate(lists) if l]  # i breaks ties
        heapq.heapify(heap)
        dummy = tail = ListNode()
        while heap:
            _, i, n = heapq.heappop(heap)
            tail.next = tail = n
            if n.next:
                heapq.heappush(heap, (n.next.val, i, n.next))
        return dummy.next
```

## Explain
**Time** O(N log k) for N total nodes, **space** O(k). Pairwise divide-and-conquer merging has the same time and O(1) extra space.
