# 876. Middle of the Linked List
note: Fast moves two steps, slow moves one; when fast can't move two more, slow is at the middle (the second middle for even lengths).
tags: Linked List, Two Pointers

## Problem
Given the `head` of a non-empty singly linked list, return its **middle node**. If the list has two middle nodes (even length), return the **second** one.

## Examples
**Example 1**
```text
Input:  head = 7 -> 3 -> 9
Output: node 3   (the list from there is 3 -> 9)
```

**Example 2**
```text
Input:  head = 7 -> 3 -> 9 -> 1
Output: node 9   (the list from there is 9 -> 1)
```
The two middles are 3 and 9; return the second.

**Example 3**
```text
Input:  head = 5
Output: node 5
```

## Constraints
- 1 ≤ number of nodes ≤ 100
- 1 ≤ Node.val ≤ 100

## Hint 1
You could count the nodes first, then walk halfway. Can you do it in a single pass?

## Hint 2
If one pointer moves twice as fast as another, where is the slow one when the fast one reaches the end?

## Hint 3
`slow = fast = head`; while `fast != null && fast.next != null`: `slow = slow.next`, `fast = fast.next.next`. Return `slow`.

## Starter
```csharp
public class Solution {
    public ListNode MiddleNode(ListNode head) {
        
    }
}
```

```java
class Solution {
    public ListNode middleNode(ListNode head) {
        
    }
}
```

```python
class Solution:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        pass
```

```cpp
class Solution {
public:
    ListNode* middleNode(ListNode* head) {

    }
};
```

## Tests
- `to_list(Solution().middleNode(build_list([7, 3, 9])))` => `[3, 9]`
- `to_list(Solution().middleNode(build_list([7, 3, 9, 1])))` => `[9, 1]`
- `to_list(Solution().middleNode(build_list([5])))` => `[5]`
- `to_list(Solution().middleNode(build_list([1, 2, 3, 4, 5, 6])))` => `[4, 5, 6]`

## Understanding
The tests print the list from the returned node onwards, so returning the right node matters, not just its value. The loop condition decides which middle you get for even lengths: `fast != null && fast.next != null` gives the **second** middle. (`fast.next != null && fast.next.next != null` would give the first, which *Reorder List* and *Sort List* need.)

## Approach 1: Count, then walk
```csharp
public class Solution {
    public ListNode MiddleNode(ListNode head) {
        int n = 0;
        for (var c = head; c != null; c = c.next) n++;
        var cur = head;
        for (int i = 0; i < n / 2; i++) cur = cur.next;
        return cur;
    }
}
```

```java
class Solution {
    public ListNode middleNode(ListNode head) {
        int n = 0;
        for (ListNode c = head; c != null; c = c.next) n++;
        ListNode cur = head;
        for (int i = 0; i < n / 2; i++) cur = cur.next;
        return cur;
    }
}
```

```python
class Solution:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        n, c = 0, head
        while c:
            n, c = n + 1, c.next
        cur = head
        for _ in range(n // 2):
            cur = cur.next
        return cur
```

```cpp
class Solution {
public:
    ListNode* middleNode(ListNode* head) {
        int n = 0;
        for (ListNode* c = head; c; c = c->next) n++;
        ListNode* cur = head;
        for (int i = 0; i < n / 2; i++) cur = cur->next;
        return cur;
    }
};
```

### Complexity
- **Time:** O(n), in two passes.
- **Space:** O(1)

## Approach 2: Fast and slow pointers
### Algorithm
1. `slow = fast = head`.
2. While `fast` and `fast.next` exist: `slow` takes one step, `fast` takes two.
3. Return `slow`.

```csharp
public class Solution {
    public ListNode MiddleNode(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}
```

```java
class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}
```

```python
class Solution:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
        return slow
```

```cpp
class Solution {
public:
    ListNode* middleNode(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        return slow;
    }
};
```

### Dry run — `7 -> 3 -> 9 -> 1`
| step | slow | fast |
|------|------|------|
| start | 7 | 7 |
| 1 | 3 | 9 |
| 2 | 9 | null (past 1) |

The loop stops and returns **9**.

### Complexity
- **Time:** O(n), in one pass.
- **Space:** O(1)

## Explain
Give Approach 2 and explain how the loop condition picks the first or the second middle. This is the warm-up for every fast/slow problem: cycle detection, cycle entrance, palindrome lists, and splitting a list for merge sort.
