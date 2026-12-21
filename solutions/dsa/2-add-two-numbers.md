# 2. Add Two Numbers
note: Walk both lists together like schoolbook addition — digit sum plus carry, write sum % 10, carry sum / 10, keep going while anything is left.
tags: Linked List, Math, Recursion

## Problem
Two non-negative integers are stored as linked lists of digits in **reverse order**, so the head holds the ones digit. Add them and return the sum as a list in the same reverse-digit form. The numbers have no leading zeros, except the number 0 itself.

## Examples
**Example 1**
```text
Input:  l1 = 2 -> 4 -> 3, l2 = 5 -> 6 -> 4
Output: 7 -> 0 -> 8
```
342 + 465 = 807.

**Example 2**
```text
Input:  l1 = 9 -> 9, l2 = 1
Output: 0 -> 0 -> 1
```
99 + 1 = 100. The final carry creates a new digit.

**Example 3**
```text
Input:  l1 = 0, l2 = 0
Output: 0
```

## Constraints
- 1 ≤ nodes in each list ≤ 100
- 0 ≤ Node.val ≤ 9
- No leading zeros (except the number 0).

## Hint 1
Reverse order is a gift: the ones digits come first, which is exactly where column addition starts.

## Hint 2
Add digit by digit, keeping a `carry`. A missing digit (when one list is shorter) counts as 0.

## Hint 3
Loop while `l1`, `l2` **or** `carry` is non-zero. Append `sum % 10` to a dummy-headed result and set `carry = sum / 10`.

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

```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {

    }
};
```

## Tests
- `to_list(Solution().addTwoNumbers(build_list([2, 4, 3]), build_list([5, 6, 4])))` => `[7, 0, 8]`
- `to_list(Solution().addTwoNumbers(build_list([9, 9]), build_list([1])))` => `[0, 0, 1]`
- `to_list(Solution().addTwoNumbers(build_list([0]), build_list([0])))` => `[0]`
- `to_list(Solution().addTwoNumbers(build_list([5, 6]), build_list([7, 8, 9])))` => `[2, 5, 0, 1]`
- `to_list(Solution().addTwoNumbers(build_list([9] * 30), build_list([1])))` => `[0] * 30 + [1]`

## Understanding
Up to 100 digits doesn't fit in a `long`, so converting to numbers needs `BigInteger` (Python ints are unbounded). The digit-by-digit loop avoids big numbers altogether. Lists of different lengths and the final carry are the two edge cases.

## Approach 1: Convert to big integers
```csharp
public class Solution {
    public ListNode AddTwoNumbers(ListNode l1, ListNode l2) {
        System.Numerics.BigInteger ToNum(ListNode h) {
            System.Numerics.BigInteger v = 0, place = 1;
            for (; h != null; h = h.next) { v += h.val * place; place *= 10; }
            return v;
        }
        var sum = ToNum(l1) + ToNum(l2);
        var dummy = new ListNode(0); var tail = dummy;
        do { tail.next = new ListNode((int)(sum % 10)); tail = tail.next; sum /= 10; } while (sum > 0);
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        java.math.BigInteger sum = toNum(l1).add(toNum(l2)), ten = java.math.BigInteger.TEN;
        ListNode dummy = new ListNode(0), tail = dummy;
        do {
            tail.next = new ListNode(sum.mod(ten).intValue()); tail = tail.next;
            sum = sum.divide(ten);
        } while (sum.signum() > 0);
        return dummy.next;
    }

    private java.math.BigInteger toNum(ListNode h) {
        java.math.BigInteger v = java.math.BigInteger.ZERO, place = java.math.BigInteger.ONE;
        for (; h != null; h = h.next) {
            v = v.add(place.multiply(java.math.BigInteger.valueOf(h.val)));
            place = place.multiply(java.math.BigInteger.TEN);
        }
        return v;
    }
}
```

```python
class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        def to_num(h):
            v, place = 0, 1
            while h:
                v, place, h = v + h.val * place, place * 10, h.next
            return v

        s = to_num(l1) + to_num(l2)
        return build_list([int(d) for d in str(s)[::-1]])
```

```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        // C++ has no built-in big integer: keep the digits in a vector (lowest first)
        vector<int> a = digits(l1), b = digits(l2), sum;
        int carry = 0;
        for (size_t i = 0; i < max(a.size(), b.size()) || carry; i++) {
            int s = carry + (i < a.size() ? a[i] : 0) + (i < b.size() ? b[i] : 0);
            sum.push_back(s % 10);
            carry = s / 10;
        }
        ListNode dummy(0);
        ListNode* tail = &dummy;
        for (int d : sum) { tail->next = new ListNode(d); tail = tail->next; }
        return dummy.next;
    }
private:
    vector<int> digits(ListNode* h) {
        vector<int> v;
        for (; h; h = h->next) v.push_back(h->val);
        return v;
    }
};
```

### Complexity
- **Time:** O(m + n) digit operations, though big-integer arithmetic adds overhead.
- **Space:** O(m + n)

## Approach 2: Column addition with carry
### Algorithm
1. `dummy`, `tail = dummy`, `carry = 0`.
2. While `l1 != null || l2 != null || carry != 0`: `sum = carry + (l1?.val ?? 0) + (l2?.val ?? 0)`; append `sum % 10`; `carry = sum / 10`; advance whichever lists remain.
3. Return `dummy.next`.

```csharp
public class Solution {
    public ListNode AddTwoNumbers(ListNode l1, ListNode l2) {
        var dummy = new ListNode(0);
        var tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry + (l1?.val ?? 0) + (l2?.val ?? 0);
            tail.next = new ListNode(sum % 10);
            tail = tail.next;
            carry = sum / 10;
            l1 = l1?.next;
            l2 = l2?.next;
        }
        return dummy.next;
    }
}
```

```java
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry + (l1 != null ? l1.val : 0) + (l2 != null ? l2.val : 0);
            tail.next = new ListNode(sum % 10);
            tail = tail.next;
            carry = sum / 10;
            if (l1 != null) l1 = l1.next;
            if (l2 != null) l2 = l2.next;
        }
        return dummy.next;
    }
}
```

```python
class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = tail = ListNode(0)
        carry = 0
        while l1 or l2 or carry:
            s = carry + (l1.val if l1 else 0) + (l2.val if l2 else 0)
            tail.next = ListNode(s % 10)
            tail = tail.next
            carry = s // 10
            l1 = l1.next if l1 else None
            l2 = l2.next if l2 else None
        return dummy.next
```

```cpp
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        int carry = 0;
        while (l1 || l2 || carry) {
            int sum = carry + (l1 ? l1->val : 0) + (l2 ? l2->val : 0);
            tail->next = new ListNode(sum % 10);
            tail = tail->next;
            carry = sum / 10;
            if (l1) l1 = l1->next;
            if (l2) l2 = l2->next;
        }
        return dummy.next;
    }
};
```

### Dry run — `9 -> 9` + `1`
| digits | carry in | sum | write | carry out |
|--------|----------|-----|-------|-----------|
| 9 + 1 | 0 | 10 | 0 | 1 |
| 9 + 0 | 1 | 10 | 0 | 1 |
| 0 + 0 | 1 | 1 | 1 | 0 |

The result is **0 → 0 → 1** (100).

### Complexity
- **Time:** O(max(m, n))
- **Space:** O(max(m, n)) for the result

## Explain
Give Approach 2 and point out the loop condition includes `carry`, which handles the extra final digit with no special code. If the digits were stored most-significant first (*Add Two Numbers II*, 445), reverse both lists first or push the digits onto two stacks.
