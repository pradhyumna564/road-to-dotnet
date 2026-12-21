# 25. Reverse Nodes in k-Group
note: With a dummy head, repeatedly check that k nodes remain, reverse exactly those k, and reconnect the group between the previous group's tail and the next group.
tags: Linked List, Recursion

## Problem
Given the `head` of a linked list and an integer `k`, reverse the nodes `k` at a time and return the new head. If the number of nodes left at the end is less than `k`, leave them as they are. Change pointers only; don't just swap the values.

## Examples
**Example 1**
```text
Input:  head = 1 -> 2 -> 3 -> 4 -> 5, k = 2
Output: 2 -> 1 -> 4 -> 3 -> 5
```

**Example 2**
```text
Input:  head = 1 -> 2 -> 3 -> 4 -> 5, k = 3
Output: 3 -> 2 -> 1 -> 4 -> 5
```
Only 2 nodes are left after the first group, which is fewer than 3, so they stay.

**Example 3**
```text
Input:  head = 1 -> 2 -> 3, k = 1
Output: 1 -> 2 -> 3
```

## Constraints
- 1 ≤ k ≤ n ≤ 5000
- 0 ≤ Node.val ≤ 1000

## Follow-up
Can you do it with O(1) extra memory?

## Hint 1
Break it into pieces: (a) check that at least `k` nodes remain, (b) reverse exactly `k` nodes, (c) hook the reversed group back into the list.

## Hint 2
To reconnect a group you need two outside nodes: the node **before** the group (`groupPrev`) and the node **after** it (`groupNext`). After reversing, the old first node of the group becomes its last.

## Hint 3
Reverse the group with `prev` starting at `groupNext` (not `null`), so the group's new tail already points onward. Then set `groupPrev.next = kth` and make the old first node the new `groupPrev`.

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

```cpp
class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {

    }
};
```

## Tests
- `to_list(Solution().reverseKGroup(build_list([1, 2, 3, 4, 5]), 2))` => `[2, 1, 4, 3, 5]`
- `to_list(Solution().reverseKGroup(build_list([1, 2, 3, 4, 5]), 3))` => `[3, 2, 1, 4, 5]`
- `to_list(Solution().reverseKGroup(build_list([1, 2, 3]), 1))` => `[1, 2, 3]`
- `to_list(Solution().reverseKGroup(build_list([1, 2]), 2))` => `[2, 1]`
- `to_list(Solution().reverseKGroup(build_list([1, 2, 3, 4, 5, 6]), 3))` => `[3, 2, 1, 6, 5, 4]`

## Understanding
This is *Reverse Linked List* applied to segments, plus careful reconnection. The leftover tail (fewer than k nodes) must stay in order, so you must **look ahead** before reversing. A dummy head means the first group, whose new head becomes the list's head, isn't a special case.

## Approach 1: Recursion
### Intuition
Check that the first `k` nodes exist. Recursively process everything after them. Then reverse the first `k` nodes onto the front of that processed rest.

```csharp
public class Solution {
    public ListNode ReverseKGroup(ListNode head, int k) {
        var cur = head;
        for (int i = 0; i < k; i++) { if (cur == null) return head; cur = cur.next; }
        ListNode prev = ReverseKGroup(cur, k), node = head;
        for (int i = 0; i < k; i++) { var nx = node.next; node.next = prev; prev = node; node = nx; }
        return prev;
    }
}
```

```java
class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode cur = head;
        for (int i = 0; i < k; i++) { if (cur == null) return head; cur = cur.next; }
        ListNode prev = reverseKGroup(cur, k), node = head;
        for (int i = 0; i < k; i++) { ListNode nx = node.next; node.next = prev; prev = node; node = nx; }
        return prev;
    }
}
```

```python
class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        cur = head
        for _ in range(k):
            if not cur:
                return head
            cur = cur.next
        prev, node = self.reverseKGroup(cur, k), head
        for _ in range(k):
            nxt = node.next
            node.next = prev
            prev, node = node, nxt
        return prev
```

