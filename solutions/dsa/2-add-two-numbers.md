# 2. Add Two Numbers
note: Add digit by digit like on paper (lists are least-significant first), carrying into the next node.

## Problem
Two non-negative numbers are stored as linked lists of digits in reverse order (ones digit first). Return their sum in the same format.

## Hint 1
The digits already come in the order you add them by hand: ones first.

## Hint 2
Walk both lists together; at each step add the two digits (0 if a list has ended) plus the carry.

## Hint 3
The new digit is sum % 10, the carry is sum / 10. Keep going while either list has nodes OR the carry is non-zero.

## Starter
```csharp
public class Solution {
    public ListNode AddTwoNumbers(ListNode l1, ListNode l2) {
        
    }
}
```

```java
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        
    }
}
```

```python
class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        pass
```

## Solution
```csharp
public class Solution {
    public ListNode AddTwoNumbers(ListNode l1, ListNode l2) {
        var dummy = new ListNode();
        var tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry + (l1?.val ?? 0) + (l2?.val ?? 0);
            tail.next = new ListNode(sum % 10);
            tail = tail.next;
            carry = sum / 10;
            l1 = l1?.next; l2 = l2?.next;
        }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(), tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry;
            if (l1 != null) { sum += l1.val; l1 = l1.next; }
            if (l2 != null) { sum += l2.val; l2 = l2.next; }
            tail.next = new ListNode(sum % 10);
            tail = tail.next;
            carry = sum / 10;
        }
        return dummy.next;
    }
}
```

```python
class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = tail = ListNode()
        carry = 0
        while l1 or l2 or carry:
            total = carry + (l1.val if l1 else 0) + (l2.val if l2 else 0)
            tail.next = ListNode(total % 10)
            tail = tail.next
            carry = total // 10
            l1 = l1.next if l1 else None
            l2 = l2.next if l2 else None
        return dummy.next
```

## Explain
**Time** O(max(m, n)), **space** O(1) besides the output list.
