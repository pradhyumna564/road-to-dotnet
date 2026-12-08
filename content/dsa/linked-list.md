## Singly and doubly linked lists
```csharp
public class ListNode(int val, ListNode? next = null) { public int val = val; public ListNode? next = next; }
```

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

## Reversal
```csharp
ListNode? Reverse(ListNode? head)
{
    ListNode? prev = null;
    while (head != null) { var next = head.next; head.next = prev; prev = head; head = next; }
    return prev;
}
```

## Cycle detection (Floyd)
Slow moves 1, fast moves 2. If they meet, there's a cycle.

## Merge technique
Merge two sorted lists (above); merge k lists with a PriorityQueue holding each list's head — O(n log k).

> Remember: draw the pointers on paper before coding — most bugs are losing a `next`.
