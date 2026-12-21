## What is a linked list?
A **linked list** is a chain of nodes. Each node holds a value and a pointer (`next`) to the following node; the last node points to `null`. You only keep a reference to the first node, the **head**.

Unlike an array, the nodes aren't next to each other in memory, so there's no `list[i]`: reaching the i-th node means walking i steps. In exchange, inserting or removing a node you already hold is O(1), because you only change a couple of pointers and nothing has to shift.

```text
head
 │
 ▼
[3|•]──►[7|•]──►[1|•]──►[9|•]──► null
```

> Remember: linked-list problems are **pointer surgery**. Before changing a `next`, make sure you've saved whatever you'd otherwise lose.

> **In real projects:** .NET's `LinkedList<T>` (doubly linked), the LRU eviction list inside caches, the free-lists in memory allocators, undo histories, and hash-table buckets that chain colliding keys are all linked lists.

## The node in C#, Java, Python and C++
LeetCode-style problems give you this class; you work with references to nodes.

```csharp
public class ListNode {
    public int val;
    public ListNode next;
    public ListNode(int val = 0, ListNode next = null) { this.val = val; this.next = next; }
}

// walk the list
for (var cur = head; cur != null; cur = cur.next)
    Console.Write(cur.val + " ");
```

```java
class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

// walk the list
for (ListNode cur = head; cur != null; cur = cur.next)
    System.out.print(cur.val + " ");
```

```python
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

# walk the list
cur = head
while cur:
    print(cur.val, end=" ")
    cur = cur.next
```

```cpp
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* n = nullptr) : val(x), next(n) {}
};

// walk the list
for (ListNode* cur = head; cur != nullptr; cur = cur->next)
    cout << cur->val << " ";
```

| Operation | Array | Linked list |
|---|---|---|
| Read the i-th element | O(1) | O(i) |
| Insert/delete at the front | O(n) | O(1) |
| Insert/delete after a node you hold | O(n) | O(1) |
| Search for a value | O(n) | O(n) |
| Memory | compact, cache-friendly | extra pointer per node, scattered |

> Remember: always handle the empty list (`head == null`) and the one-node list. Most bugs live there.

> **In real projects:** In practice `List<T>` (an array) beats `LinkedList<T>` for almost everything because of CPU caches. Linked lists win when you hold node references and splice them often, as in an LRU cache.

## When should you reach for each technique?
| Signal in the problem | Technique |
|---|---|
| Build a new list, or the head itself might be deleted | Dummy head |
| "Reverse", "reverse in groups", "palindrome list" | In-place reversal |
| "Middle", "cycle", "where the cycle starts" | Fast and slow pointers |
| "n-th from the end", "where two lists meet" | Two pointers with a gap |
| "Reorder", "rotate", "split in half" | Combine middle + reverse + merge |
| Copy a list with extra pointers | Hash map old→new (or interleaving) |
| O(1) "recently used" ordering | Doubly linked list + hash map |
| Merge many sorted lists | Min-heap or divide and conquer |

## Pattern 1 — The dummy head
When the head might change (you insert before it, delete it, or build a new list), start with a fake node `dummy` whose `next` is the real list. Work with `tail`/`prev` pointers, and at the end return `dummy.next`. There are no special cases for "the first node".

```csharp
var dummy = new ListNode(0);
var tail = dummy;
while (a != null && b != null)
{
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
}
tail.next = a ?? b;            // attach what's left
return dummy.next;
```

```java
ListNode dummy = new ListNode(0);
ListNode tail = dummy;
while (a != null && b != null) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
}
tail.next = (a != null) ? a : b;   // attach what's left
return dummy.next;
```

```python
dummy = tail = ListNode(0)
while a and b:
    if a.val <= b.val:
        tail.next, a = a, a.next
    else:
        tail.next, b = b, b.next
    tail = tail.next
tail.next = a or b                 # attach what's left
return dummy.next
```

```cpp
ListNode dummy(0);                 // lives on the stack: nothing to delete
ListNode* tail = &dummy;
while (a && b) {
    if (a->val <= b->val) { tail->next = a; a = a->next; }
    else { tail->next = b; b = b->next; }
    tail = tail->next;
}
tail->next = a ? a : b;            // attach what's left
return dummy.next;
```

