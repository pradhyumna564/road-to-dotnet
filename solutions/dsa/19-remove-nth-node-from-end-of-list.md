# 19. Remove Nth Node From End of List
note: Dummy head, move fast n + 1 steps ahead, then move both until fast is null — slow sits just before the node to delete.
tags: Linked List, Two Pointers

## Problem
Given the `head` of a linked list and an integer `n`, remove the **n-th node from the end** and return the head of the resulting list.

## Examples
**Example 1**
```text
Input:  head = 10 -> 20 -> 30 -> 40 -> 50, n = 2
Output: 10 -> 20 -> 30 -> 50
```
The 2nd node from the end is 40.

**Example 2**
```text
Input:  head = 1, n = 1
Output: (empty)
```

**Example 3**
```text
Input:  head = 1 -> 2, n = 2
Output: 2
```
The head itself is removed.

## Constraints
- 1 ≤ number of nodes (sz) ≤ 30
- 0 ≤ Node.val ≤ 100
- 1 ≤ n ≤ sz

## Follow-up
Can you do it in one pass?

## Hint 1
To delete a node in a singly linked list, which node do you actually need a pointer to?

## Hint 2
The node **before** it, so you can do `prev.next = prev.next.next`. When the head itself is deleted there's no "before", unless you add a dummy node.

## Hint 3
Two pointers `n + 1` nodes apart, both starting at the dummy: when the front one falls off the end, the back one is right before the target.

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

```cpp
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {

    }
};
```

## Tests
- `to_list(Solution().removeNthFromEnd(build_list([10, 20, 30, 40, 50]), 2))` => `[10, 20, 30, 50]`
- `to_list(Solution().removeNthFromEnd(build_list([1]), 1))` => `[]`
- `to_list(Solution().removeNthFromEnd(build_list([1, 2]), 2))` => `[2]`
- `to_list(Solution().removeNthFromEnd(build_list([1, 2]), 1))` => `[1]`
- `to_list(Solution().removeNthFromEnd(build_list([5, 6, 7]), 3))` => `[6, 7]`

## Understanding
"n-th from the end" is "(length − n)-th from the start" (0-based), but you don't know the length up front. The dummy node handles removing the head (n = length) without a special case.

## Approach 1: Count, then delete
```csharp
public class Solution {
    public ListNode RemoveNthFromEnd(ListNode head, int n) {
        int len = 0;
        for (var c = head; c != null; c = c.next) len++;
        var dummy = new ListNode(0, head);
        var prev = dummy;
        for (int i = 0; i < len - n; i++) prev = prev.next;
        prev.next = prev.next.next;
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        int len = 0;
        for (ListNode c = head; c != null; c = c.next) len++;
        ListNode dummy = new ListNode(0, head), prev = dummy;
        for (int i = 0; i < len - n; i++) prev = prev.next;
        prev.next = prev.next.next;
        return dummy.next;
    }
}
```

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        length, c = 0, head
        while c:
            length, c = length + 1, c.next
        dummy = prev = ListNode(0, head)
        for _ in range(length - n):
            prev = prev.next
        prev.next = prev.next.next
        return dummy.next
```

```cpp
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        int len = 0;
        for (ListNode* c = head; c; c = c->next) len++;
        ListNode dummy(0, head);
        ListNode* prev = &dummy;
        for (int i = 0; i < len - n; i++) prev = prev->next;
        prev->next = prev->next->next;
        return dummy.next;
    }
};
```

### Complexity
- **Time:** O(L), in two passes.
- **Space:** O(1)

## Approach 2: One pass with a gap
### Algorithm
1. `dummy.next = head`; `fast = slow = dummy`.
2. Move `fast` forward `n + 1` times.
3. While `fast != null`: move both one step.
4. `slow.next = slow.next.next`; return `dummy.next`.

```csharp
public class Solution {
    public ListNode RemoveNthFromEnd(ListNode head, int n) {
        var dummy = new ListNode(0, head);
        ListNode fast = dummy, slow = dummy;
        for (int i = 0; i <= n; i++) fast = fast.next;
        while (fast != null) { fast = fast.next; slow = slow.next; }
        slow.next = slow.next.next;
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), fast = dummy, slow = dummy;
        for (int i = 0; i <= n; i++) fast = fast.next;
        while (fast != null) { fast = fast.next; slow = slow.next; }
        slow.next = slow.next.next;
        return dummy.next;
    }
}
```

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = fast = slow = ListNode(0, head)
        for _ in range(n + 1):
            fast = fast.next
        while fast:
            fast, slow = fast.next, slow.next
        slow.next = slow.next.next
        return dummy.next
```

```cpp
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0, head);
        ListNode* fast = &dummy;
        ListNode* slow = &dummy;
        for (int i = 0; i <= n; i++) fast = fast->next;   // gap of n + 1
        while (fast) { fast = fast->next; slow = slow->next; }
        slow->next = slow->next->next;                    // slow is just before the target
        return dummy.next;
    }
};
```

### Dry run — `10 20 30 40 50`, `n = 2`
| phase | slow | fast |
|-------|------|------|
| after the 3-step head start | dummy | 30 |
| move | 10 | 40 |
| move | 20 | 50 |
| move | 30 | null → stop |

`slow` is 30, so delete 30's next (40): **10 → 20 → 30 → 50**.

### Complexity
- **Time:** O(L), in one pass.
- **Space:** O(1)

## Explain
Give Approach 2. Explain both choices: the dummy (so deleting the head works) and the gap of **n + 1** (so `slow` stops at the node before the target, not on it).