```cpp
class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        ListNode* cur = head;
        for (int i = 0; i < k; i++) { if (!cur) return head; cur = cur->next; }   // fewer than k left
        ListNode* prev = reverseKGroup(cur, k);    // the rest, already done
        ListNode* node = head;
        for (int i = 0; i < k; i++) { ListNode* nx = node->next; node->next = prev; prev = node; node = nx; }
        return prev;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n / k) call stack

## Approach 2: Iterative with a dummy head
### Algorithm
1. `dummy.next = head`, `groupPrev = dummy`.
2. Loop: walk `k` steps from `groupPrev` to find `kth`; if you hit `null`, stop.
3. `groupNext = kth.next`. Reverse the nodes from `groupPrev.next` up to `kth`, with `prev` starting at `groupNext`.
4. `first = groupPrev.next` (now the group's tail); `groupPrev.next = kth`; `groupPrev = first`.
5. Return `dummy.next`.

```csharp
public class Solution {
    public ListNode ReverseKGroup(ListNode head, int k) {
        var dummy = new ListNode(0, head);
        var groupPrev = dummy;
        while (true) {
            var kth = groupPrev;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;
            var groupNext = kth.next;
            ListNode prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) { var nx = cur.next; cur.next = prev; prev = cur; cur = nx; }
            var first = groupPrev.next;
            groupPrev.next = kth;
            groupPrev = first;
        }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0, head), groupPrev = dummy;
        while (true) {
            ListNode kth = groupPrev;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;
            ListNode groupNext = kth.next, prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) { ListNode nx = cur.next; cur.next = prev; prev = cur; cur = nx; }
            ListNode first = groupPrev.next;
            groupPrev.next = kth;
            groupPrev = first;
        }
        return dummy.next;
    }
}
```

```python
class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        dummy = group_prev = ListNode(0, head)
        while True:
            kth = group_prev
            for _ in range(k):
                kth = kth.next
                if not kth:
                    return dummy.next
            group_next = kth.next
            prev, cur = group_next, group_prev.next
            while cur is not group_next:
                nxt = cur.next
                cur.next = prev
                prev, cur = cur, nxt
            first = group_prev.next
            group_prev.next = kth
            group_prev = first
```

```cpp
class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        ListNode dummy(0, head);
        ListNode* groupPrev = &dummy;
        while (true) {
            ListNode* kth = groupPrev;
            for (int i = 0; i < k && kth; i++) kth = kth->next;
            if (!kth) break;
            ListNode* groupNext = kth->next;
            ListNode* prev = groupNext;
            ListNode* cur = groupPrev->next;
            while (cur != groupNext) { ListNode* nx = cur->next; cur->next = prev; prev = cur; cur = nx; }
            ListNode* first = groupPrev->next;     // now the group's last node
            groupPrev->next = kth;
            groupPrev = first;
        }
        return dummy.next;
    }
};
```

### Dry run — `1 2 3 4 5`, `k = 2`
| group | groupPrev | kth | after reversing and reconnecting |
|-------|-----------|-----|----------------------------------|
| 1 | dummy | 2 | dummy → 2 → 1 → 3 → 4 → 5; groupPrev = 1 |
| 2 | 1 | 4 | dummy → 2 → 1 → 4 → 3 → 5; groupPrev = 3 |
| 3 | 3 | null (only 5 left) | stop → **2 1 4 3 5** |

### Complexity
- **Time:** O(n) — each node is visited twice (look-ahead plus reversal).
- **Space:** O(1)

## Explain
Give Approach 2 for the O(1)-memory follow-up, and draw the four pointers (`groupPrev`, `kth`, `groupNext`, `first`) before coding. The trick that removes most bugs is starting the reversal with `prev = groupNext`, so the reversed group's tail is already connected to the rest. Approach 1 is shorter, and a fine first answer.