> Remember: "return `dummy.next`" also works when the result is empty, because `dummy.next` is simply `null`.

> **In real projects:** Sentinel nodes are standard in library linked lists (the .NET and Java implementations use similar tricks) precisely because they remove the head/tail special cases.

Practise with: *Merge Two Sorted Lists*, *Add Two Numbers*, *Remove Nth Node From End*.

## Pattern 2 — Reversing in place
Walk the list keeping `prev` (the already-reversed part) and `cur`. For each node: save `next`, point `cur.next` back to `prev`, then move both forward. When `cur` is `null`, `prev` is the new head.

```csharp
ListNode prev = null, cur = head;
while (cur != null)
{
    var next = cur.next;      // 1. save
    cur.next = prev;          // 2. turn the pointer around
    prev = cur;               // 3. move prev
    cur = next;               // 4. move cur
}
return prev;
```

```java
ListNode prev = null, cur = head;
while (cur != null) {
    ListNode next = cur.next; // 1. save
    cur.next = prev;          // 2. turn the pointer around
    prev = cur;               // 3. move prev
    cur = next;               // 4. move cur
}
return prev;
```

```python
prev, cur = None, head
while cur:
    nxt = cur.next            # 1. save
    cur.next = prev           # 2. turn the pointer around
    prev = cur                # 3. move prev
    cur = nxt                 # 4. move cur
return prev
```

```cpp
ListNode* prev = nullptr;
ListNode* cur = head;
while (cur) {
    ListNode* next = cur->next;    // 1. save
    cur->next = prev;              // 2. turn the pointer around
    prev = cur;                    // 3. move prev
    cur = next;                    // 4. move cur
}
return prev;
```

> Remember: save, reverse, advance, advance. Four lines, always in that order.

> **In real projects:** Reversal shows up as a building block: reordering, checking palindromes, and processing groups of k items (batching), as in *Reverse Nodes in k-Group*.

Practise with: *Reverse Linked List*, *Reorder List*, *Reverse Nodes in k-Group*.

## Pattern 3 — Fast and slow pointers
Move `slow` one step and `fast` two steps at a time.
- When `fast` reaches the end, `slow` is at the **middle**.
- If there's a **cycle**, `fast` laps `slow` and they meet. If `fast` hits `null`, there's no cycle.
- **Where does the cycle start?** After they meet, move one pointer back to `head` and step both by one; they meet again exactly at the cycle's entrance.

```csharp
ListNode slow = head, fast = head;
while (fast != null && fast.next != null)
{
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;        // they met inside a cycle
}
return false;                             // fast fell off the end
```

```java
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;        // they met inside a cycle
}
return false;                             // fast fell off the end
```

```python
slow = fast = head
while fast and fast.next:
    slow = slow.next
    fast = fast.next.next
    if slow is fast:                      # they met inside a cycle
        return True
return False                              # fast fell off the end
```

```cpp
ListNode* slow = head;
ListNode* fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) return true;        // they met inside a cycle
}
return false;                             // fast fell off the end
```

Why the entrance trick works: if the distance from `head` to the entrance is `a`, and they meet `b` steps into the cycle of length `c`, then `fast` travelled twice as far as `slow`, which gives `a = k·c − b`. Walking `a` steps from the head and `a` steps from the meeting point therefore lands both on the entrance.

> Remember: `while (fast != null && fast.next != null)`, and compare **nodes** (`==` / `is`), not values.

> **In real projects:** Floyd's algorithm detects loops in any "next state" function, such as pseudo-random generators, linked structures in memory dumps, and redirect chains, using O(1) memory. *Find the Duplicate Number* applies it to an array treated as `i → nums[i]`.

Practise with: *Middle of the Linked List*, *Linked List Cycle*, *Linked List Cycle II*, *Find the Duplicate Number*.

## Pattern 4 — Two pointers with a gap
To find the n-th node from the end in one pass, move `fast` n steps ahead, then move both until `fast` reaches the end. `slow` is then n nodes behind. For two lists that merge, let each pointer switch to the other list's head when it finishes. Both then walk `lenA + lenB` steps and arrive at the meeting node together.

