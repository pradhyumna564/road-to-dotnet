# 24. Swap Nodes in Pairs
note: Swap the first two nodes and attach the recursively swapped rest; iteratively, a dummy head and a prev pointer rewire each pair.
tags: Linked List, Recursion

## Problem
Given the head of a linked list, swap every two adjacent nodes and return the new head. Swap the **nodes** themselves (change pointers), not their values. If the list has an odd length, the last node stays where it is.

## Examples
**Example 1**
```text
Input:  1 -> 2 -> 3 -> 4
Output: 2 -> 1 -> 4 -> 3
```

**Example 2**
```text
Input:  1 -> 2 -> 3
Output: 2 -> 1 -> 3
```

**Example 3**
```text
Input:  (empty)
Output: (empty)
```

## Constraints
- 0 ≤ number of nodes ≤ 100
- 0 ≤ Node.val ≤ 100

## Hint 1
What should happen with zero or one node left? That's your base case.

## Hint 2
For two or more nodes `a → b → rest`: the answer starts with `b`, then `a`, then the swapped version of `rest`.

## Hint 3
`second = head.next; head.next = SwapPairs(second.next); second.next = head; return second;`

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

```cpp
class Solution {
public:
    ListNode* swapPairs(ListNode* head) {

    }
};
```

## Tests
- `to_list(Solution().swapPairs(build_list([1, 2, 3, 4])))` => `[2, 1, 4, 3]`
- `to_list(Solution().swapPairs(build_list([1, 2, 3])))` => `[2, 1, 3]`
- `to_list(Solution().swapPairs(build_list([])))` => `[]`
- `to_list(Solution().swapPairs(build_list([9])))` => `[9]`
- `to_list(Solution().swapPairs(build_list([5, 6, 7, 8, 9, 10])))` => `[6, 5, 8, 7, 10, 9]`

## Understanding
This is *Reverse Nodes in k-Group* with k = 2, small enough that the recursive version is three lines. The order of pointer changes matters: save `second` before you overwrite `head.next`.

## Approach 1: Recursion
### Algorithm
1. If `head` or `head.next` is null, return `head`.
2. `second = head.next`.
3. `head.next = SwapPairs(second.next)`; `second.next = head`.
4. Return `second`.

```csharp
public class Solution {
    public ListNode SwapPairs(ListNode head) {
        if (head == null || head.next == null) return head;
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

```cpp
class Solution {
public:
    ListNode* swapPairs(ListNode* head) {
        if (!head || !head->next) return head;
        ListNode* second = head->next;
        head->next = swapPairs(second->next);      // the rest, already swapped
        second->next = head;
        return second;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) call stack (n/2 frames)

## Approach 2: Iterative with a dummy head
### Algorithm
1. `dummy.next = head`, `prev = dummy`.
2. While `prev.next` and `prev.next.next` exist: `a = prev.next`, `b = a.next`; `a.next = b.next`; `b.next = a`; `prev.next = b`; `prev = a`.
3. Return `dummy.next`.

```csharp
public class Solution {
    public ListNode SwapPairs(ListNode head) {
        var dummy = new ListNode(0, head);
        var prev = dummy;
        while (prev.next != null && prev.next.next != null) {
            ListNode a = prev.next, b = a.next;
            a.next = b.next;
            b.next = a;
            prev.next = b;
            prev = a;
        }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode swapPairs(ListNode head) {
        ListNode dummy = new ListNode(0, head), prev = dummy;
        while (prev.next != null && prev.next.next != null) {
            ListNode a = prev.next, b = a.next;
            a.next = b.next;
            b.next = a;
            prev.next = b;
            prev = a;
        }
        return dummy.next;
    }
}
```

```python
class Solution:
    def swapPairs(self, head: Optional[ListNode]) -> Optional[ListNode]:
        dummy = prev = ListNode(0, head)
        while prev.next and prev.next.next:
            a, b = prev.next, prev.next.next
            a.next = b.next
            b.next = a
            prev.next = b
            prev = a
        return dummy.next
```

```cpp
class Solution {
public:
    ListNode* swapPairs(ListNode* head) {
        ListNode dummy(0, head);
        ListNode* prev = &dummy;
        while (prev->next && prev->next->next) {
            ListNode* a = prev->next;
            ListNode* b = a->next;
            a->next = b->next;
            b->next = a;
            prev->next = b;
            prev = a;
        }
        return dummy.next;
    }
};
```

### Dry run — `1 2 3 4`
| prev | a, b | list after |
|------|------|------------|
| dummy | 1, 2 | dummy → 2 → 1 → 3 → 4 |
| 1 | 3, 4 | dummy → 2 → 1 → 4 → 3 |
| 3 | — (nothing left) | **2 1 4 3** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Lead with the recursion, because it reads exactly like the problem statement: "swap the first pair, then the rest". If asked for O(1) space, give the iterative version and explain the three pointer changes plus moving `prev` to `a` (now the second node of the pair).
