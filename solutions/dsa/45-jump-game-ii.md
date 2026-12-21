# 45. Jump Game II
note: BFS by ranges: each jump covers [start, end]; the next range ends at the farthest index reachable from it.

## Problem
Same jump rules as Jump Game, and the end is always reachable. Return the minimum number of jumps to reach the last index.

## Hint 1
Think in "levels": all indices reachable with 1 jump, then with 2 jumps, and so on — like BFS.

## Hint 2
While scanning the current level, record the farthest index any of its positions can reach. That's where the next level ends.

## Hint 3
When i reaches the end of the current level, you must jump: jumps++, and the level end becomes that farthest point. Stop before the last index.

## Starter
```csharp
public class Solution {
    public int Jump(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int jump(int[] nums) {
        
    }
}
```

```python
class Solution:
    def jump(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int jump(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int Jump(int[] nums) {
        int jumps = 0, end = 0, farthest = 0;
        for (int i = 0; i < nums.Length - 1; i++) {
            farthest = Math.Max(farthest, i + nums[i]);
            if (i == end) { jumps++; end = farthest; }
        }
        return jumps;
    }
}
```

```java
class Solution {
    public int jump(int[] nums) {
        int jumps = 0, end = 0, farthest = 0;
        for (int i = 0; i < nums.length - 1; i++) {
            farthest = Math.max(farthest, i + nums[i]);
            if (i == end) { jumps++; end = farthest; }
        }
        return jumps;
    }
}
```

```python
class Solution:
    def jump(self, nums: List[int]) -> int:
        jumps = end = farthest = 0
        for i in range(len(nums) - 1):
            farthest = max(farthest, i + nums[i])
            if i == end:  # finished this level: must jump
                jumps += 1
                end = farthest
        return jumps
```

```cpp
class Solution {
public:
    int jump(vector<int>& nums) {
        int jumps = 0, end = 0, farthest = 0;
        for (int i = 0; i < (int)nums.size() - 1; i++) {
            farthest = max(farthest, i + nums[i]);
            if (i == end) { jumps++; end = farthest; }   // this jump's range is used up
        }
        return jumps;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
