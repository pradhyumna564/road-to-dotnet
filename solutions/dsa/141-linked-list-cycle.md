# 141. Linked List Cycle
note: Floyd's tortoise and hare: a fast pointer (2 steps) meets the slow one (1 step) only if there's a cycle.

## Problem
Decide whether a linked list loops back on itself somewhere. Try to use O(1) memory.

## Hint 1
A set of visited nodes works but uses O(n) memory.

## Hint 2
Imagine two runners on a track, one twice as fast. On a loop, the fast one eventually laps the slow one.

## Hint 3
Move slow by one and fast by two. If fast reaches null there is no cycle; if they ever point to the same node, there is.

## Starter
```csharp
public class Solution {
    public bool HasCycle(ListNode head) {
        
    }
}
```

```java
class Solution {
    public boolean hasCycle(ListNode head) {
        
    }
}
```

```python
class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        pass
```

## Solution
```csharp
public class Solution {
    public bool HasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }
}
```

```python
class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
            if slow is fast:
                return True
        return False
```

## Explain
**Time** O(n), **space** O(1). Once both are inside the cycle, the gap shrinks by one each step, so they must meet.
