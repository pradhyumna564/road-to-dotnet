# 206. Reverse Linked List
note: Walk with prev and cur: save next, point cur back to prev, advance both; prev ends as the new head.
tags: Linked List, Recursion

## Problem
Given the `head` of a singly linked list, reverse the list and return the new head.

## Examples
**Example 1**
```text
Input:  head = 4 -> 8 -> 15 -> 16
Output: 16 -> 15 -> 8 -> 4
```

**Example 2**
```text
Input:  head = 1 -> 2
Output: 2 -> 1
```

**Example 3**
```text
Input:  head = (empty)
Output: (empty)
```

## Constraints
- 0 ≤ number of nodes ≤ 5000
- −5000 ≤ Node.val ≤ 5000

## Follow-up
Can you do it both iteratively and recursively?

## Hint 1
You don't need new nodes. Only the direction of each `next` pointer has to change.

## Hint 2
When you turn `cur.next` around to point backwards, you lose the way forward unless you saved it first.

## Hint 3
Keep `prev = null` and `cur = head`. Loop: `next = cur.next; cur.next = prev; prev = cur; cur = next`. Return `prev`.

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

```cpp
class Solution {
public:
    ListNode* reverseList(ListNode* head) {

    }
};
```

## Tests
- `to_list(Solution().reverseList(build_list([4, 8, 15, 16])))` => `[16, 15, 8, 4]`
- `to_list(Solution().reverseList(build_list([1, 2])))` => `[2, 1]`
- `to_list(Solution().reverseList(build_list([])))` => `[]`
- `to_list(Solution().reverseList(build_list([7])))` => `[7]`

## Understanding
This is the most important linked-list move; many harder problems (*Reorder List*, *Palindrome Linked List*, *Reverse Nodes in k-Group*) use it as a step. The tests call `build_list` to make the input and `to_list` to read the result. The empty list and the one-node list must work without special code.

## Approach 1: Copy the values, rebuild backwards
### Intuition
Push every value onto a stack (or list), then build a new list by popping. Easy to get right, but uses O(n) extra memory and creates new nodes.

```csharp
public class Solution {
    public ListNode ReverseList(ListNode head) {
        var st = new Stack<int>();
        for (var c = head; c != null; c = c.next) st.Push(c.val);
        var dummy = new ListNode(0); var tail = dummy;
        while (st.Count > 0) { tail.next = new ListNode(st.Pop()); tail = tail.next; }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode reverseList(ListNode head) {
        Deque<Integer> st = new ArrayDeque<>();
        for (ListNode c = head; c != null; c = c.next) st.push(c.val);
        ListNode dummy = new ListNode(0), tail = dummy;
        while (!st.isEmpty()) { tail.next = new ListNode(st.pop()); tail = tail.next; }
        return dummy.next;
    }
}
```

```python
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        vals = []
        while head:
            vals.append(head.val)
            head = head.next
        return build_list(vals[::-1])
```

```cpp
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        stack<int> st;
        for (ListNode* c = head; c; c = c->next) st.push(c->val);
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (!st.empty()) { tail->next = new ListNode(st.top()); st.pop(); tail = tail->next; }
        return dummy.next;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 2: Recursion
### Intuition
Reverse everything after `head` first. Then `head.next` is the **tail** of that reversed part, so hang `head` after it: `head.next.next = head`, and cut `head.next = null`.

```csharp
public class Solution {
    public ListNode ReverseList(ListNode head) {
        if (head == null || head.next == null) return head;
        var newHead = ReverseList(head.next);
        head.next.next = head;
        head.next = null;
        return newHead;
    }
}
```

```java
class Solution {
    public ListNode reverseList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode newHead = reverseList(head.next);
        head.next.next = head;
        head.next = null;
        return newHead;
    }
}
```

```python
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        new_head = self.reverseList(head.next)
        head.next.next = head
        head.next = None
        return new_head
```

```cpp
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        if (!head || !head->next) return head;
        ListNode* newHead = reverseList(head->next);   // reverse the rest first
        head->next->next = head;                       // then hook head on at the end
        head->next = nullptr;
        return newHead;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) for the call stack, which can overflow on very long lists.

## Approach 3: Iterative pointer reversal
### Algorithm
1. `prev = null`, `cur = head`.
2. While `cur`: `next = cur.next`; `cur.next = prev`; `prev = cur`; `cur = next`.
3. Return `prev`.

```csharp
public class Solution {
    public ListNode ReverseList(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            var next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        return prev;
    }
}
```

```java
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        return prev;
    }
}
```

```python
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev, cur = None, head
        while cur:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        return prev
```

```cpp
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* cur = head;
        while (cur) {
            ListNode* next = cur->next;   // 1. save
            cur->next = prev;             // 2. turn the pointer around
            prev = cur;                   // 3. move prev
            cur = next;                   // 4. move cur
        }
        return prev;
    }
};
```

### Dry run — `4 -> 8 -> 15`
| step | prev | cur | list so far (reversed part) |
|------|------|-----|------------------------------|
| start | null | 4 | |
| 1 | 4 | 8 | 4 -> null |
| 2 | 8 | 15 | 8 -> 4 -> null |
| 3 | 15 | null | **15 -> 8 -> 4 -> null** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Give Approach 3 and say the four steps out loud: save, reverse, advance prev, advance cur. Offer the recursive version as the follow-up, and mention its O(n) stack. Watch the animation on the Linked list lesson page to see the pointers turn around.
