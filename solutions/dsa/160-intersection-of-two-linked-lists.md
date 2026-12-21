# 160. Intersection of Two Linked Lists
note: Walk a through A then B, and b through B then A; both travel lenA + lenB steps, so they arrive at the shared node together (or both reach null).
tags: Hash Table, Linked List, Two Pointers

## Problem
Two singly linked lists may **merge**: from some node on, they share the same nodes (the same objects, not just equal values). Given both heads, return the first shared node, or `null` if they never meet. The lists have no cycles, and you must not change them.

## Examples
**Example 1**
```text
Input:  A = 4 -> 1 ┐
                    8 -> 4 -> 5
        B = 5 -> 6 -> 1 ┘
Output: the node 8
```
A's first `1` and B's `1` are different nodes; they only share from 8 on.

**Example 2**
```text
Input:  A = 2 -> 6 -> 4, B = 1 -> 5   (separate lists)
Output: null
```

**Example 3**
```text
Input:  A = 3, B = 3   (the same single node)
Output: that node
```

## Constraints
- 1 ≤ nodes in each list ≤ 3 × 10^4
- 1 ≤ Node.val ≤ 10^5

## Follow-up
Can you do it in O(m + n) time and O(1) memory?

## Hint 1
If both lists had the same length before the shared part, you could walk them in step and compare nodes. What stops you?

## Hint 2
The lengths before the merge differ. You can fix that by skipping the difference at the start of the longer list.

## Hint 3
Even simpler: when pointer `a` reaches the end of A, send it to B's head, and vice versa. Both cover `lenA + lenB` nodes, so they line up.

## Starter
```csharp
public class Solution {
    public ListNode GetIntersectionNode(ListNode headA, ListNode headB) {
        
    }
}
```

```java
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        
    }
}
```

```python
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        pass
```

```cpp
class Solution {
public:
    ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {

    }
};
```

## Tests
- `(lambda c: Solution().getIntersectionNode(ListNode(4, ListNode(1, c)), ListNode(5, ListNode(6, ListNode(1, c)))) is c)(build_list([8, 4, 5]))` => `True`
- `Solution().getIntersectionNode(build_list([2, 6, 4]), build_list([1, 5]))` => `None`
- `(lambda c: Solution().getIntersectionNode(c, c) is c)(build_list([3]))` => `True`
- `(lambda c: Solution().getIntersectionNode(ListNode(1, ListNode(2, ListNode(3, c))), c) is c)(build_list([7, 9]))` => `True`

