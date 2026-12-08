# 287. Find the Duplicate Number
note: Read nums as a linked list (i → nums[i]); the duplicate is the entrance of the cycle — Floyd's algorithm finds it.

## Problem
An array of n + 1 integers holds values from 1 to n, so one value repeats (possibly many times). Find it without changing the array and with O(1) extra space.

## Hint 1
Sorting or a set breaks the rules (modifies the array / uses extra space). Think of each value as a pointer to an index.

## Hint 2
Following i → nums[i] from index 0 must eventually loop, and the loop is entered at the duplicated value (two indices point to it).

## Hint 3
Use Floyd's: slow and fast pointers meet inside the cycle; then restart one at 0 and move both one step at a time — they meet at the entrance.

## Starter
```csharp
public class Solution {
    public int FindDuplicate(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int findDuplicate(int[] nums) {
        
    }
}
```

```python
class Solution:
    def findDuplicate(self, nums: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int FindDuplicate(int[] nums) {
        int slow = 0, fast = 0;
        do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow != fast);
        slow = 0;
        while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
        return slow;
    }
}
```

```java
class Solution {
    public int findDuplicate(int[] nums) {
        int slow = 0, fast = 0;
        do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow != fast);
        slow = 0;
        while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
        return slow;
    }
}
```

```python
class Solution:
    def findDuplicate(self, nums: List[int]) -> int:
        slow = fast = 0
        while True:
            slow, fast = nums[slow], nums[nums[fast]]
            if slow == fast:
                break
        slow = 0
        while slow != fast:
            slow, fast = nums[slow], nums[fast]
        return slow
```

## Explain
**Time** O(n), **space** O(1). Same math as finding where a cycle starts in Linked List Cycle II.
