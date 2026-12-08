# 138. Copy List with Random Pointer
note: Map every original node to its copy, then wire next and random through the map.

## Problem
Each node in a linked list has a `next` pointer and a `random` pointer (to any node or null). Build a deep copy where no pointer in the copy points into the original list.

## Hint 1
The tricky part is random: when you create a copy, the node its random points to may not have a copy yet.

## Hint 2
Do it in two passes. First create a copy of every node and remember original → copy in a hash map.

## Hint 3
In the second pass set copy.next = map[orig.next] and copy.random = map[orig.random] (null maps to null).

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

## Solution
```csharp
public class Solution {
    public Node CopyRandomList(Node head) {
        var copy = new Dictionary<Node, Node>();
        for (var n = head; n != null; n = n.next) copy[n] = new Node(n.val);
        for (var n = head; n != null; n = n.next) {
            copy[n].next = n.next == null ? null : copy[n.next];
            copy[n].random = n.random == null ? null : copy[n.random];
        }
        return head == null ? null : copy[head];
    }
}
```

```java
class Solution {
    public Node copyRandomList(Node head) {
        Map<Node, Node> copy = new HashMap<>();
        for (Node n = head; n != null; n = n.next) copy.put(n, new Node(n.val));
        for (Node n = head; n != null; n = n.next) {
            copy.get(n).next = copy.get(n.next);       // get(null) returns null
            copy.get(n).random = copy.get(n.random);
        }
        return copy.get(head);
    }
}
```

```python
class Solution:
    def copyRandomList(self, head: 'Optional[Node]') -> 'Optional[Node]':
        copy = {None: None}
        n = head
        while n:
            copy[n] = Node(n.val)
            n = n.next
        n = head
        while n:
            copy[n].next = copy[n.next]
            copy[n].random = copy[n.random]
            n = n.next
        return copy[head]
```

## Explain
**Time** O(n), **space** O(n) for the map. An O(1)-space version interleaves copies between originals (A → A' → B → B'), sets randoms, then splits the lists.
