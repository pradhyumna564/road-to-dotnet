## Singly and doubly linked lists
```csharp
public class ListNode(int val, ListNode? next = null) { public int val = val; public ListNode? next = next; }
```

```java
class ListNode { int val; ListNode next; ListNode(int val, ListNode next) { this.val = val; this.next = next; } }
```

```python
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
```

> **In real projects:** LinkedList<T> backs LRU caches; browsers' back/forward history is a doubly linked list.

## Dummy head trick
A fake node before the head removes special cases when the head itself may change.

```csharp
ListNode Merge(ListNode? a, ListNode? b)
{
    var dummy = new ListNode(0); var tail = dummy;
    while (a != null && b != null)
    {
        if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = a ?? b;
    return dummy.next!;
}
```

```java
ListNode merge(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0, null), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = a != null ? a : b;
    return dummy.next;
}
```

```python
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
```

> **In real projects:** Removes special cases when inserting into or merging lists — fewer bugs in edge cases.

## Reversal
```csharp
ListNode? Reverse(ListNode? head)
{
    ListNode? prev = null;
    while (head != null) { var next = head.next; head.next = prev; prev = head; head = next; }
    return prev;
}
```

```java
ListNode reverse(ListNode head) {
    ListNode prev = null;
    while (head != null) { ListNode next = head.next; head.next = prev; prev = head; head = next; }
    return prev;
}
```

```python
def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev
```

> **In real projects:** Undo stacks and reversing processing order in pipelines.

## Cycle detection (Floyd)
Slow moves 1, fast moves 2. If they meet, there's a cycle.

> **In real projects:** Detecting loops in linked data such as a misconfigured redirect chain or a corrupted list.

## Merge technique
Merge two sorted lists (above); merge k lists with a PriorityQueue holding each list's head — O(n log k).

> Remember: draw the pointers on paper before coding — most bugs are losing a `next`.

> **In real projects:** Merging sorted results from multiple database shards into one sorted page.
