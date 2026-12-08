# 143. Reorder List
note: Find the middle, reverse the second half, then weave the two halves together.

## Problem
Rearrange a list L0 → L1 → … → Ln into L0 → Ln → L1 → Ln−1 → … in place, by relinking nodes.

## Hint 1
The new order alternates between the front and the back. Walking backwards in a singly linked list is the hard part.

## Hint 2
Split the list at its middle (slow/fast pointers), then reverse the second half so its "back" becomes a front.

## Hint 3
Now merge by alternating: one node from the first half, one from the reversed second half.

## Starter
```csharp
public class Solution {
    public void ReorderList(ListNode head) {
        
    }
}
```

```java
class Solution {
    public void reorderList(ListNode head) {
        
    }
}
```

```python
class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        pass
```

## Solution
```csharp
public class Solution {
    public void ReorderList(ListNode head) {
        ListNode slow = head, fast = head.next;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode second = slow.next, prev = null;
        slow.next = null;                               // cut the list in two
        while (second != null) { var nx = second.next; second.next = prev; prev = second; second = nx; }
        ListNode first = head; second = prev;
        while (second != null) {
            ListNode n1 = first.next, n2 = second.next;
            first.next = second;
            second.next = n1;
            first = n1; second = n2;
        }
    }
}
```

```java
class Solution {
    public void reorderList(ListNode head) {
        ListNode slow = head, fast = head.next;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode second = slow.next, prev = null;
        slow.next = null;
        while (second != null) { ListNode nx = second.next; second.next = prev; prev = second; second = nx; }
        ListNode first = head; second = prev;
        while (second != null) {
            ListNode n1 = first.next, n2 = second.next;
            first.next = second;
            second.next = n1;
            first = n1; second = n2;
        }
    }
}
```

```python
class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        slow, fast = head, head.next
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
        second, prev = slow.next, None
        slow.next = None  # cut the list in two
        while second:
            second.next, prev, second = prev, second, second.next
        first, second = head, prev
        while second:
            n1, n2 = first.next, second.next
            first.next, second.next = second, n1
            first, second = n1, n2
```

## Explain
**Time** O(n), **space** O(1). It combines three classic moves: find middle, reverse, merge.
