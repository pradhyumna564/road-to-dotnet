# 141. Linked List Cycle
note: Floyd's tortoise and hare — slow moves 1, fast moves 2; they meet only if there is a cycle, otherwise fast reaches null.
tags: Hash Table, Linked List, Two Pointers

## Problem
Given the `head` of a linked list, return `true` if the list has a **cycle**, meaning that following `next` pointers eventually revisits a node. Otherwise return `false`.

## Examples
**Example 1**
```text
Input:  3 -> 2 -> 0 -> -4, and -4 links back to the node 2
Output: true
```

**Example 2**
```text
Input:  1 -> 2, and 2 links back to 1
Output: true
```

**Example 3**
```text
Input:  1   (no cycle)
Output: false
```

## Constraints
- 0 ≤ number of nodes ≤ 10^4
- −10^5 ≤ Node.val ≤ 10^5

## Follow-up
Can you solve it with O(1) memory?

## Hint 1
The simplest idea: remember every node you've visited. What do you do if you see one again?

## Hint 2
For O(1) memory, run two pointers at different speeds. On a circular track, what happens to a faster runner?

## Hint 3
`slow` moves 1 step, `fast` moves 2. If `fast` reaches `null`, there's no cycle. If `slow == fast` at any point, there is one.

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

```cpp
class Solution {
public:
    bool hasCycle(ListNode* head) {

    }
};
```

## Tests
- `Solution().hasCycle(build_cycle([3, 2, 0, -4], 1))` => `True`
- `Solution().hasCycle(build_cycle([1, 2], 0))` => `True`
- `Solution().hasCycle(build_cycle([1], -1))` => `False`
- `Solution().hasCycle(build_cycle([], -1))` => `False`
- `Solution().hasCycle(build_cycle([1, 1, 1, 1], -1))` => `False`
- `Solution().hasCycle(build_cycle([5], 0))` => `True`

## Understanding
`build_cycle(vals, pos)` makes the last node point back to index `pos` (−1 means no cycle). Compare **nodes**, not values: `[1, 1, 1, 1]` has repeated values but no cycle. You can't detect a cycle by walking "until the end", because in a cycle there is no end.

## Approach 1: Remember visited nodes
```csharp
public class Solution {
    public bool HasCycle(ListNode head) {
        var seen = new HashSet<ListNode>();
        for (var c = head; c != null; c = c.next)
            if (!seen.Add(c)) return true;
        return false;
    }
}
```

```java
class Solution {
    public boolean hasCycle(ListNode head) {
        Set<ListNode> seen = new HashSet<>();
        for (ListNode c = head; c != null; c = c.next)
            if (!seen.add(c)) return true;
        return false;
    }
}
```

```python
class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        seen = set()
        while head:
            if head in seen:
                return True
            seen.add(head)
            head = head.next
        return False
```

```cpp
class Solution {
public:
    bool hasCycle(ListNode* head) {
        unordered_set<ListNode*> seen;            // node addresses
        for (ListNode* c = head; c; c = c->next)
            if (!seen.insert(c).second) return true;
        return false;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 2: Floyd's fast and slow pointers
### Algorithm
1. `slow = fast = head`.
2. While `fast` and `fast.next`: `slow = slow.next`, `fast = fast.next.next`; if `slow == fast`, return true.
3. Return false.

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
            slow = slow.next
            fast = fast.next.next
            if slow is fast:
                return True
        return False
```

```cpp
class Solution {
public:
    bool hasCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) return true;
        }
        return false;
    }
};
```

### Dry run — `3 -> 2 -> 0 -> -4 -> (back to 2)`
| step | slow | fast |
|------|------|------|
| start | 3 | 3 |
| 1 | 2 | 0 |
| 2 | 0 | 2 |
| 3 | −4 | −4 → **meet: true** |

### Complexity
- **Time:** O(n) — once both are in the cycle, the gap closes by one each step.
- **Space:** O(1)

## Explain
Give Approach 2, explaining why they must meet: inside the cycle, `fast` gains exactly one node per step on `slow`, so the gap shrinks to zero and can't jump over it. The follow-up, finding **where** the cycle starts, is *Linked List Cycle II*.
