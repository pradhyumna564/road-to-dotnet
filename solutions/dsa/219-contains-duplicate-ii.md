# 219. Contains Duplicate II
note: Keep a hash set of only the last k values (a window); a value already in the set is a duplicate within distance k.
tags: Array, Hash Table, Sliding Window

## Problem
Given an integer array `nums` and an integer `k`, return `true` if there are two **different** indexes `i` and `j` with `nums[i] == nums[j]` and `|i − j| ≤ k`. Otherwise return `false`.

## Examples
**Example 1**
```text
Input:  nums = [4, 7, 2, 4], k = 3
Output: true
```
The two 4s are at indexes 0 and 3, distance 3 ≤ 3.

**Example 2**
```text
Input:  nums = [4, 7, 2, 4], k = 2
Output: false
```
They're 3 apart, which is more than 2.

**Example 3**
```text
Input:  nums = [1, 0, 1, 1], k = 1
Output: true
```
The last two 1s are adjacent.

## Constraints
- 1 ≤ nums.length ≤ 10^5
- -10^9 ≤ nums[i] ≤ 10^9
- 0 ≤ k ≤ 10^5

## Hint 1
This is *Contains Duplicate* with a distance limit. What's the only range of earlier elements that matters when you're at index `i`?

## Hint 2
Only the previous `k` elements can pair with `nums[i]`.

## Hint 3
Keep a set holding exactly the last `k` values. Check `nums[i]`, add it, and once the set covers more than k elements, remove `nums[i − k]`.

## Starter
```csharp
public class Solution {
    public bool ContainsNearbyDuplicate(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public boolean containsNearbyDuplicate(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def containsNearbyDuplicate(self, nums: List[int], k: int) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool containsNearbyDuplicate(vector<int>& nums, int k) {

    }
};
```

## Tests
- `Solution().containsNearbyDuplicate([4, 7, 2, 4], 3)` => `True`
- `Solution().containsNearbyDuplicate([4, 7, 2, 4], 2)` => `False`
- `Solution().containsNearbyDuplicate([1, 0, 1, 1], 1)` => `True`
- `Solution().containsNearbyDuplicate([1, 2, 3, 1, 2, 3], 2)` => `False`
- `Solution().containsNearbyDuplicate([9, 9], 0)` => `False`

## Understanding
This is a fixed-size window whose state is a **set** instead of a sum. `k = 0` means no two different indexes can ever qualify. A map from value to last index works too: it remembers more than it needs to, but it gives the same answer.

## Approach 1: Last index map
### Intuition
Remember where each value was last seen. If the current index is within k of that position, return true.

```csharp
public class Solution {
    public bool ContainsNearbyDuplicate(int[] nums, int k) {
        var last = new Dictionary<int, int>();
        for (int i = 0; i < nums.Length; i++) {
            if (last.TryGetValue(nums[i], out int j) && i - j <= k) return true;
            last[nums[i]] = i;
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean containsNearbyDuplicate(int[] nums, int k) {
        Map<Integer, Integer> last = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = last.get(nums[i]);
            if (j != null && i - j <= k) return true;
            last.put(nums[i], i);
        }
        return false;
    }
}
```

```python
class Solution:
    def containsNearbyDuplicate(self, nums: List[int], k: int) -> bool:
        last = {}
        for i, x in enumerate(nums):
            if x in last and i - last[x] <= k:
                return True
            last[x] = i
        return False
```

```cpp
class Solution {
public:
    bool containsNearbyDuplicate(vector<int>& nums, int k) {
        unordered_map<int, int> last;              // value -> last index seen
        for (int i = 0; i < (int)nums.size(); i++) {
            auto it = last.find(nums[i]);
            if (it != last.end() && i - it->second <= k) return true;
            last[nums[i]] = i;
        }
        return false;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n) — one entry per distinct value.

## Approach 2: Sliding window set of size k
### Intuition
Only the last k values can pair with the current one, so keep exactly those in a set. Memory is then bounded by k instead of n.

### Algorithm
For each `i`: if `nums[i]` is in the set, return true. Add it. If the set now holds more than k values (that is, `i ≥ k`), remove `nums[i − k]`.

```csharp
public class Solution {
    public bool ContainsNearbyDuplicate(int[] nums, int k) {
        var window = new HashSet<int>();
        for (int i = 0; i < nums.Length; i++) {
            if (!window.Add(nums[i])) return true;
            if (window.Count > k) window.Remove(nums[i - k]);
        }
        return false;
    }
}
```

```java
class Solution {
    public boolean containsNearbyDuplicate(int[] nums, int k) {
        Set<Integer> window = new HashSet<>();
        for (int i = 0; i < nums.length; i++) {
            if (!window.add(nums[i])) return true;
            if (window.size() > k) window.remove(nums[i - k]);
        }
        return false;
    }
}
```

```python
class Solution:
    def containsNearbyDuplicate(self, nums: List[int], k: int) -> bool:
        window = set()
        for i, x in enumerate(nums):
            if x in window:
                return True
            window.add(x)
            if len(window) > k:
                window.remove(nums[i - k])
        return False
```

```cpp
class Solution {
public:
    bool containsNearbyDuplicate(vector<int>& nums, int k) {
        unordered_set<int> window;                 // the last k values
        for (int i = 0; i < (int)nums.size(); i++) {
            if (!window.insert(nums[i]).second) return true;
            if ((int)window.size() > k) window.erase(nums[i - k]);
        }
        return false;
    }
};
```

### Dry run — `nums = [1, 2, 3, 1, 2, 3]`, `k = 2`
| i | x | window before | action | window after |
|---|---|---------------|--------|--------------|
| 0 | 1 | {} | add | {1} |
| 1 | 2 | {1} | add | {1, 2} |
| 2 | 3 | {1, 2} | add, size 3 > 2 → drop nums[0]=1 | {2, 3} |
| 3 | 1 | {2, 3} | add, drop nums[1]=2 | {3, 1} |
| 4 | 2 | {3, 1} | add, drop 3 | {1, 2} |
| 5 | 3 | {1, 2} | add, drop 1 | {2, 3} → **false** |

### Complexity
- **Time:** O(n)
- **Space:** O(min(n, k))

## Explain
Both are O(n). Approach 2 bounds the memory by k, which is the sliding-window way of thinking. The `window.Count > k` check is safe because the window only ever holds distinct values: if a duplicate arrived, the function would already have returned.
