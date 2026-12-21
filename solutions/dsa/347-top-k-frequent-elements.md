# 347. Top K Frequent Elements
note: Count with a hash map, then bucket values by their count (counts are ≤ n) and read buckets from the top — O(n), no sort.
tags: Array, Hash Table, Heap, Bucket Sort

## Problem
Given an integer array `nums` and an integer `k`, return the `k` values that appear **most often**. You can return them in any order. The answer is guaranteed to be unique: no ties at the cut-off point.

## Examples
**Example 1**
```text
Input:  nums = [4, 4, 4, 6, 6, 9], k = 2
Output: [4, 6]
```
4 appears 3 times, 6 twice and 9 once.

**Example 2**
```text
Input:  nums = [8], k = 1
Output: [8]
```

**Example 3**
```text
Input:  nums = [3, 0, 1, 0], k = 1
Output: [0]
```

## Constraints
- 1 ≤ nums.length ≤ 10^5
- -10^4 ≤ nums[i] ≤ 10^4
- 1 ≤ k ≤ number of distinct values
- The answer is unique.

## Follow-up
Your algorithm must be better than O(n log n).

## Hint 1
Step one is clearly counting. How do you get from the counts to the top k?

## Hint 2
Sorting distinct values by count is O(d log d). A min-heap of size k makes it O(d log k).

## Hint 3
A count is always between 1 and n. Make an array of n + 1 buckets, put each value into `bucket[count]`, and walk the buckets from n down until you have k values.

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

```cpp
class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {

    }
};
```

## Tests
- `sorted(Solution().topKFrequent([4, 4, 4, 6, 6, 9], 2))` => `[4, 6]`
- `Solution().topKFrequent([8], 1)` => `[8]`
- `Solution().topKFrequent([3, 0, 1, 0], 1)` => `[0]`
- `sorted(Solution().topKFrequent([1, 2, 3, 1, 2, 1, 5, 5, 5, 5], 3))` => `[1, 2, 5]`

## Understanding
There are two steps: count, then select. Counting is always O(n) with a hash map. The interesting part is selecting the top k counts without a full sort. This problem is the template for every "top K" question: most frequent words, k closest points and so on.

## Approach 1: Count, then sort by count
```csharp
public class Solution {
    public int[] TopKFrequent(int[] nums, int k) {
        return nums.GroupBy(x => x)
                   .OrderByDescending(g => g.Count())
                   .Take(k).Select(g => g.Key).ToArray();
    }
}
```

```java
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        return count.entrySet().stream()
                .sorted((a, b) -> b.getValue() - a.getValue())
                .limit(k).mapToInt(Map.Entry::getKey).toArray();
    }
}
```

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = Counter(nums)
        return sorted(count, key=count.get, reverse=True)[:k]
```

```cpp
class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        for (int x : nums) count[x]++;
        vector<pair<int, int>> items(count.begin(), count.end());   // {value, count}
        sort(items.begin(), items.end(), [](auto& a, auto& b) { return a.second > b.second; });
        vector<int> res;
        for (int i = 0; i < k; i++) res.push_back(items[i].first);
        return res;
    }
};
```

### Complexity
- **Time:** O(n + d log d), where d is the number of distinct values (d can be n).
- **Space:** O(d)

## Approach 2: Min-heap of size k
### Intuition
Keep a min-heap of the k best values seen so far, ordered by count. When it grows past k, pop the smallest. Whatever remains is the top k.

```csharp
public class Solution {
    public int[] TopKFrequent(int[] nums, int k) {
        var count = new Dictionary<int, int>();
        foreach (int x in nums) count[x] = count.GetValueOrDefault(x) + 1;
        var heap = new PriorityQueue<int, int>();          // priority = count, smallest first
        foreach (var (value, c) in count) {
            heap.Enqueue(value, c);
            if (heap.Count > k) heap.Dequeue();
        }
        var res = new int[k];
        for (int i = 0; i < k; i++) res[i] = heap.Dequeue();
        return res;
    }
}
```

```java
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        PriorityQueue<Integer> heap = new PriorityQueue<>((a, b) -> count.get(a) - count.get(b));
        for (int value : count.keySet()) {
            heap.add(value);
            if (heap.size() > k) heap.poll();
        }
        int[] res = new int[k];
        for (int i = 0; i < k; i++) res[i] = heap.poll();
        return res;
    }
}
```

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = Counter(nums)
        return heapq.nlargest(k, count, key=count.get)
```

