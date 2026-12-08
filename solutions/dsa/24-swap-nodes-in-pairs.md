# 24. Swap Nodes in Pairs
note: Recursively: swap the first two nodes, and let the recursion handle the rest of the list.

## Problem
Swap every two adjacent nodes of a linked list (1→2→3→4 becomes 2→1→4→3) by relinking nodes, not by changing values.

## Hint 1
Think about just the first pair. After swapping, the second node becomes the head and the first node points to… what?

## Hint 2
It points to the result of swapping the rest of the list — the same problem, smaller. That's your recursion.

## Hint 3
Base case: fewer than two nodes, return head unchanged. Otherwise second = head.next; head.next = swap(second.next); second.next = head; return second.

## Starter
```csharp
public class Solution {
    public ListNode SwapPairs(ListNode head) {
        
    }
}
```

```java
class Solution {
    public ListNode swapPairs(ListNode head) {
        
    }
}
```

```python
class Solution:
    def swapPairs(self, head: Optional[ListNode]) -> Optional[ListNode]:
        pass
```

## Solution
```csharp
public class Solution {
    public ListNode SwapPairs(ListNode head) {
        if (head?.next == null) return head;
        var second = head.next;
        head.next = SwapPairs(second.next);
        second.next = head;
        return second;
    }
}
```

```java
class Solution {
    public ListNode swapPairs(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode second = head.next;
        head.next = swapPairs(second.next);
        second.next = head;
        return second;
    }
}
```

```python
class Solution:
    def swapPairs(self, head: Optional[ListNode]) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        second = head.next
        head.next = self.swapPairs(second.next)
        second.next = head
        return second
```

## Explain
**Time** O(n), **space** O(n) for the recursion stack (an iterative version with a dummy node is O(1)).
