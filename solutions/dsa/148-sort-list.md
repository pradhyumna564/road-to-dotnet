# 148. Sort List
note: Merge sort on the list itself — split at the middle with slow/fast pointers, sort both halves recursively, merge them by relinking nodes.
tags: Linked List, Two Pointers, Divide and Conquer, Sorting, Merge Sort

## Problem
Given the `head` of a linked list, sort it in ascending order and return the head of the sorted list.

## Examples
**Example 1**
```text
Input:  4 -> 2 -> 1 -> 3
Output: 1 -> 2 -> 3 -> 4
```

**Example 2**
```text
Input:  -1 -> 5 -> 3 -> 4 -> 0
Output: -1 -> 0 -> 3 -> 4 -> 5
```

**Example 3**
```text
Input:  (empty)
Output: (empty)
```

## Constraints
- 0 ≤ number of nodes ≤ 5 × 10^4
- −10^5 ≤ Node.val ≤ 10^5

## Follow-up
Can you sort it in O(n log n) time with O(1) extra memory?

## Hint 1
Quick sort and heap sort need random access, which a linked list doesn't have. Which O(n log n) sort only ever walks forward?

## Hint 2
Merge sort. Merging two sorted lists is easy (*Merge Two Sorted Lists*). You need a way to cut the list in half.

## Hint 3
Find the **first** middle with slow/fast pointers (`while fast.next && fast.next.next`), cut there (`mid.next = null`), sort both halves recursively, and merge.

## Starter
```csharp
public class Solution {
    public ListNode SortList(ListNode head) {
        
    }
}
```

```java
class Solution {
    public ListNode sortList(ListNode head) {
        
    }
}
```

```python
class Solution:
    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        pass
```

```cpp
class Solution {
public:
    ListNode* sortList(ListNode* head) {

    }
};
```

## Tests
- `to_list(Solution().sortList(build_list([4, 2, 1, 3])))` => `[1, 2, 3, 4]`
- `to_list(Solution().sortList(build_list([-1, 5, 3, 4, 0])))` => `[-1, 0, 3, 4, 5]`
- `to_list(Solution().sortList(build_list([])))` => `[]`
- `to_list(Solution().sortList(build_list([1])))` => `[1]`
- `to_list(Solution().sortList(build_list([3, 3, 1, 1, 2])))` => `[1, 1, 2, 3, 3]`

## Understanding
This combines three linked-list moves you already know: the middle (fast/slow), splitting by cutting a `next`, and merging two sorted lists. Use the **first** middle: with the second middle, a 2-node list would split into 2 + 0 and recurse forever.

## Approach 1: Copy values, sort, write back
```csharp
public class Solution {
    public ListNode SortList(ListNode head) {
        var vals = new List<int>();
        for (var c = head; c != null; c = c.next) vals.Add(c.val);
        vals.Sort();
        int i = 0;
        for (var c = head; c != null; c = c.next) c.val = vals[i++];
        return head;
    }
}
```

```java
class Solution {
    public ListNode sortList(ListNode head) {
        List<Integer> vals = new ArrayList<>();
        for (ListNode c = head; c != null; c = c.next) vals.add(c.val);
        Collections.sort(vals);
        int i = 0;
        for (ListNode c = head; c != null; c = c.next) c.val = vals.get(i++);
        return head;
    }
}
```

```python
class Solution:
    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        vals, c = [], head
        while c:
            vals.append(c.val)
            c = c.next
        vals.sort()
        c = head
        for v in vals:
            c.val = v
            c = c.next
        return head
```

```cpp
class Solution {
public:
    ListNode* sortList(ListNode* head) {
        vector<int> vals;
        for (ListNode* c = head; c; c = c->next) vals.push_back(c->val);
        sort(vals.begin(), vals.end());
        int i = 0;
        for (ListNode* c = head; c; c = c->next) c->val = vals[i++];
        return head;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n), and it changes values rather than nodes, which interviewers usually don't accept.

## Approach 2: Top-down merge sort
### Algorithm
1. If the list has 0 or 1 nodes, return it.
2. Find the first middle `mid`; `right = mid.next`; `mid.next = null`.
3. Return `Merge(SortList(head), SortList(right))`.

```csharp
public class Solution {
    public ListNode SortList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) { slow = slow.next; fast = fast.next.next; }
        var right = slow.next;
        slow.next = null;
        return Merge(SortList(head), SortList(right));
    }
    private static ListNode Merge(ListNode a, ListNode b) {
        var dummy = new ListNode(0); var tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = a ?? b;
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode right = slow.next;
        slow.next = null;
        return merge(sortList(head), sortList(right));
    }
    private static ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;
        return dummy.next;
    }
}
```

```python
class Solution:
    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        slow = fast = head
        while fast.next and fast.next.next:
            slow, fast = slow.next, fast.next.next
        right = slow.next
        slow.next = None
        a, b = self.sortList(head), self.sortList(right)
        dummy = tail = ListNode(0)
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next
```

```cpp
class Solution {
public:
    ListNode* sortList(ListNode* head) {
        if (!head || !head->next) return head;
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast->next && fast->next->next) { slow = slow->next; fast = fast->next->next; }
        ListNode* right = slow->next;
        slow->next = nullptr;                      // split in half
        return merge(sortList(head), sortList(right));
    }
private:
    ListNode* merge(ListNode* a, ListNode* b) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (a && b) {
            if (a->val <= b->val) { tail->next = a; a = a->next; } else { tail->next = b; b = b->next; }
            tail = tail->next;
        }
        tail->next = a ? a : b;
        return dummy.next;
    }
};
```

### Dry run — `4 2 1 3`
| step | lists |
|------|-------|
| split | `4 2` · `1 3` |
| split | `4` `2` · `1` `3` |
| merge | `2 4` · `1 3` |
| merge | **`1 2 3 4`** |

### Complexity
- **Time:** O(n log n)
- **Space:** O(log n) recursion; the merge itself uses O(1).

## Explain
Give Approach 2 and mention why it's the natural sort for lists: no random access is needed and merging only relinks nodes. For the strict O(1)-space follow-up, use **bottom-up** merge sort: merge runs of size 1, 2, 4, … by walking the list, so there's no recursion. It's more code, but the same merge function.
