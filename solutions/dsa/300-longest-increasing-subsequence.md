# 300. Longest Increasing Subsequence
note: Patience sorting: tails[k] = smallest possible tail of an increasing subsequence of length k + 1; binary search where each number goes.

## Problem
Return the length of the longest strictly increasing subsequence (elements in order, not necessarily adjacent).

## Hint 1
O(n²) DP: lis[i] = 1 + max(lis[j]) over j < i with nums[j] < nums[i]. Can you do better?

## Hint 2
Keep an array `tails` where tails[k] is the smallest tail value of any increasing subsequence of length k + 1. It's always sorted.

## Hint 3
For each x, binary search the first tail ≥ x and replace it (or append x if none). The length of tails is the answer.

## Starter
```csharp
public class Solution {
    public int LengthOfLIS(int[] nums) {
        
    }
}
```

```java
class Solution {
    public int lengthOfLIS(int[] nums) {
        
    }
}
```

```python
class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int LengthOfLIS(int[] nums) {
        var tails = new List<int>();
        foreach (var x in nums) {
            int lo = 0, hi = tails.Count;            // first tail >= x
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (tails[mid] < x) lo = mid + 1; else hi = mid;
            }
            if (lo == tails.Count) tails.Add(x); else tails[lo] = x;
        }
        return tails.Count;
    }
}
```

```java
class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;
        for (int x : nums) {
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (tails[mid] < x) lo = mid + 1; else hi = mid;
            }
            tails[lo] = x;
            if (lo == size) size++;
        }
        return size;
    }
}
```

```python
class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        tails = []
        for x in nums:
            i = bisect.bisect_left(tails, x)  # first tail >= x
            if i == len(tails):
                tails.append(x)
            else:
                tails[i] = x
        return len(tails)
```

```cpp
class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails;                         // tails[k]: smallest tail of an increasing run of length k+1
        for (int x : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end()) tails.push_back(x);
            else *it = x;
        }
        return tails.size();
    }
};
```

## Explain
**Time** O(n log n), **space** O(n). Note `tails` is not itself a valid subsequence — only its length is meaningful.
