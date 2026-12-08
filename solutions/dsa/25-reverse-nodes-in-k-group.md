# 25. Reverse Nodes in k-Group
note: Check that k nodes remain, reverse exactly that group, reconnect it, and move to the next group.

## Problem
Reverse the nodes of a linked list k at a time. A leftover group shorter than k stays as it is. Only relink nodes; don't change values.

## Hint 1
Handle one group at a time. Before reversing, make sure there really are k nodes ahead — otherwise stop.

## Hint 2
Keep a pointer to the node just before the group (start with a dummy). Reverse the k nodes the usual way, starting prev at the node after the group.

## Hint 3
After reversing, the old first node of the group is now its last: link the "before" node to the new first node, and make the old first node the new "before".

## Starter
```csharp
public class Solution {
    public ListNode ReverseKGroup(ListNode head, int k) {
        
    }
}
```

```java
class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        
    }
}
```

```python
class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        pass
```

## Solution
```csharp
public class Solution {
    public ListNode ReverseKGroup(ListNode head, int k) {
        var dummy = new ListNode(0, head);
        var before = dummy;
        while (true) {
            var kth = before;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;                       // fewer than k left
            ListNode after = kth.next, prev = after, curr = before.next;
            while (curr != after) { var nx = curr.next; curr.next = prev; prev = curr; curr = nx; }
            var oldFirst = before.next;
            before.next = kth;
            before = oldFirst;
        }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0, head), before = dummy;
        while (true) {
            ListNode kth = before;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;
            ListNode after = kth.next, prev = after, curr = before.next;
            while (curr != after) { ListNode nx = curr.next; curr.next = prev; prev = curr; curr = nx; }
            ListNode oldFirst = before.next;
            before.next = kth;
            before = oldFirst;
        }
        return dummy.next;
    }
}
```

```python
class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        before = dummy
        while True:
            kth = before
            for _ in range(k):
                kth = kth.next if kth else None
            if not kth:
                break  # fewer than k nodes left
            after = kth.next
            prev, curr = after, before.next
            while curr is not after:
                curr.next, prev, curr = prev, curr, curr.next
            old_first = before.next
            before.next = kth
            before = old_first
        return dummy.next
```

## Explain
**Time** O(n), **space** O(1). Each node is visited a constant number of times.
