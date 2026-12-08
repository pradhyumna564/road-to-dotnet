# 19. Remove Nth Node From End of List
note: Move a lead pointer n steps ahead; when it hits the end, the trailing pointer sits just before the node to delete.

## Problem
Delete the n-th node counting from the end of a linked list and return the head, ideally in one pass.

## Hint 1
Counting the length first then walking again works in two passes. Can two pointers do it in one?

## Hint 2
If one pointer starts n nodes ahead of another and both move together, the gap stays n.

## Hint 3
Start both at a dummy node before head. Advance `fast` n + 1 times, then move both until fast is null; slow.next is the node to remove.

## Starter
```csharp
public class Solution {
    public ListNode RemoveNthFromEnd(ListNode head, int n) {
        
    }
}
```

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        
    }
}
```

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        pass
```

## Solution
```csharp
public class Solution {
    public ListNode RemoveNthFromEnd(ListNode head, int n) {
        var dummy = new ListNode(0, head);
        ListNode slow = dummy, fast = dummy;
        for (int i = 0; i <= n; i++) fast = fast.next;
        while (fast != null) { slow = slow.next; fast = fast.next; }
        slow.next = slow.next.next;
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
        for (int i = 0; i <= n; i++) fast = fast.next;
        while (fast != null) { slow = slow.next; fast = fast.next; }
        slow.next = slow.next.next;
        return dummy.next;
    }
}
```

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        slow = fast = dummy
        for _ in range(n + 1):
            fast = fast.next
        while fast:
            slow, fast = slow.next, fast.next
        slow.next = slow.next.next
        return dummy.next
```

## Explain
**Time** O(n), **space** O(1). The dummy node handles removing the head itself.
