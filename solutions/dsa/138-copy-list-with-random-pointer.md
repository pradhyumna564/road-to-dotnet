# 138. Copy List with Random Pointer
note: Map every original node to its copy in one pass, then set each copy's next and random through the map in a second pass.
tags: Hash Table, Linked List

## Problem
Each node of a linked list has a `next` pointer and an extra `random` pointer, which points to any node in the list or to `null`. Return a **deep copy**: a brand-new list of new nodes with the same values, whose `next` and `random` pointers point to the corresponding **new** nodes. No pointer in the copy may point into the original list.

## Examples
**Example 1**
```text
Input:  [[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]
Output: a new list with exactly the same shape
```
Each pair is `[value, index of the node random points to]`.

**Example 2**
```text
Input:  [[1, 1], [2, 1]]
Output: [[1, 1], [2, 1]]
```
Both randoms point to the second node; one node points to itself.

**Example 3**
```text
Input:  (empty)
Output: (empty)
```

## Constraints
- 0 ≤ n ≤ 1000
- −10^4 ≤ Node.val ≤ 10^4
- `random` is `null` or points to a node in the list.

## Hint 1
Copying `next` alone is easy. The problem is `random`: when you copy a node, its random target may not have been copied yet.

## Hint 2
Do it in two passes. First create all the copies, and remember which copy belongs to which original.

## Hint 3
A map `original → copy`. In the second pass: `copy.next = map[orig.next]`, `copy.random = map[orig.random]` (and `null` stays `null`).

## Starter
```csharp
public class Solution {
    public Node CopyRandomList(Node head) {
        
    }
}
```

```java
class Solution {
    public Node copyRandomList(Node head) {
        
    }
}
```

```python
class Solution:
    def copyRandomList(self, head: 'Optional[Node]') -> 'Optional[Node]':
        pass
```

```cpp
class Solution {
public:
    Node* copyRandomList(Node* head) {

    }
};
```

## Tests
- `(lambda h: (lambda c: (dump_random(c), dump_random(h), c is not h))(Solution().copyRandomList(h)))(build_random([[7, None], [13, 0], [11, 4], [10, 2], [1, 0]]))` => `([[7, None], [13, 0], [11, 4], [10, 2], [1, 0]], [[7, None], [13, 0], [11, 4], [10, 2], [1, 0]], True)`
- `(lambda h: (lambda c: (dump_random(c), c is not h, c.random is not h.random))(Solution().copyRandomList(h)))(build_random([[1, 1], [2, 1]]))` => `([[1, 1], [2, 1]], True, True)`
- `Solution().copyRandomList(None)` => `None`
- `(lambda h: dump_random(Solution().copyRandomList(h)))(build_random([[5, 0]]))` => `[[5, 0]]`

## Understanding
The node class is `Node(val, next, random)`; the tests build lists with `build_random([[val, randomIndex], …])` and read them back with `dump_random`. The tests check three things: the copy has the same shape, it uses **new** nodes (`c is not h`), and the original is left unchanged. That last check matters for Approach 2, which temporarily modifies the original.

## Approach 1: Hash map original → copy
### Algorithm
1. Pass 1: for every node, `map[node] = new Node(node.val)`.
2. Pass 2: for every node, `map[node].next = map[node.next]`, `map[node].random = map[node.random]`.
3. Return `map[head]`.

```csharp
public class Solution {
    public Node CopyRandomList(Node head) {
        if (head == null) return null;
        var map = new Dictionary<Node, Node>();
        for (var c = head; c != null; c = c.next) map[c] = new Node(c.val);
        for (var c = head; c != null; c = c.next) {
            map[c].next = c.next == null ? null : map[c.next];
            map[c].random = c.random == null ? null : map[c.random];
        }
        return map[head];
    }
}
```

```java
class Solution {
    public Node copyRandomList(Node head) {
        Map<Node, Node> map = new HashMap<>();
        for (Node c = head; c != null; c = c.next) map.put(c, new Node(c.val));
        for (Node c = head; c != null; c = c.next) {
            map.get(c).next = map.get(c.next);       // get(null) returns null
            map.get(c).random = map.get(c.random);
        }
        return map.get(head);
    }
}
```

