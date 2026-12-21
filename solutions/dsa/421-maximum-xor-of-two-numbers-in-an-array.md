# 421. Maximum XOR of Two Numbers in an Array
note: Insert every number into a binary trie (bit 30 down to 0); for each number walk the trie preferring the opposite bit at each level — a 1 in a higher bit beats everything below it.
tags: Array, Hash Table, Bit Manipulation, Trie

## Problem
Given an array of non-negative integers `nums`, return the maximum value of `nums[i] XOR nums[j]` over all pairs `0 ≤ i ≤ j < n`.

## Examples
**Example 1**
```text
Input:  nums = [3,10,5,25,2,8]
Output: 28
```
5 XOR 25 = 00101 XOR 11001 = 11100 = 28.

**Example 2**
```text
Input:  nums = [14,70,53,83,49,91,36,80,92,51,66,70]
Output: 127
```

## Constraints
- 1 ≤ nums.length ≤ 2 × 10^5
- 0 ≤ nums[i] ≤ 2^31 − 1

## Hint 1
Trying every pair is O(n²), too slow for 2 × 10^5. Think bit by bit, starting from the top.

## Hint 2
A 1 in bit b is worth more than all lower bits together. So for a fixed number x, its best partner is the one that differs from x in the **highest** possible bit, then the next, and so on.

## Hint 3
Store all numbers as 31-bit paths in a binary trie. For each x, walk down taking the child with the opposite bit whenever it exists.

## Starter
```csharp
public class Solution {
    public int FindMaximumXOR(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int findMaximumXOR(int[] nums) {
        
    }
}
```

```python
class Solution:
    def findMaximumXOR(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int findMaximumXOR(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().findMaximumXOR([3, 10, 5, 25, 2, 8])` => `28`
- `Solution().findMaximumXOR([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70])` => `127`
- `Solution().findMaximumXOR([0])` => `0`
- `Solution().findMaximumXOR([8, 10, 2])` => `10`
- `Solution().findMaximumXOR([2147483647, 0, 1])` => `2147483647`

## Understanding
XOR sets a bit to 1 exactly where the two numbers differ. Pairs with `i == j` are allowed (giving 0), so a single number returns 0. Values go up to 2^31 − 1, so 31 bits (30 down to 0) are enough.

## Approach 1: Every pair
```csharp
public class Solution {
    public int FindMaximumXOR(int[] nums) {
        int best = 0;
        for (int i = 0; i < nums.Length; i++)
            for (int j = i + 1; j < nums.Length; j++)
                best = Math.Max(best, nums[i] ^ nums[j]);
        return best;
    }
}
```

```java
class Solution {
    public int findMaximumXOR(int[] nums) {
        int best = 0;
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                best = Math.max(best, nums[i] ^ nums[j]);
        return best;
    }
}
```

```python
class Solution:
    def findMaximumXOR(self, nums: List[int]) -> int:
        return max((a ^ b for i, a in enumerate(nums) for b in nums[i + 1:]), default=0)
```

```cpp
class Solution {
public:
    int findMaximumXOR(vector<int>& nums) {
        int best = 0;
        for (size_t i = 0; i < nums.size(); i++)
            for (size_t j = i + 1; j < nums.size(); j++)
                best = max(best, nums[i] ^ nums[j]);
        return best;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(1)

## Approach 2: Binary trie, greedy on bits
### Algorithm
1. Insert each number: for `b` from 30 down to 0, follow (creating) the child for bit `(x >> b) & 1`.
2. For each `x`: walk from the root; at bit `b`, if the child for the opposite bit exists, take it and set bit `b` of the result; otherwise take the same-bit child.
3. Return the best result.

```csharp
public class Solution {
    private class Node { public Node[] Kids = new Node[2]; }
    public int FindMaximumXOR(int[] nums) {
        var root = new Node();
        foreach (int x in nums) {
            var cur = root;
            for (int b = 30; b >= 0; b--) cur = cur.Kids[(x >> b) & 1] ??= new Node();
        }
        int best = 0;
        foreach (int x in nums) {
            var cur = root;
            int val = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (x >> b) & 1;
                if (cur.Kids[1 - bit] != null) { val |= 1 << b; cur = cur.Kids[1 - bit]; }
                else cur = cur.Kids[bit];
            }
            best = Math.Max(best, val);
        }
        return best;
    }
}
```

```java
class Solution {
    private static class Node { Node[] kids = new Node[2]; }
    public int findMaximumXOR(int[] nums) {
        Node root = new Node();
        for (int x : nums) {
            Node cur = root;
            for (int b = 30; b >= 0; b--) {
                int bit = (x >> b) & 1;
                if (cur.kids[bit] == null) cur.kids[bit] = new Node();
                cur = cur.kids[bit];
            }
        }
        int best = 0;
        for (int x : nums) {
            Node cur = root;
            int val = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (x >> b) & 1;
                if (cur.kids[1 - bit] != null) { val |= 1 << b; cur = cur.kids[1 - bit]; }
                else cur = cur.kids[bit];
            }
            best = Math.max(best, val);
        }
        return best;
    }
}
```

```python
class Solution:
    def findMaximumXOR(self, nums: List[int]) -> int:
        root = {}
        for x in nums:
            cur = root
            for b in range(30, -1, -1):
                cur = cur.setdefault((x >> b) & 1, {})
        best = 0
        for x in nums:
            cur, val = root, 0
            for b in range(30, -1, -1):
                bit = (x >> b) & 1
                if 1 - bit in cur:
                    val |= 1 << b
                    cur = cur[1 - bit]
                else:
                    cur = cur[bit]
            best = max(best, val)
        return best
```

```cpp
class Solution {
public:
    int findMaximumXOR(vector<int>& nums) {
        Node* root = new Node();
        for (int x : nums) {                       // insert bits, highest first
            Node* cur = root;
            for (int b = 30; b >= 0; b--) {
                int bit = (x >> b) & 1;
                if (!cur->kids[bit]) cur->kids[bit] = new Node();
                cur = cur->kids[bit];
            }
        }
        int best = 0;
        for (int x : nums) {
            Node* cur = root;
            int val = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (x >> b) & 1;
                if (cur->kids[1 - bit]) { val |= 1 << b; cur = cur->kids[1 - bit]; }   // go the opposite way
                else cur = cur->kids[bit];
            }
            best = max(best, val);
        }
        return best;
    }
private:
    struct Node { Node* kids[2] = {}; };
};
```

### Dry run — x = 5 against `[3,10,5,25,2,8]` (5 bits shown)
| bit | x's bit | opposite exists? | path | XOR so far |
|-----|---------|------------------|------|------------|
| 4 | 0 | yes (25 = 11001) | 1 | 10000 |
| 3 | 0 | yes | 11 | 11000 |
| 2 | 1 | yes (25 has 0) | 110 | 11100 |
| 1 | 0 | no (only 25 left: 0) | 1100 | 11100 |
| 0 | 1 | no (25 has 1) | 11001 | **11100 = 28** |

### Complexity
- **Time:** O(31 · n) = O(n)
- **Space:** O(31 · n) nodes

## Explain
Give Approach 2 and justify the greed: bit b is worth 2^b, which exceeds the sum of all lower bits, so winning the highest differing bit is always right. Because every number is in the trie before querying, the walk never dead-ends (there's always at least one child). A hash-set version that builds the answer bit by bit from the top is an alternative with the same complexity.
