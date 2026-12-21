# 169. Majority Element
note: Boyer–Moore voting — pair off different values so they cancel; the majority has more than half the votes, so it's the one left standing.
tags: Array, Hash Table, Counting

## Problem
Given an array `nums` of size `n`, return its **majority element**: the value that appears **more than ⌊n / 2⌋ times**. The input always has one.

## Examples
**Example 1**
```text
Input:  nums = [3, 1, 3]
Output: 3
```

**Example 2**
```text
Input:  nums = [5, 5, 2, 2, 5, 2, 5]
Output: 5
```
5 appears 4 times out of 7, which is more than 3.

## Constraints
- 1 ≤ n ≤ 5 × 10^4
- -10^9 ≤ nums[i] ≤ 10^9
- A majority element is guaranteed to exist.

## Follow-up
Solve it in O(n) time and O(1) extra space.

## Hint 1
A counting map solves it in O(n) time. What does it cost in memory?

## Hint 2
If you sort the array, which index is **always** the majority element, wherever its block starts?

## Hint 3
For O(1) space: keep a `candidate` and a `count`. A matching value adds 1, a different value subtracts 1, and when the count hits 0 the next value becomes the candidate. Every different value can cancel at most one majority vote.

## Starter
```csharp
public class Solution {
    public int MajorityElement(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int majorityElement(int[] nums) {
        
    }
}
```

```python
class Solution:
    def majorityElement(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int majorityElement(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().majorityElement([3, 1, 3])` => `3`
- `Solution().majorityElement([5, 5, 2, 2, 5, 2, 5])` => `5`
- `Solution().majorityElement([7])` => `7`
- `Solution().majorityElement([1, 2, 2, 1, 1])` => `1`
- `Solution().majorityElement([-4, -4, 9])` => `-4`

## Understanding
"More than half" is a strong promise, and the clever solutions rely on it. If the promise were missing (no majority guaranteed), Boyer–Moore would need a second pass to verify its candidate.

## Approach 1: Count with a hash map
```csharp
public class Solution {
    public int MajorityElement(int[] nums) {
        var count = new Dictionary<int, int>();
        foreach (int x in nums) {
            count[x] = count.GetValueOrDefault(x) + 1;
            if (count[x] > nums.Length / 2) return x;
        }
        return -1;
    }
}
```

```java
class Solution {
    public int majorityElement(int[] nums) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums)
            if (count.merge(x, 1, Integer::sum) > nums.length / 2) return x;
        return -1;
    }
}
```

```python
class Solution:
    def majorityElement(self, nums: List[int]) -> int:
        count = Counter(nums)
        return max(count, key=count.get)
```

```cpp
class Solution {
public:
    int majorityElement(vector<int>& nums) {
        unordered_map<int, int> count;
        for (int x : nums)
            if (++count[x] > (int)nums.size() / 2) return x;
        return -1;
    }
};
```

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Approach 2: Sort and take the middle
### Intuition
The majority block covers more than half the sorted array, so it must contain index `n / 2`.

```csharp
public class Solution {
    public int MajorityElement(int[] nums) {
        Array.Sort(nums);
        return nums[nums.Length / 2];
    }
}
```

```java
class Solution {
    public int majorityElement(int[] nums) {
        Arrays.sort(nums);
        return nums[nums.length / 2];
    }
}
```

```python
class Solution:
    def majorityElement(self, nums: List[int]) -> int:
        nums.sort()
        return nums[len(nums) // 2]
```

```cpp
class Solution {
public:
    int majorityElement(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        return nums[nums.size() / 2];
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(1) extra (in-place sort).

## Approach 3: Boyer–Moore voting
### Intuition
Think of it as a battle. Each element of a different value can knock out one vote for the current candidate. The majority has more votes than everyone else **combined**, so even if every other element were spent cancelling it, it would still have votes left. Whatever candidate survives the pass must be the majority.

### Algorithm
1. `candidate = 0`, `count = 0`.
2. For each `x`: if `count == 0`, set `candidate = x`. Then `count += (x == candidate) ? 1 : -1`.
3. Return `candidate`.

```csharp
public class Solution {
    public int MajorityElement(int[] nums) {
        int candidate = 0, count = 0;
        foreach (int x in nums) {
            if (count == 0) candidate = x;
            count += x == candidate ? 1 : -1;
        }
        return candidate;
    }
}
```

```java
class Solution {
    public int majorityElement(int[] nums) {
        int candidate = 0, count = 0;
        for (int x : nums) {
            if (count == 0) candidate = x;
            count += x == candidate ? 1 : -1;
        }
        return candidate;
    }
}
```

```python
class Solution:
    def majorityElement(self, nums: List[int]) -> int:
        candidate, count = 0, 0
        for x in nums:
            if count == 0:
                candidate = x
            count += 1 if x == candidate else -1
        return candidate
```

```cpp
class Solution {
public:
    int majorityElement(vector<int>& nums) {
        int candidate = 0, count = 0;
        for (int x : nums) {
            if (count == 0) candidate = x;
            count += x == candidate ? 1 : -1;
        }
        return candidate;
    }
};
```

### Dry run — `nums = [5, 5, 2, 2, 5, 2, 5]`
| x | candidate | count |
|---|-----------|-------|
| 5 | 5 | 1 |
| 5 | 5 | 2 |
| 2 | 5 | 1 |
| 2 | 5 | 0 |
| 5 | 5 (new) | 1 |
| 2 | 5 | 0 |
| 5 | 5 (new) | 1 → **5** |

### Complexity
- **Time:** O(n) — one pass.
- **Space:** O(1)

## Explain
Approach 3 answers the follow-up. If the input might **not** have a majority, run a second pass that counts the candidate. The generalisation keeps k − 1 candidates and finds every element appearing more than n/k times; *Majority Element II* (LeetCode 229) uses two candidates.
