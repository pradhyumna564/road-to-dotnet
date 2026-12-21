# 21. Merge Two Sorted Lists
note: Dummy head + tail pointer: repeatedly attach the smaller of the two current nodes, then attach whatever list is left.
tags: Linked List, Recursion

## Problem
You're given the heads of two linked lists, each sorted in ascending order. Merge them into one sorted list by **relinking the existing nodes** (no new value nodes), and return its head.

## Examples
**Example 1**
```text
Input:  list1 = 1 -> 4 -> 6, list2 = 2 -> 4 -> 9
Output: 1 -> 2 -> 4 -> 4 -> 6 -> 9
```

**Example 2**
```text
Input:  list1 = (empty), list2 = (empty)
Output: (empty)
```

**Example 3**
```text
Input:  list1 = (empty), list2 = 0
Output: 0
```

## Constraints
- 0 ≤ nodes in each list ≤ 50
- −100 ≤ Node.val ≤ 100
- Both lists are sorted ascending.

## Hint 1
The smallest value overall is one of the two heads. After you take it, what's the smallest remaining value?

## Hint 2
Again one of the two current heads. Keep a `tail` pointer to the end of the merged list and keep attaching.

## Hint 3
Start from a dummy node so the first attachment isn't special. When one list runs out, attach the rest of the other in one step.

## Starter
```csharp
public class Solution {
    public ListNode MergeTwoLists(ListNode list1, ListNode list2) {
        
    }
}
```

```java
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        
    }
}
```

```python
class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        pass
```

```cpp
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {

    }
};
```

## Tests
- `to_list(Solution().mergeTwoLists(build_list([1, 4, 6]), build_list([2, 4, 9])))` => `[1, 2, 4, 4, 6, 9]`
- `to_list(Solution().mergeTwoLists(build_list([]), build_list([])))` => `[]`
- `to_list(Solution().mergeTwoLists(build_list([]), build_list([0])))` => `[0]`
- `to_list(Solution().mergeTwoLists(build_list([5, 6, 7]), build_list([1, 2])))` => `[1, 2, 5, 6, 7]`

## Understanding
This is the merge step of merge sort, on linked lists. Because you relink nodes instead of copying, there's no extra memory. The dummy head removes the "which node is the head?" decision. Remember to attach the leftover tail. Forgetting it is the classic bug.

## Approach 1: Recursion
### Intuition
The head of the merged list is the smaller head; its `next` is the merge of everything else.

```csharp
public class Solution {
    public ListNode MergeTwoLists(ListNode list1, ListNode list2) {
        if (list1 == null) return list2;
        if (list2 == null) return list1;
        if (list1.val <= list2.val) { list1.next = MergeTwoLists(list1.next, list2); return list1; }
        list2.next = MergeTwoLists(list1, list2.next);
        return list2;
    }
}
```

```java
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        if (list1 == null) return list2;
        if (list2 == null) return list1;
        if (list1.val <= list2.val) { list1.next = mergeTwoLists(list1.next, list2); return list1; }
        list2.next = mergeTwoLists(list1, list2.next);
        return list2;
    }
}
```

```python
class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        if not list1 or not list2:
            return list1 or list2
        if list1.val <= list2.val:
            list1.next = self.mergeTwoLists(list1.next, list2)
            return list1
        list2.next = self.mergeTwoLists(list1, list2.next)
        return list2
```

```cpp
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        if (!list1) return list2;
        if (!list2) return list1;
        if (list1->val <= list2->val) { list1->next = mergeTwoLists(list1->next, list2); return list1; }
        list2->next = mergeTwoLists(list1, list2->next);
        return list2;
    }
};
```

### Complexity
- **Time:** O(m + n)
- **Space:** O(m + n) call stack

## Approach 2: Iterative with a dummy head
### Algorithm
1. `dummy = new node`, `tail = dummy`.
2. While both lists are non-empty: attach the smaller head to `tail`, advance that list, advance `tail`.
3. `tail.next = the non-empty list` (or null). Return `dummy.next`.

```csharp
public class Solution {
    public ListNode MergeTwoLists(ListNode list1, ListNode list2) {
        var dummy = new ListNode(0);
        var tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
            else { tail.next = list2; list2 = list2.next; }
            tail = tail.next;
        }
        tail.next = list1 ?? list2;
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
            else { tail.next = list2; list2 = list2.next; }
            tail = tail.next;
        }
        tail.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}
```

```python
class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = tail = ListNode(0)
        while list1 and list2:
            if list1.val <= list2.val:
                tail.next, list1 = list1, list1.next
            else:
                tail.next, list2 = list2, list2.next
            tail = tail.next
        tail.next = list1 or list2
        return dummy.next
```

```cpp
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (list1 && list2) {
            if (list1->val <= list2->val) { tail->next = list1; list1 = list1->next; }
            else { tail->next = list2; list2 = list2->next; }
            tail = tail->next;
        }
        tail->next = list1 ? list1 : list2;   // attach what's left
        return dummy.next;
    }
};
```

### Dry run — `1 -> 4 -> 6` and `2 -> 4 -> 9`
| compare | attach | merged so far |
|---------|--------|---------------|
| 1 vs 2 | 1 | 1 |
| 4 vs 2 | 2 | 1 2 |
| 4 vs 4 | 4 (list1, `<=`) | 1 2 4 |
| 6 vs 4 | 4 | 1 2 4 4 |
| 6 vs 9 | 6 | 1 2 4 4 6 |
| list1 empty | attach 9 | **1 2 4 4 6 9** |

### Complexity
- **Time:** O(m + n)
- **Space:** O(1)

## Explain
Give Approach 2; it's the template for every "build a list" problem. Using `<=` keeps equal values in their original order (a stable merge), which matters when this becomes part of merge sort. *Merge k Sorted Lists* and *Sort List* both reuse this function.