```cpp
class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        for (int x : nums) count[x]++;
        // min-heap of {count, value}: the least frequent sits on top and gets dropped
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
        for (auto& [value, c] : count) {
            heap.push({c, value});
            if ((int)heap.size() > k) heap.pop();
        }
        vector<int> res;
        while (!heap.empty()) { res.push_back(heap.top().second); heap.pop(); }
        return res;
    }
};
```

### Complexity
- **Time:** O(n + d log k)
- **Space:** O(d + k)

## Approach 3: Bucket by count
### Intuition
A count can only be a whole number from 1 to n. That's a small integer range, so you can bucket instead of comparing: `buckets[c]` holds every value that appears exactly `c` times. Read the buckets from the highest count down and stop after collecting k values.

### Algorithm
1. Count with a map.
2. `buckets` = array of n + 1 lists; add each value to `buckets[count]`.
3. For `c` from n down to 1, take the values in `buckets[c]` until you have k.

```csharp
public class Solution {
    public int[] TopKFrequent(int[] nums, int k) {
        var count = new Dictionary<int, int>();
        foreach (int x in nums) count[x] = count.GetValueOrDefault(x) + 1;
        var buckets = new List<int>[nums.Length + 1];
        foreach (var (value, c) in count) (buckets[c] ??= new List<int>()).Add(value);
        var res = new List<int>();
        for (int c = nums.Length; c > 0 && res.Count < k; c--)
            if (buckets[c] != null) res.AddRange(buckets[c]);
        return res.Take(k).ToArray();
    }
}
```

```java
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        List<Integer>[] buckets = new List[nums.length + 1];
        for (var e : count.entrySet()) {
            if (buckets[e.getValue()] == null) buckets[e.getValue()] = new ArrayList<>();
            buckets[e.getValue()].add(e.getKey());
        }
        int[] res = new int[k]; int i = 0;
        for (int c = nums.length; c > 0 && i < k; c--)
            if (buckets[c] != null) for (int v : buckets[c]) if (i < k) res[i++] = v;
        return res;
    }
}
```

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = Counter(nums)
        buckets = [[] for _ in range(len(nums) + 1)]
        for value, c in count.items():
            buckets[c].append(value)
        res = []
        for c in range(len(nums), 0, -1):
            res.extend(buckets[c])
            if len(res) >= k:
                return res[:k]
        return res
```

```cpp
class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        for (int x : nums) count[x]++;
        vector<vector<int>> buckets(nums.size() + 1);           // buckets[c] = values seen c times
        for (auto& [value, c] : count) buckets[c].push_back(value);
        vector<int> res;
        for (int c = nums.size(); c > 0 && (int)res.size() < k; c--)
            for (int v : buckets[c]) if ((int)res.size() < k) res.push_back(v);
        return res;
    }
};
```

### Dry run — `nums = [4, 4, 4, 6, 6, 9]`, `k = 2`
| step | state |
|------|-------|
| counts | {4: 3, 6: 2, 9: 1} |
| buckets | [1] = [9], [2] = [6], [3] = [4] |
| c = 6, 5, 4 | empty |
| c = 3 | res = [4] |
| c = 2 | res = [4, 6] → have k → **[4, 6]** |

### Complexity
- **Time:** O(n)
- **Space:** O(n)

## Explain
Approach 3 meets the follow-up with O(n) time. Approach 2 (the heap) is the more general tool: it works on **streams** and when the values you rank by aren't small integers. Mention both. Quickselect is another O(n)-on-average option.