```csharp
var dummy = new ListNode(0, head);
ListNode fast = dummy, slow = dummy;
for (int i = 0; i <= n; i++) fast = fast.next;   // gap of n + 1
while (fast != null) { fast = fast.next; slow = slow.next; }
slow.next = slow.next.next;                      // slow is just before the target
return dummy.next;
```

```java
ListNode dummy = new ListNode(0, head);
ListNode fast = dummy, slow = dummy;
for (int i = 0; i <= n; i++) fast = fast.next;   // gap of n + 1
while (fast != null) { fast = fast.next; slow = slow.next; }
slow.next = slow.next.next;                      // slow is just before the target
return dummy.next;
```

```python
dummy = ListNode(0, head)
fast = slow = dummy
for _ in range(n + 1):                           # gap of n + 1
    fast = fast.next
while fast:
    fast, slow = fast.next, slow.next
slow.next = slow.next.next                       # slow is just before the target
return dummy.next
```

```cpp
ListNode dummy(0, head);
ListNode* fast = &dummy;
ListNode* slow = &dummy;
for (int i = 0; i <= n; i++) fast = fast->next;   // gap of n + 1
while (fast) { fast = fast->next; slow = slow->next; }
ListNode* target = slow->next;
slow->next = target->next;                        // slow is just before the target
delete target;                                    // C++: free the removed node
return dummy.next;
```

> Remember: to **delete** a node you need the node **before** it. Starting from the dummy with a gap of n + 1 puts `slow` exactly there.

> **In real projects:** "Keep the last N items" buffers and log tailing (`tail -n`) use the same gap idea over streams of unknown length.

Practise with: *Remove Nth Node From End of List*, *Intersection of Two Linked Lists*.

## Pattern 5 — Extra structure: hash maps and doubly linked lists
Some problems need more than `next`:
- **Copy List with Random Pointer:** a map from each old node to its copy lets you wire up `random` pointers in a second pass.
- **LRU Cache:** a hash map gives O(1) lookup of a key's node, and a **doubly linked list** keeps the usage order, with the most recent at the front and the least recent at the back. With `prev` and `next` you can unlink any node in O(1) and move it to the front.

```csharp
// LRU core: a doubly linked list with two sentinels
class DNode { public int Key, Val; public DNode Prev, Next; }
DNode head = new(), tail = new();          // head.Next = most recent, tail.Prev = least recent
void Unlink(DNode n) { n.Prev.Next = n.Next; n.Next.Prev = n.Prev; }
void AddFront(DNode n) { n.Next = head.Next; n.Prev = head; head.Next.Prev = n; head.Next = n; }
```

```java
// LRU core: a doubly linked list with two sentinels
class DNode { int key, val; DNode prev, next; }
DNode head = new DNode(), tail = new DNode();   // head.next = most recent, tail.prev = least recent
void unlink(DNode n) { n.prev.next = n.next; n.next.prev = n.prev; }
void addFront(DNode n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
```

```python
# LRU core: a doubly linked list with two sentinels
class DNode:
    def __init__(self, key=0, val=0):
        self.key, self.val, self.prev, self.next = key, val, None, None

def unlink(n):
    n.prev.next, n.next.prev = n.next, n.prev

def add_front(head, n):                    # head.next = most recent
    n.next, n.prev = head.next, head
    head.next.prev = n
    head.next = n
```

```cpp
// LRU core: a doubly linked list with two sentinels
struct DNode { int key = 0, val = 0; DNode* prev = nullptr; DNode* next = nullptr; };
DNode* head = new DNode();                        // head->next = most recent
DNode* tail = new DNode();                        // tail->prev = least recent
void unlink(DNode* n) { n->prev->next = n->next; n->next->prev = n->prev; }
void addFront(DNode* n) { n->next = head->next; n->prev = head; head->next->prev = n; head->next = n; }
```

> Remember: O(1) "move to front" or "remove from the middle" needs a **doubly** linked list **and** a map to find the node.

