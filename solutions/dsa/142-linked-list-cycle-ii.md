# 142. Linked List Cycle II
note: Floyd: find a meeting point with slow/fast, then restart one pointer at head and step both by one — they meet at the cycle's entrance.
tags: Hash Table, Linked List, Two Pointers

## Problem
Given the `head` of a linked list, return the node where a **cycle begins**: the first node you reach twice while following `next`. Return `null` if there's no cycle. Don't modify the list.

## Examples
**Example 1**
```text
Input:  3 -> 2 -> 0 -> -4, and -4 links back to the node 2
Output: the node 2 (index 1)
```

**Example 2**
```text
Input:  1 -> 2, and 2 links back to 1
Output: the node 1 (index 0)
```

**Example 3**
```text
Input:  1   (no cycle)
Output: null
```

## Constraints
- 0 ≤ number of nodes ≤ 10^4
- −10^5 ≤ Node.val ≤ 10^5

## Follow-up
Can you use O(1) memory?

## Hint 1
With a visited set, the entrance is simply the first node you see twice.

## Hint 2
For O(1) memory, start with *Linked List Cycle*: slow and fast meet somewhere inside the cycle. That meeting point isn't the entrance, but it's useful.

## Hint 3
Put one pointer back at `head` and leave the other at the meeting point. Move both one step at a time; where they meet is the entrance.

## Starter
```csharp
public class Solution {
    public ListNode DetectCycle(ListNode head) {
        
    }
}
```

```java
class Solution {
    public ListNode detectCycle(ListNode head) {
        
    }
}
```

```python
class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        pass
```

```cpp
class Solution {
public:
    ListNode* detectCycle(ListNode* head) {

    }
};
```

## Tests
- `(lambda h: Solution().detectCycle(h) is node_at(h, 1))(build_cycle([3, 2, 0, -4], 1))` => `True`
- `(lambda h: Solution().detectCycle(h) is node_at(h, 0))(build_cycle([1, 2], 0))` => `True`
- `Solution().detectCycle(build_cycle([1], -1))` => `None`
- `Solution().detectCycle(build_cycle([], -1))` => `None`
- `(lambda h: Solution().detectCycle(h) is node_at(h, 4))(build_cycle([1, 2, 3, 4, 5, 6], 4))` => `True`

## Understanding
Let `a` = the steps from `head` to the entrance, and let the cycle have length `c`. When slow and fast first meet `b` steps past the entrance, fast has gone twice as far as slow: `2(a + b) = a + b + k·c`, so `a = k·c − b`. That means walking `a` steps from the meeting point also lands on the entrance (it's `c − b` steps, plus whole laps). So a pointer starting at `head` and one starting at the meeting point, both moving one step at a time, meet exactly at the entrance.

## Approach 1: First repeated node
```csharp
public class Solution {
    public ListNode DetectCycle(ListNode head) {
        var seen = new HashSet<ListNode>();
        for (var c = head; c != null; c = c.next)
            if (!seen.Add(c)) return c;
        return null;
    }
}
```

```java
class Solution {
    public ListNode detectCycle(ListNode head) {
        Set<ListNode> seen = new HashSet<>();
        for (ListNode c = head; c != null; c = c.next)
            if (!seen.add(c)) return c;
        return null;
    }
}
```

```python
class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        seen = set()
        while head:
            if head in seen:
                return head
            seen.add(head)
            head = head.next
        return None
```

```cpp
class Solution {
public:
    ListNode* detectCycle(ListNode* head) {
        unordered_set<ListNode*> seen;
        for (ListNode* c = head; c; c = c->next)
            if (!seen.insert(c).second) return c;  // first node seen twice
        return nullptr;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 2: Floyd, then walk from the head
### Algorithm
1. `slow = fast = head`. Move slow 1 and fast 2 until they meet; if fast reaches `null`, return `null`.
2. `p = head`. While `p != slow`: `p = p.next`, `slow = slow.next`.
3. Return `p`.

```csharp
public class Solution {
    public ListNode DetectCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                var p = head;
                while (p != slow) { p = p.next; slow = slow.next; }
                return p;
            }
        }
        return null;
    }
}
```

```java
class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                ListNode p = head;
                while (p != slow) { p = p.next; slow = slow.next; }
                return p;
            }
        }
        return null;
    }
}
```

```python
class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow is fast:
                p = head
                while p is not slow:
                    p, slow = p.next, slow.next
                return p
        return None
```

```cpp
class Solution {
public:
    ListNode* detectCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) {                    // inside the cycle
                ListNode* p = head;
                while (p != slow) { p = p->next; slow = slow->next; }
                return p;                          // they meet at the cycle's start
            }
        }
        return nullptr;
    }
};
```

### Dry run — `3 -> 2 -> 0 -> -4 -> (back to 2)`
| phase | slow | fast / p |
|-------|------|----------|
| meet | 2, 0, **−4** | 0, 2, **−4** (meet at −4) |
| walk | −4 → 2 | p: 3 → 2 |

Both reach node **2**, the entrance.

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Give Approach 2 and be ready to derive `a = k·c − b` in two lines; that's what interviewers want to hear. The same two-phase trick finds the duplicate in *Find the Duplicate Number*.
