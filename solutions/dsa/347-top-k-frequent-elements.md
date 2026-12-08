# 347. Top K Frequent Elements
note: Count frequencies, then bucket numbers by count — read buckets from high to low.

## Problem
Given an array and k, return the k values that appear most often (any order). The answer is unique.

## Hint 1
Start by counting how many times each value appears with a hash map.

## Hint 2
Sorting by count costs O(n log n). A count can never exceed n — could you use the count itself as an array index?

## Hint 3
Make buckets[count] = list of values with that count, then walk from the largest count down until you've collected k values.

## Starter
```csharp
public class Solution {
    public int[] TopKFrequent(int[] nums, int k) {
        
    }
}
```

```java
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        
    }
}
```

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        pass
```

## Solution
```csharp
public class Solution {
    public int[] TopKFrequent(int[] nums, int k) {
        var count = new Dictionary<int, int>();
        foreach (var n in nums) count[n] = count.GetValueOrDefault(n) + 1;
        var buckets = new List<int>[nums.Length + 1];
        foreach (var (num, c) in count) (buckets[c] ??= new List<int>()).Add(num);
        var result = new List<int>();
        for (int c = nums.Length; c > 0 && result.Count < k; c--)
            if (buckets[c] != null) result.AddRange(buckets[c]);
        return result.Take(k).ToArray();
    }
}
```

```java
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int n : nums) count.merge(n, 1, Integer::sum);
        List<Integer>[] buckets = new List[nums.length + 1];
        for (var e : count.entrySet()) {
            if (buckets[e.getValue()] == null) buckets[e.getValue()] = new ArrayList<>();
            buckets[e.getValue()].add(e.getKey());
        }
        int[] result = new int[k];
        int i = 0;
        for (int c = nums.length; c > 0 && i < k; c--)
            if (buckets[c] != null)
                for (int n : buckets[c]) if (i < k) result[i++] = n;
        return result;
    }
}
```

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = Counter(nums)
        buckets = [[] for _ in range(len(nums) + 1)]
        for num, c in count.items():
            buckets[c].append(num)
        result = []
        for c in range(len(nums), 0, -1):
            result.extend(buckets[c])
            if len(result) >= k:
                return result[:k]
        return result
```

## Explain
**Time** O(n), **space** O(n) with bucket sort. A min-heap of size k is the other classic answer: O(n log k).
