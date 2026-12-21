# 143. Reorder List
note: Three moves — find the middle, reverse the second half, then weave the two halves together.
tags: Linked List, Two Pointers, Stack, Recursion

## Problem
Given a list `L0 → L1 → … → Ln−1 → Ln`, rearrange its **nodes** (not just values) in place into `L0 → Ln → L1 → Ln−1 → L2 → Ln−2 → …`. Return nothing; modify the list.

## Examples
**Example 1**
```text
Input:  1 -> 2 -> 3 -> 4
Output: 1 -> 4 -> 2 -> 3
```

**Example 2**
```text
Input:  1 -> 2 -> 3 -> 4 -> 5
Output: 1 -> 5 -> 2 -> 4 -> 3
```

**Example 3**
```text
Input:  7
Output: 7
```

## Constraints
- 1 ≤ number of nodes ≤ 5 × 10^4
- 1 ≤ Node.val ≤ 1000

## Hint 1
The new order alternates between the front and the back. You can't walk backwards in a singly linked list, but you could if the back half were reversed.

## Hint 2
Split the list at its middle, and reverse the second half. Now both halves start where you need them.

## Hint 3
Weave: take one from the first half, one from the reversed second half, and repeat. Remember to cut the first half's end (`middle.next = null`) so you don't create a cycle.

## Starter
```csharp
public class Solution {
    public void ReorderList(ListNode head) {
        
    }
}
```

```java
class Solution {
    public void reorderList(ListNode head) {
        
    }
}
```

```python
class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        pass
```

```cpp
class Solution {
public:
    void reorderList(ListNode* head) {

    }
};
```

## Tests
- `(lambda h: (Solution().reorderList(h), to_list(h))[1])(build_list([1, 2, 3, 4]))` => `[1, 4, 2, 3]`
- `(lambda h: (Solution().reorderList(h), to_list(h))[1])(build_list([1, 2, 3, 4, 5]))` => `[1, 5, 2, 4, 3]`
- `(lambda h: (Solution().reorderList(h), to_list(h))[1])(build_list([7]))` => `[7]`
- `(lambda h: (Solution().reorderList(h), to_list(h))[1])(build_list([1, 2]))` => `[1, 2]`
- `(lambda h: (Solution().reorderList(h), to_list(h))[1])(build_list([10, 20, 30, 40, 50, 60]))` => `[10, 60, 20, 50, 30, 40]`

## Understanding
This combines three basic moves from the lesson, middle (fast/slow), reverse, and merge, which is why it's a favourite interview problem. The tests run your function and then read the list from the original head. If you accidentally leave a cycle, `to_list` stops after 10,000 nodes and the test fails instead of hanging.

## Approach 1: Array of nodes + two pointers
### Intuition
Copy the node references into an array, which gives random access. Then link `a[i] → a[j] → a[i+1] → …` moving `i` up and `j` down, and terminate the last node.

```csharp
public class Solution {
    public void ReorderList(ListNode head) {
        var a = new List<ListNode>();
        for (var c = head; c != null; c = c.next) a.Add(c);
        int i = 0, j = a.Count - 1;
        while (i < j) {
            a[i].next = a[j];
            i++;
            if (i == j) break;
            a[j].next = a[i];
            j--;
        }
        a[i].next = null;
    }
}
```

```java
class Solution {
    public void reorderList(ListNode head) {
        List<ListNode> a = new ArrayList<>();
        for (ListNode c = head; c != null; c = c.next) a.add(c);
        int i = 0, j = a.size() - 1;
        while (i < j) {
            a.get(i).next = a.get(j);
            i++;
            if (i == j) break;
            a.get(j).next = a.get(i);
            j--;
        }
        a.get(i).next = null;
    }
}
```

```python
class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        a = []
        while head:
            a.append(head)
            head = head.next
        i, j = 0, len(a) - 1
        while i < j:
            a[i].next = a[j]
            i += 1
            if i == j:
                break
            a[j].next = a[i]
            j -= 1
        a[i].next = None
```

```cpp
class Solution {
public:
    void reorderList(ListNode* head) {
        vector<ListNode*> a;
        for (ListNode* c = head; c; c = c->next) a.push_back(c);
        int i = 0, j = (int)a.size() - 1;
        while (i < j) {                            // link front, back, front, back...
            a[i]->next = a[j];
            i++;
            if (i == j) break;
            a[j]->next = a[i];
            j--;
        }
        a[i]->next = nullptr;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 2: Middle + reverse + merge
### Algorithm
1. Find the end of the first half: `slow = fast = head`; while `fast.next` and `fast.next.next`: advance (this stops `slow` at the first middle).
2. `second = reverse(slow.next)`; `slow.next = null` (cut).
3. Weave: `first = head`; while `second`: save both `next`s, link `first → second → first.next`, advance.

```csharp
public class Solution {
    public void ReorderList(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode prev = null, cur = slow.next;
        slow.next = null;                                   // cut the first half
        while (cur != null) { var nx = cur.next; cur.next = prev; prev = cur; cur = nx; }
        ListNode first = head, second = prev;
        while (second != null) {
            ListNode n1 = first.next, n2 = second.next;
            first.next = second;
            second.next = n1;
            first = n1;
            second = n2;
        }
    }
}
```

```java
class Solution {
    public void reorderList(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode prev = null, cur = slow.next;
        slow.next = null;                                   // cut the first half
        while (cur != null) { ListNode nx = cur.next; cur.next = prev; prev = cur; cur = nx; }
        ListNode first = head, second = prev;
        while (second != null) {
            ListNode n1 = first.next, n2 = second.next;
            first.next = second;
            second.next = n1;
            first = n1;
            second = n2;
        }
    }
}
```

```python
class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        slow = fast = head
        while fast.next and fast.next.next:
            slow, fast = slow.next, fast.next.next
        prev, cur = None, slow.next
        slow.next = None                                    # cut the first half
        while cur:
            nxt = cur.next
            cur.next = prev
            prev, cur = cur, nxt
        first, second = head, prev
        while second:
            n1, n2 = first.next, second.next
            first.next = second
            second.next = n1
            first, second = n1, n2
```

```cpp
class Solution {
public:
    void reorderList(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast->next && fast->next->next) { slow = slow->next; fast = fast->next->next; }
        ListNode* prev = nullptr;
        ListNode* cur = slow->next;
        slow->next = nullptr;                      // cut the first half
        while (cur) { ListNode* nx = cur->next; cur->next = prev; prev = cur; cur = nx; }
        ListNode* first = head;
        ListNode* second = prev;                   // reversed second half
        while (second) {
            ListNode* n1 = first->next;
            ListNode* n2 = second->next;
            first->next = second;
            second->next = n1;
            first = n1;
            second = n2;
        }
    }
};
```

### Dry run — `1 2 3 4 5`
| step | result |
|------|--------|
| middle | slow stops at 3 → first half `1 2 3`, rest `4 5` |
| reverse rest | second half `5 4` |
| weave 1 / 5 | 1 → 5 → 2 … |
| weave 2 / 4 | 1 → 5 → 2 → 4 → 3 |
| second is empty | **1 5 2 4 3** |

### Complexity
- **Time:** O(n)
- **Space:** O(1)

## Explain
Give Approach 2 and narrate the three phases. The first half is the same length as the second half or one node longer, so the weave loop only needs to check `second`. Mention the cut (`slow.next = null`); forgetting it creates a cycle.
