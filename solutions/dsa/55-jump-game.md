# 55. Jump Game
note: Track the farthest index reachable so far; if you ever stand beyond it, you're stuck.

## Problem
Each element is the maximum jump length from that position. Starting at index 0, decide whether you can reach the last index.

## Hint 1
You don't need to know HOW you reach a position, only whether you can.

## Hint 2
Walk left to right keeping `reach` = the farthest index reachable from any position seen so far.

## Hint 3
If i > reach at any point, index i is unreachable — return false. Otherwise reach = max(reach, i + nums[i]).

## Starter
```csharp
public class Solution {
    public bool CanJump(int[] nums) {
        
    }
}
```

```java
class Solution {
    public boolean canJump(int[] nums) {
        
    }
}
```

```python
class Solution:
    def canJump(self, nums: List[int]) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool canJump(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool CanJump(int[] nums) {
        int reach = 0;
        for (int i = 0; i < nums.Length; i++) {
            if (i > reach) return false;
            reach = Math.Max(reach, i + nums[i]);
        }
        return true;
    }
}
```

```java
class Solution {
    public boolean canJump(int[] nums) {
        int reach = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > reach) return false;
            reach = Math.max(reach, i + nums[i]);
        }
        return true;
    }
}
```

```python
class Solution:
    def canJump(self, nums: List[int]) -> bool:
        reach = 0
        for i, x in enumerate(nums):
            if i > reach:
                return False
            reach = max(reach, i + x)
        return True
```

```cpp
class Solution {
public:
    bool canJump(vector<int>& nums) {
        int reach = 0;                             // farthest index reachable so far
        for (int i = 0; i < (int)nums.size(); i++) {
            if (i > reach) return false;
            reach = max(reach, i + nums[i]);
        }
        return true;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
