# 206. Reverse Linked List
note: Walk the list once, flipping each node's next pointer to the previous node.

## Problem
Reverse a singly linked list and return the new head.

## Hint 1
You need to remember three nodes at each step: the previous one, the current one, and the one after it.

## Hint 2
Save next = curr.next before you overwrite curr.next — otherwise you lose the rest of the list.

## Hint 3
Set curr.next = prev, then shift: prev = curr, curr = next. When curr is null, prev is the new head.

## Starter
```csharp
public class Solution {
    public ListNode ReverseList(ListNode head) {
        
    }
}
```

```java
class Solution {
    public ListNode reverseList(ListNode head) {
        
    }
}
```

```python
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        pass
```

## Solution
```csharp
public class Solution {
    public ListNode ReverseList(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            var next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}
```

```java
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}
```

```python
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev, curr = None, head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev, curr = curr, nxt
        return prev
```

## Explain
**Time** O(n), **space** O(1) iteratively. The recursive version is shorter but uses O(n) stack.