```python
class Solution:
    def copyRandomList(self, head: 'Optional[Node]') -> 'Optional[Node]':
        copy = {None: None}
        c = head
        while c:
            copy[c] = Node(c.val)
            c = c.next
        c = head
        while c:
            copy[c].next = copy[c.next]
            copy[c].random = copy[c.random]
            c = c.next
        return copy[head]
```

```cpp
class Solution {
public:
    Node* copyRandomList(Node* head) {
        unordered_map<Node*, Node*> copyOf{{nullptr, nullptr}};
        for (Node* c = head; c; c = c->next) copyOf[c] = new Node(c->val);
        for (Node* c = head; c; c = c->next) {
            copyOf[c]->next = copyOf[c->next];
            copyOf[c]->random = copyOf[c->random];
        }
        return copyOf[head];
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) for the map

## Approach 2: Interleave copies, then split (O(1) extra)
### Intuition
Put each copy **right after** its original: `A → A' → B → B' → …`. Then the copy of any node `x` is `x.next`, so `A'.random = A.random.next`. Finally unzip the two lists and restore the original.

### Algorithm
1. For each original `c`: insert `new Node(c.val)` between `c` and `c.next`.
2. For each original `c`: `c.next.random = c.random?.next`.
3. Split: restore `c.next = c.next.next` and link the copies together.

```csharp
public class Solution {
    public Node CopyRandomList(Node head) {
        if (head == null) return null;
        for (var c = head; c != null; c = c.next.next) {
            var copy = new Node(c.val) { next = c.next };
            c.next = copy;
        }
        for (var c = head; c != null; c = c.next.next)
            c.next.random = c.random?.next;
        var newHead = head.next;
        for (var c = head; c != null; c = c.next) {
            var copy = c.next;
            c.next = copy.next;
            copy.next = copy.next?.next;
        }
        return newHead;
    }
}
```

```java
class Solution {
    public Node copyRandomList(Node head) {
        if (head == null) return null;
        for (Node c = head; c != null; c = c.next.next) {
            Node copy = new Node(c.val);
            copy.next = c.next;
            c.next = copy;
        }
        for (Node c = head; c != null; c = c.next.next)
            c.next.random = (c.random == null) ? null : c.random.next;
        Node newHead = head.next;
        for (Node c = head; c != null; c = c.next) {
            Node copy = c.next;
            c.next = copy.next;
            copy.next = (copy.next == null) ? null : copy.next.next;
        }
        return newHead;
    }
}
```

```python
class Solution:
    def copyRandomList(self, head: 'Optional[Node]') -> 'Optional[Node]':
        if not head:
            return None
        c = head
        while c:                                    # 1. A -> A' -> B -> B' ...
            c.next = Node(c.val, c.next)
            c = c.next.next
        c = head
        while c:                                    # 2. copy.random = original.random's copy
            c.next.random = c.random.next if c.random else None
            c = c.next.next
        new_head, c = head.next, head
        while c:                                    # 3. unzip and restore
            copy = c.next
            c.next = copy.next
            copy.next = copy.next.next if copy.next else None
            c = c.next
        return new_head
```

```cpp
class Solution {
public:
    Node* copyRandomList(Node* head) {
        if (!head) return nullptr;
        for (Node* c = head; c; c = c->next->next) {   // 1. weave: A A' B B' ...
            Node* copy = new Node(c->val);
            copy->next = c->next;
            c->next = copy;
        }
        for (Node* c = head; c; c = c->next->next)     // 2. copy's random = original random's copy
            c->next->random = c->random ? c->random->next : nullptr;
        Node* newHead = head->next;
        for (Node* c = head; c; c = c->next) {         // 3. unweave
            Node* copy = c->next;
            c->next = copy->next;
            copy->next = copy->next ? copy->next->next : nullptr;
        }
        return newHead;
    }
};
```

### Dry run — `[[1, 1], [2, 1]]` (A = 1, B = 2, both randoms → B)
| phase | list |
|-------|------|
| interleave | A → A' → B → B' |
| randoms | A'.random = A.random.next = B'; B'.random = B.random.next = B' |
| unzip | A → B (restored); **A' → B'** with both randoms → B' |

### Complexity
- **Time:** O(n)
- **Space:** O(1) besides the copy itself

## Explain
Give Approach 1 first: it's clear and is what most interviewers expect. Offer Approach 2 when asked for O(1) extra space, and stress the restore step, since you must leave the input as you found it. The same "map old → new" idea clones graphs (*Clone Graph*, in the Graphs lesson).