> **In real projects:** `MemoryCache` eviction, Redis's approximate LRU, database buffer pools and CDN caches all use this hash-map-plus-ordering idea.

Practise with: *Copy List with Random Pointer*, *LRU Cache*.

## Pattern 6 — Merging many sorted lists
To merge k sorted lists, keep the current head of every list in a **min-heap**. Pop the smallest, append it to the result, and push its `next`. Alternatively, merge the lists in pairs, halving their number each round, which is divide and conquer. Both are O(N log k) for N total nodes.

> Remember: merging k lists one after another into a growing result is O(N·k). The heap or pairwise merging brings it down to O(N log k).

> **In real projects:** External sorting (sorting files bigger than memory), merging sorted log files from many servers, and LSM-tree databases compacting sorted runs all do a k-way merge.

Practise with: *Merge k Sorted Lists*.

## Complexity at a glance
| Technique | Time | Space |
|---|---|---|
| Traverse / merge two / remove n-th | O(n) | O(1) |
| Reverse (iterative) | O(n) | O(1) |
| Reverse (recursive) | O(n) | O(n) call stack |
| Fast/slow: middle, cycle, entrance | O(n) | O(1) |
| Copy with random (hash map) | O(n) | O(n) |
| LRU get/put | O(1) | O(capacity) |
| Merge k lists (heap) | O(N log k) | O(k) |

## Common mistakes
- **Losing the rest of the list:** overwriting `cur.next` before saving it.
- **Null dereference:** `fast.next.next` without checking `fast.next`; forgetting the empty list.
- **Comparing values instead of nodes** when checking for a cycle or an intersection; two different nodes can hold the same value.
- **Forgetting to cut a link,** which leaves an accidental cycle (for example, not setting the middle's `next` to `null` in *Reorder List*).
- **Special-casing the head** instead of using a dummy node.
- **Off-by-one gaps:** to delete the n-th from the end, `slow` must stop one node **before** it.

## Linked list vs array vs two-pointer arrays
| | Array two pointers | Linked-list pointers |
|---|---|---|
| Move backwards | Yes (`r--`) | No (only with a doubly linked list) |
| Random access | Yes | No; walk from the head |
| Typical trick | Sorted + converge | Dummy head, reversal, fast/slow |
| Insert in the middle | O(n) shift | O(1) once you have the node |

The fast/slow idea works on both: *Find the Duplicate Number* treats an array as a linked list.

## How to practise this lesson
Draw boxes and arrows on paper for every problem; it's the fastest way to see which pointer to save first. Do the easy problems until the dummy head and the four-line reversal are automatic. Then the medium ones combine two or three moves (for example, *Reorder List* = middle + reverse + merge). Test each solution mentally on an empty list, one node and two nodes.

## Interview answers
**Array vs linked list — when would you choose each?**
Use an array (`List<T>`) by default: O(1) indexing, compact memory and CPU-cache friendliness. Choose a linked list when you frequently insert or remove in the middle **and already hold a reference to the node**. That makes those operations O(1), as in an LRU cache or a scheduler's ready queue. Searching is O(n) in both.

**Why use a dummy head node?**
It gives every real node a predecessor, so inserting before the first node, deleting the first node, and building a list from scratch all use the same code as everywhere else. You return `dummy.next` at the end. It removes the special cases where most linked-list bugs hide.

**How does Floyd's cycle detection work, and how do you find where the cycle starts?**
Move a slow pointer by one and a fast pointer by two. Without a cycle, the fast one reaches `null`. With a cycle, the fast one gains one step per move and must eventually land on the slow one. To find the entrance, reset one pointer to the head and move both one step at a time; the distance from the head to the entrance equals the distance from the meeting point to the entrance (modulo the cycle length), so they meet at the entrance. It's O(n) time and O(1) space.

**How would you design an LRU cache with O(1) get and put?**
Combine a hash map from key to node with a doubly linked list ordered by recent use, with sentinel head and tail nodes. `get`: look up the node, move it to the front, return its value. `put`: update and move to the front if the key exists; otherwise insert a new node at the front, and if the capacity is exceeded, remove the node before the tail and delete its key from the map. Every step is O(1).
