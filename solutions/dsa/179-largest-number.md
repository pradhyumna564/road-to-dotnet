# 179. Largest Number
note: Sort numbers as strings with the rule "a before b if a+b > b+a", then join (and turn "000" into "0").
tags: Array, String, Greedy, Sorting

## Problem
Given a list of non-negative integers, arrange them so that concatenating them forms the **largest possible number**. Return it as a string, since it can be far larger than any integer type.

## Examples
**Example 1**
```text
Input:  nums = [10,2]
Output: "210"
```

**Example 2**
```text
Input:  nums = [3,30,34,5,9]
Output: "9534330"
```
Note that 3 must come before 30, because "330" > "303".

**Example 3**
```text
Input:  nums = [0,0]
Output: "0"
```
Not "00".

## Constraints
- 1 ≤ nums.length ≤ 100
- 0 ≤ nums[i] ≤ 10^9

## Hint 1
Sorting by numeric value fails (10 before 2 is wrong), and so does plain string order in some cases (`"3"` vs `"30"`).

## Hint 2
Decide the order of just **two** numbers `a` and `b`: which concatenation is larger, `ab` or `ba`?

## Hint 3
Sort the numbers as strings with the comparer "a goes first if a + b > b + a", join them, and if the result starts with `'0'`, return `"0"`.

## Starter
```csharp
public class Solution {
    public string LargestNumber(int[] nums) {
        
    }
}
```

```java
class Solution {
    public String largestNumber(int[] nums) {
        
    }
}
```

```python
class Solution:
    def largestNumber(self, nums: List[int]) -> str:
        pass
```

```cpp
class Solution {
public:
    string largestNumber(vector<int>& nums) {

    }
};
```

## Tests
- `Solution().largestNumber([10, 2])` => `"210"`
- `Solution().largestNumber([3, 30, 34, 5, 9])` => `"9534330"`
- `Solution().largestNumber([0, 0])` => `"0"`
- `Solution().largestNumber([1])` => `"1"`
- `Solution().largestNumber([432, 43243])` => `"43243432"`

## Understanding
It's a sorting problem where the hard part is the **comparer**. The pairwise rule `a + b > b + a` is consistent (transitive), which is what makes sorting with it valid. The all-zeros case is the classic edge.

## Approach 1: Try every order
### Intuition
Generate every permutation, concatenate, and keep the largest (comparing equal-length strings lexicographically). It's correct but O(n!·n), so only for tiny inputs; it's here to check your intuition.

```csharp
public class Solution {
    public string LargestNumber(int[] nums) {
        var s = nums.Select(x => x.ToString()).ToArray();
        string best = null;
        void Permute(int i) {
            if (i == s.Length) {
                var cand = string.Concat(s);
                if (best == null || string.CompareOrdinal(cand, best) > 0) best = cand;
                return;
            }
            for (int j = i; j < s.Length; j++) {
                (s[i], s[j]) = (s[j], s[i]);
                Permute(i + 1);
                (s[i], s[j]) = (s[j], s[i]);
            }
        }
        Permute(0);
        return best[0] == '0' ? "0" : best;
    }
}
```

```java
class Solution {
    private String best;
    public String largestNumber(int[] nums) {
        String[] s = new String[nums.length];
        for (int i = 0; i < nums.length; i++) s[i] = String.valueOf(nums[i]);
        best = null;
        permute(s, 0);
        return best.charAt(0) == '0' ? "0" : best;
    }
    private void permute(String[] s, int i) {
        if (i == s.length) {
            String cand = String.join("", s);
            if (best == null || cand.compareTo(best) > 0) best = cand;
            return;
        }
        for (int j = i; j < s.length; j++) {
            String t = s[i]; s[i] = s[j]; s[j] = t;
            permute(s, i + 1);
            t = s[i]; s[i] = s[j]; s[j] = t;
        }
    }
}
```

```python
class Solution:
    def largestNumber(self, nums: List[int]) -> str:
        best = max(''.join(p) for p in itertools.permutations(map(str, nums)))
        return '0' if best[0] == '0' else best
```

```cpp
class Solution {
public:
    string largestNumber(vector<int>& nums) {
        vector<string> s;
        for (int x : nums) s.push_back(to_string(x));
        sort(s.begin(), s.end());                  // next_permutation walks every order
        string best;
        do {
            string cand;
            for (auto& part : s) cand += part;
            if (cand > best) best = cand;
        } while (next_permutation(s.begin(), s.end()));
        return best[0] == '0' ? "0" : best;
    }
};
```

### Complexity
- **Time:** O(n! · L), where L is the total number of digits.
- **Space:** O(n + L)

## Approach 2: Sort with the concatenation comparer
### Algorithm
1. Convert every number to a string.
2. Sort with `compare(a, b) = (b + a) vs (a + b)` so that `a` comes first when `a + b` is bigger.
3. Join; if the first character is `'0'`, return `"0"`.

```csharp
public class Solution {
    public string LargestNumber(int[] nums) {
        var s = nums.Select(x => x.ToString()).ToArray();
        Array.Sort(s, (a, b) => string.CompareOrdinal(b + a, a + b));
        return s[0] == "0" ? "0" : string.Concat(s);
    }
}
```

```java
class Solution {
    public String largestNumber(int[] nums) {
        String[] s = new String[nums.length];
        for (int i = 0; i < nums.length; i++) s[i] = String.valueOf(nums[i]);
        Arrays.sort(s, (a, b) -> (b + a).compareTo(a + b));
        return s[0].equals("0") ? "0" : String.join("", s);
    }
}
```

```python
class Solution:
    def largestNumber(self, nums: List[int]) -> str:
        s = list(map(str, nums))
        s.sort(key=functools.cmp_to_key(lambda a, b: (a + b < b + a) - (a + b > b + a)))
        return '0' if s[0] == '0' else ''.join(s)
```

```cpp
class Solution {
public:
    string largestNumber(vector<int>& nums) {
        vector<string> s;
        for (int x : nums) s.push_back(to_string(x));
        sort(s.begin(), s.end(), [](const string& a, const string& b) { return a + b > b + a; });
        if (s[0] == "0") return "0";
        string res;
        for (auto& part : s) res += part;
        return res;
    }
};
```

### Dry run — `[3, 30, 34, 5, 9]`
| pair | ab vs ba | order |
|------|----------|-------|
| 3, 30 | "330" > "303" | 3 first |
| 34, 3 | "343" > "334" | 34 first |
| 9, 5 | "95" > "59" | 9 first |

Sorted: 9, 5, 34, 3, 30 → **"9534330"**

### Complexity
- **Time:** O(n log n · L), where each comparison costs O(L) for the string lengths.
- **Space:** O(n · L)

## Explain
Give Approach 2 and justify the comparer: if `ab > ba` then `a` must come before `b` in an optimal answer (an exchange argument), and the relation is transitive, so sorting is valid. Don't forget the all-zero case. Note the comparer uses ordinal string comparison, which is fine because `a + b` and `b + a` have the same length.