## Understanding
"Intersect" means **the same node object**, so compare references (`==` on nodes in C#/Java, `is` in Python), never values. After the meeting node, the lists are identical to the end; only the parts before it differ in length.

## Approach 1: Hash set of A's nodes
```csharp
public class Solution {
    public ListNode GetIntersectionNode(ListNode headA, ListNode headB) {
        var seen = new HashSet<ListNode>();
        for (var a = headA; a != null; a = a.next) seen.Add(a);
        for (var b = headB; b != null; b = b.next) if (seen.Contains(b)) return b;
        return null;
    }
}
```

```java
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        Set<ListNode> seen = new HashSet<>();
        for (ListNode a = headA; a != null; a = a.next) seen.add(a);
        for (ListNode b = headB; b != null; b = b.next) if (seen.contains(b)) return b;
        return null;
    }
}
```

```python
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        seen = set()
        while headA:
            seen.add(headA)
            headA = headA.next
        while headB:
            if headB in seen:
                return headB
            headB = headB.next
        return None
```

```cpp
class Solution {
public:
    ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
        unordered_set<ListNode*> seen;
        for (ListNode* a = headA; a; a = a->next) seen.insert(a);
        for (ListNode* b = headB; b; b = b->next) if (seen.count(b)) return b;
        return nullptr;
    }
};
```

### Complexity
- **Time:** O(m + n)
- **Space:** O(m)

## Approach 2: Align by length difference
### Intuition
Count both lengths, advance the longer list's pointer by the difference, then walk both together until they're the same node.

```csharp
public class Solution {
    public ListNode GetIntersectionNode(ListNode headA, ListNode headB) {
        int la = 0, lb = 0;
        for (var a = headA; a != null; a = a.next) la++;
        for (var b = headB; b != null; b = b.next) lb++;
        while (la > lb) { headA = headA.next; la--; }
        while (lb > la) { headB = headB.next; lb--; }
        while (headA != headB) { headA = headA.next; headB = headB.next; }
        return headA;
    }
}
```

```java
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        int la = 0, lb = 0;
        for (ListNode a = headA; a != null; a = a.next) la++;
        for (ListNode b = headB; b != null; b = b.next) lb++;
        while (la > lb) { headA = headA.next; la--; }
        while (lb > la) { headB = headB.next; lb--; }
        while (headA != headB) { headA = headA.next; headB = headB.next; }
        return headA;
    }
}
```

```python
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        def length(h):
            n = 0
            while h:
                n, h = n + 1, h.next
            return n

        la, lb = length(headA), length(headB)
        for _ in range(la - lb):
            headA = headA.next
        for _ in range(lb - la):
            headB = headB.next
        while headA is not headB:
            headA, headB = headA.next, headB.next
        return headA
```

```cpp
class Solution {
public:
    ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
        int la = 0, lb = 0;
        for (ListNode* a = headA; a; a = a->next) la++;
        for (ListNode* b = headB; b; b = b->next) lb++;
        while (la > lb) { headA = headA->next; la--; }   // line the two starts up
        while (lb > la) { headB = headB->next; lb--; }
        while (headA != headB) { headA = headA->next; headB = headB->next; }
        return headA;
    }
};
```

### Complexity
- **Time:** O(m + n)
- **Space:** O(1)

## Approach 3: Switch heads
### Algorithm
1. `a = headA`, `b = headB`.
2. While `a != b`: `a = a == null ? headB : a.next`; `b = b == null ? headA : b.next`.
3. Return `a` (the shared node, or `null` if both finish together).

```csharp
public class Solution {
    public ListNode GetIntersectionNode(ListNode headA, ListNode headB) {
        ListNode a = headA, b = headB;
        while (a != b) {
            a = a == null ? headB : a.next;
            b = b == null ? headA : b.next;
        }
        return a;
    }
}
```

```java
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode a = headA, b = headB;
        while (a != b) {
            a = a == null ? headB : a.next;
            b = b == null ? headA : b.next;
        }
        return a;
    }
}
```

```python
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        a, b = headA, headB
        while a is not b:
            a = a.next if a else headB
            b = b.next if b else headA
        return a
```

```cpp
class Solution {
public:
    ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
        ListNode* a = headA;
        ListNode* b = headB;
        while (a != b) {                           // both walk A + B, so they meet
            a = a ? a->next : headB;
            b = b ? b->next : headA;
        }
        return a;
    }
};
```

### Dry run — A = 4 → 1 → [8 → 4 → 5], B = 5 → 6 → 1 → [8 → 4 → 5]
| step | a | b |
|------|---|---|
| 0 | 4 | 5 |
| 1 | 1 | 6 |
| 2 | 8 | 1 |
| 3 | 4 | 8 |
| 4 | 5 | 4 |
| 5 | null → | 5 |
| 6 | 5 (B) | null → |
| 7 | 6 | 4 (A) |
| 8 | 1 | 1 (A's own 1) — different nodes |
| 9 | **8** | **8** → same node |

### Complexity
- **Time:** O(m + n)
- **Space:** O(1)

## Explain
Give Approach 3 and explain why it ends: each pointer walks `lenA + lenB` nodes in total. If the lists share a tail, they reach its first node on the same step. If not, they both hit `null` at the same time, and `null == null` ends the loop. Approach 2 is the same idea, written out explicitly.
