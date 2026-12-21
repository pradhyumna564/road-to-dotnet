# 494. Target Sum
note: Count ways per running sum: for each number, every reachable sum s branches to s + x and s − x.

## Problem
Put a + or − sign in front of every number in the array. Count how many sign choices make the expression equal the target.

## Hint 1
Brute force tries 2ⁿ sign choices. Many choices lead to the same partial sum — merge them.

## Hint 2
Keep a map sum → number of ways to reach it after the first i numbers. Start with {0: 1}.

## Hint 3
For each x, build a new map where each sum s contributes its count to s + x and to s − x. Read the target's count at the end.

## Starter
```csharp
public class Solution {
    public int FindTargetSumWays(int[] nums, int target) {
        
    }
}
```

```java
class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        
    }
}
```

```python
class Solution:
    def findTargetSumWays(self, nums: List[int], target: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int findTargetSumWays(vector<int>& nums, int target) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int FindTargetSumWays(int[] nums, int target) {
        var ways = new Dictionary<int, int> { [0] = 1 };
        foreach (var x in nums) {
            var next = new Dictionary<int, int>();
            foreach (var (s, cnt) in ways) {
                next[s + x] = next.GetValueOrDefault(s + x) + cnt;
                next[s - x] = next.GetValueOrDefault(s - x) + cnt;
            }
            ways = next;
        }
        return ways.GetValueOrDefault(target);
    }
}
```

```java
class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        Map<Integer, Integer> ways = new HashMap<>();
        ways.put(0, 1);
        for (int x : nums) {
            Map<Integer, Integer> next = new HashMap<>();
            for (var e : ways.entrySet()) {
                next.merge(e.getKey() + x, e.getValue(), Integer::sum);
                next.merge(e.getKey() - x, e.getValue(), Integer::sum);
            }
            ways = next;
        }
        return ways.getOrDefault(target, 0);
    }
}
```

```python
class Solution:
    def findTargetSumWays(self, nums: List[int], target: int) -> int:
        ways = Counter({0: 1})
        for x in nums:
            nxt = Counter()
            for s, cnt in ways.items():
                nxt[s + x] += cnt
                nxt[s - x] += cnt
            ways = nxt
        return ways[target]
```

```cpp
class Solution {
public:
    int findTargetSumWays(vector<int>& nums, int target) {
        unordered_map<int, int> ways{{0, 1}};      // running sum -> number of ways
        for (int x : nums) {
            unordered_map<int, int> next;
            for (auto [sum, cnt] : ways) {
                next[sum + x] += cnt;
                next[sum - x] += cnt;
            }
            ways = next;
        }
        auto it = ways.find(target);
        return it == ways.end() ? 0 : it->second;
    }
};
```

## Explain
**Time** O(n · S) where S is the range of sums, **space** O(S). It can also be turned into subset-sum: find subsets summing to (total + target) / 2.
