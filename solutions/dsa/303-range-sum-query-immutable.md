# 303. Range Sum Query - Immutable
note: Build prefix[i] = sum of the first i numbers once in the constructor; every query is prefix[right + 1] − prefix[left].
tags: Array, Design, Prefix Sum

## Problem
Design a class `NumArray` that is built from an integer array `nums` and then answers many questions of the form "what is the sum of `nums[left..right]`, inclusive?".

- `NumArray(int[] nums)` sets up the object.
- `int sumRange(int left, int right)` returns `nums[left] + … + nums[right]`.

The array never changes after construction.

## Examples
**Example 1**
```text
Input:  NumArray([4, -2, 7, 1, -5])
        sumRange(0, 2)  → 9      (4 − 2 + 7)
        sumRange(2, 4)  → 3      (7 + 1 − 5)
        sumRange(1, 1)  → -2
```

## Constraints
- 1 ≤ nums.length ≤ 10^4
- -10^5 ≤ nums[i] ≤ 10^5
- 0 ≤ left ≤ right < nums.length
- At most 10^4 calls to `sumRange`.

## Hint 1
Summing the range inside every call is O(n) per query. With 10^4 queries, how much repeated work is that?

## Hint 2
Spend O(n) once in the constructor so that each query is O(1).

## Hint 3
Store `prefix[i]` = sum of the first `i` elements (so `prefix[0] = 0`). Then the sum of `left..right` = `prefix[right + 1] − prefix[left]`.

## Starter
```csharp
public class NumArray {

    public NumArray(int[] nums) {
        
    }

    public int SumRange(int left, int right) {
        
    }
}
```

```java
class NumArray {

    public NumArray(int[] nums) {
        
    }

    public int sumRange(int left, int right) {
        
    }
}
```

```python
class NumArray:
    def __init__(self, nums: List[int]):
        pass

    def sumRange(self, left: int, right: int) -> int:
        pass
```

```cpp
class NumArray {
public:
    NumArray(vector<int>& nums) {

    }
    int sumRange(int left, int right) {

    }
};
```

## Tests
- `NumArray([4, -2, 7, 1, -5]).sumRange(0, 2)` => `9`
- `NumArray([4, -2, 7, 1, -5]).sumRange(2, 4)` => `3`
- `NumArray([4, -2, 7, 1, -5]).sumRange(1, 1)` => `-2`
- `NumArray([4, -2, 7, 1, -5]).sumRange(0, 4)` => `5`
- `NumArray([10]).sumRange(0, 0)` => `10`

## Understanding
This is a **design** question: you choose where to do the work. Doing it per query is simple but slow when there are many queries. Doing it up front costs O(n) memory and makes every query instant. The n + 1 sized prefix array is what removes the `left == 0` special case.

## Approach 1: Sum on every query
```csharp
public class NumArray {
    private readonly int[] nums;
    public NumArray(int[] nums) { this.nums = nums; }
    public int SumRange(int left, int right) {
        int s = 0;
        for (int i = left; i <= right; i++) s += nums[i];
        return s;
    }
}
```

```java
class NumArray {
    private final int[] nums;
    public NumArray(int[] nums) { this.nums = nums; }
    public int sumRange(int left, int right) {
        int s = 0;
        for (int i = left; i <= right; i++) s += nums[i];
        return s;
    }
}
```

```python
class NumArray:
    def __init__(self, nums: List[int]):
        self.nums = nums

    def sumRange(self, left: int, right: int) -> int:
        return sum(self.nums[left:right + 1])
```

```cpp
class NumArray {
    vector<int> nums;
public:
    NumArray(vector<int>& nums) : nums(nums) {}
    int sumRange(int left, int right) {
        int s = 0;
        for (int i = left; i <= right; i++) s += nums[i];
        return s;
    }
};
```

### Complexity
- **Time:** O(1) to build, O(n) per query.
- **Space:** O(1) extra.

## Approach 2: Prefix sums
### Intuition
`prefix[i]` holds the sum of `nums[0..i−1]`. The sum of `nums[left..right]` is "everything up to right" minus "everything before left".

### Algorithm
1. Constructor: `prefix = new int[n + 1]`; `prefix[i + 1] = prefix[i] + nums[i]`.
2. `sumRange(l, r)` returns `prefix[r + 1] − prefix[l]`.

```csharp
public class NumArray {
    private readonly int[] prefix;
    public NumArray(int[] nums) {
        prefix = new int[nums.Length + 1];
        for (int i = 0; i < nums.Length; i++) prefix[i + 1] = prefix[i] + nums[i];
    }
    public int SumRange(int left, int right) => prefix[right + 1] - prefix[left];
}
```

```java
class NumArray {
    private final int[] prefix;
    public NumArray(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
    }
    public int sumRange(int left, int right) { return prefix[right + 1] - prefix[left]; }
}
```

```python
class NumArray:
    def __init__(self, nums: List[int]):
        self.prefix = [0]
        for x in nums:
            self.prefix.append(self.prefix[-1] + x)

    def sumRange(self, left: int, right: int) -> int:
        return self.prefix[right + 1] - self.prefix[left]
```

```cpp
class NumArray {
    vector<int> prefix;                        // prefix[i] = sum of the first i numbers
public:
    NumArray(vector<int>& nums) : prefix(nums.size() + 1, 0) {
        for (size_t i = 0; i < nums.size(); i++) prefix[i + 1] = prefix[i] + nums[i];
    }
    int sumRange(int left, int right) { return prefix[right + 1] - prefix[left]; }
};
```

### Dry run — `nums = [4, -2, 7, 1, -5]`
| i | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| prefix | 0 | 4 | 2 | 9 | 10 | 5 |

`sumRange(2, 4)` = prefix[5] − prefix[2] = 5 − 2 = **3** ✓

### Complexity
- **Time:** O(n) to build, O(1) per query.
- **Space:** O(n)

## Explain
Approach 2 is the intended answer. A typical follow-up: what if `nums` can change (`update(i, val)`)? Then a single change can shift up to n prefix values, so you'd use a **Fenwick tree** (binary indexed tree) or a **segment tree**. Both give O(log n) updates and queries (LeetCode 307).
