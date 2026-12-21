# 1051. Height Checker
note: Compare the array with its sorted version and count mismatches; heights are 1..100, so a counting sort makes it O(n).
tags: Array, Sorting, Counting Sort

## Problem
Students stand in a line for a photo, and their heights are given in `heights`. The photo should have them in non-decreasing order of height. Return how many positions hold a different height from the one that belongs there in the correctly ordered line.

## Examples
**Example 1**
```text
Input:  heights = [1,1,4,2,1,3]
Output: 3
```
The expected order is [1,1,1,2,3,4]; positions 2, 4 and 5 differ.

**Example 2**
```text
Input:  heights = [5,1,2,3,4]
Output: 5
```
The expected order is [1,2,3,4,5]; every position differs.

**Example 3**
```text
Input:  heights = [1,2,3,4,5]
Output: 0
```

## Constraints
- 1 ≤ heights.length ≤ 100
- 1 ≤ heights[i] ≤ 100

## Hint 1
What does the expected line look like? You can build it directly.

## Hint 2
Sort a copy and compare position by position.

## Hint 3
Heights are between 1 and 100. Count how many students have each height; walking the counts from 1 to 100 generates the expected line without a comparison sort.

## Starter
```csharp
public class Solution {
    public int HeightChecker(int[] heights) {
        
    }
}
```

```java
class Solution {
    public int heightChecker(int[] heights) {
        
    }
}
```

```python
class Solution:
    def heightChecker(self, heights: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int heightChecker(vector<int>& heights) {

    }
};
```

## Tests
- `Solution().heightChecker([1, 1, 4, 2, 1, 3])` => `3`
- `Solution().heightChecker([5, 1, 2, 3, 4])` => `5`
- `Solution().heightChecker([1, 2, 3, 4, 5])` => `0`
- `Solution().heightChecker([7])` => `0`
- `Solution().heightChecker([2, 1, 2, 1, 1, 2, 2, 1])` => `4`

## Understanding
It's not asking for the minimum number of moves, just how many positions are wrong compared with the sorted line. That makes it a direct "sort and compare" problem. The small value range is the hint that counting sort applies.

## Approach 1: Sort a copy
```csharp
public class Solution {
    public int HeightChecker(int[] heights) {
        var expected = (int[])heights.Clone();
        Array.Sort(expected);
        int diff = 0;
        for (int i = 0; i < heights.Length; i++) if (heights[i] != expected[i]) diff++;
        return diff;
    }
}
```

```java
class Solution {
    public int heightChecker(int[] heights) {
        int[] expected = heights.clone();
        Arrays.sort(expected);
        int diff = 0;
        for (int i = 0; i < heights.length; i++) if (heights[i] != expected[i]) diff++;
        return diff;
    }
}
```

```python
class Solution:
    def heightChecker(self, heights: List[int]) -> int:
        return sum(a != b for a, b in zip(heights, sorted(heights)))
```

```cpp
class Solution {
public:
    int heightChecker(vector<int>& heights) {
        vector<int> expected = heights;            // a copy
        sort(expected.begin(), expected.end());
        int diff = 0;
        for (size_t i = 0; i < heights.size(); i++) if (heights[i] != expected[i]) diff++;
        return diff;
    }
};
```

### Complexity
- **Time:** O(n log n)
- **Space:** O(n)

## Approach 2: Counting sort
### Algorithm
1. `count[h]++` for every height.
2. Walk the positions; `h` starts at 1. At each position, skip heights whose count is 0; the expected height is `h`. Compare, then `count[h]--`.

```csharp
public class Solution {
    public int HeightChecker(int[] heights) {
        var count = new int[101];
        foreach (int h in heights) count[h]++;
        int diff = 0, cur = 1;
        foreach (int h in heights) {
            while (count[cur] == 0) cur++;
            if (h != cur) diff++;
            count[cur]--;
        }
        return diff;
    }
}
```

```java
class Solution {
    public int heightChecker(int[] heights) {
        int[] count = new int[101];
        for (int h : heights) count[h]++;
        int diff = 0, cur = 1;
        for (int h : heights) {
            while (count[cur] == 0) cur++;
            if (h != cur) diff++;
            count[cur]--;
        }
        return diff;
    }
}
```

```python
class Solution:
    def heightChecker(self, heights: List[int]) -> int:
        count = [0] * 101
        for h in heights:
            count[h] += 1
        diff, cur = 0, 1
        for h in heights:
            while count[cur] == 0:
                cur += 1
            if h != cur:
                diff += 1
            count[cur] -= 1
        return diff
```

```cpp
class Solution {
public:
    int heightChecker(vector<int>& heights) {
        int count[101] = {};
        for (int h : heights) count[h]++;
        int diff = 0, cur = 1;
        for (int h : heights) {
            while (count[cur] == 0) cur++;         // next height in sorted order
            if (h != cur) diff++;
            count[cur]--;
        }
        return diff;
    }
};
```

### Dry run — `[1,1,4,2,1,3]`
counts: 1→3, 2→1, 3→1, 4→1

| pos | actual | expected | mismatch? |
|-----|--------|----------|-----------|
| 0 | 1 | 1 | |
| 1 | 1 | 1 | |
| 2 | 4 | 1 | yes |
| 3 | 2 | 2 | |
| 4 | 1 | 3 | yes |
| 5 | 3 | 4 | yes → **3** |

### Complexity
- **Time:** O(n + 100)
- **Space:** O(100)

## Explain
Give Approach 1 as the obvious answer, then point at the constraint `heights[i] ≤ 100` and offer counting sort for O(n). Reading constraints for "small value range" is the general lesson here.
