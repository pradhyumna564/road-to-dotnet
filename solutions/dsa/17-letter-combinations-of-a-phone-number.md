# 17. Letter Combinations of a Phone Number
note: One recursion level per digit; at each level try every letter on that key, recurse to the next digit, then remove the letter. Empty input → empty list.
tags: Hash Table, String, Backtracking

## Problem
On a phone keypad, digits 2–9 map to letters: 2 → abc, 3 → def, 4 → ghi, 5 → jkl, 6 → mno, 7 → pqrs, 8 → tuv, 9 → wxyz. Given a string of digits, return every letter string it could spell (one letter per digit), in any order. If the input is empty, return an empty list.

## Examples
**Example 1**
```text
Input:  digits = "23"
Output: ["ad","ae","af","bd","be","bf","cd","ce","cf"]
```

**Example 2**
```text
Input:  digits = ""
Output: []
```

**Example 3**
```text
Input:  digits = "2"
Output: ["a","b","c"]
```

## Constraints
- 0 ≤ digits.length ≤ 4
- Each digit is between 2 and 9.

## Hint 1
It's a Cartesian product: one choice from each key's letters.

## Hint 2
You can build it iteratively: start with `[""]` and, for each digit, extend every partial string with each of its letters.

## Hint 3
Or backtrack: position `i` of the answer comes from `digits[i]`; try each letter, recurse on `i + 1`, and record when `i == digits.length`.

## Starter
```csharp
public class Solution {
    public IList<string> LetterCombinations(string digits) {
        
    }
}
```

```java
class Solution {
    public List<String> letterCombinations(String digits) {
        
    }
}
```

```python
class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        pass
```

```cpp
class Solution {
public:
    vector<string> letterCombinations(string digits) {

    }
};
```

## Tests
- `sorted(Solution().letterCombinations("23"))` => `["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]`
- `Solution().letterCombinations("")` => `[]`
- `sorted(Solution().letterCombinations("2"))` => `["a", "b", "c"]`
- `len(Solution().letterCombinations("79"))` => `16`

## Understanding
The trap is the empty input: the natural recursion records the empty string once, giving `[""]`, but the expected answer is `[]`. The count is the product of key sizes (3 or 4 each), so at most 4⁴ = 256 here.

## Approach 1: Iterative product
```csharp
public class Solution {
    private static readonly string[] Keys = { "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz" };
    public IList<string> LetterCombinations(string digits) {
        if (digits.Length == 0) return new List<string>();
        var res = new List<string> { "" };
        foreach (char d in digits)
            res = res.SelectMany(p => Keys[d - '0'].Select(c => p + c)).ToList();
        return res;
    }
}
```

```java
class Solution {
    private static final String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    public List<String> letterCombinations(String digits) {
        if (digits.isEmpty()) return new ArrayList<>();
        List<String> res = new ArrayList<>(List.of(""));
        for (char d : digits.toCharArray()) {
            List<String> next = new ArrayList<>();
            for (String p : res) for (char c : KEYS[d - '0'].toCharArray()) next.add(p + c);
            res = next;
        }
        return res;
    }
}
```

```python
class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
                "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
        if not digits:
            return []
        res = [""]
        for d in digits:
            res = [p + c for p in res for c in keys[d]]
        return res
```

```cpp
class Solution {
public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};
        vector<string> res{""};
        for (char d : digits) {                    // extend every string by each letter
            vector<string> next;
            for (auto& p : res) for (char c : KEYS[d - '0']) next.push_back(p + c);
            res = next;
        }
        return res;
    }
private:
    const vector<string> KEYS{"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
};
```

### Complexity
- **Time:** O(n · 4ⁿ)
- **Space:** O(n · 4ⁿ) for the intermediate lists

## Approach 2: Backtracking
### Algorithm
1. If `digits` is empty, return `[]`.
2. `dfs(i)`: if `i == n`, record the path. Otherwise for each letter of key `digits[i]`: append, `dfs(i + 1)`, remove.

```csharp
public class Solution {
    private static readonly string[] Keys = { "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz" };
    public IList<string> LetterCombinations(string digits) {
        var res = new List<string>();
        if (digits.Length == 0) return res;
        var sb = new StringBuilder();
        void Dfs(int i) {
            if (i == digits.Length) { res.Add(sb.ToString()); return; }
            foreach (char c in Keys[digits[i] - '0']) {
                sb.Append(c);
                Dfs(i + 1);
                sb.Length--;
            }
        }
        Dfs(0);
        return res;
    }
}
```

```java
class Solution {
    private static final String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    public List<String> letterCombinations(String digits) {
        List<String> res = new ArrayList<>();
        if (digits.isEmpty()) return res;
        dfs(digits, 0, new StringBuilder(), res);
        return res;
    }
    private void dfs(String digits, int i, StringBuilder sb, List<String> res) {
        if (i == digits.length()) { res.add(sb.toString()); return; }
        for (char c : KEYS[digits.charAt(i) - '0'].toCharArray()) {
            sb.append(c);
            dfs(digits, i + 1, sb, res);
            sb.setLength(sb.length() - 1);
        }
    }
}
```

```python
class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
                "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
        if not digits:
            return []
        res, path = [], []

        def dfs(i):
            if i == len(digits):
                res.append("".join(path))
                return
            for c in keys[digits[i]]:
                path.append(c)
                dfs(i + 1)
                path.pop()

        dfs(0)
        return res
```

```cpp
class Solution {
public:
    vector<string> letterCombinations(string digits) {
        vector<string> res;
        if (digits.empty()) return res;
        string cur;
        dfs(digits, 0, cur, res);
        return res;
    }
private:
    const vector<string> KEYS{"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    void dfs(const string& digits, size_t i, string& cur, vector<string>& res) {
        if (i == digits.size()) { res.push_back(cur); return; }
        for (char c : KEYS[digits[i] - '0']) {
            cur.push_back(c);
            dfs(digits, i + 1, cur, res);
            cur.pop_back();
        }
    }
};
```

### Dry run — `"23"`
| i | path | letters tried |
|---|------|---------------|
| 0 | "" | a, b, c |
| 1 | "a" | d, e, f → **ad, ae, af** |
| 1 | "b" | d, e, f → **bd, be, bf** |
| 1 | "c" | d, e, f → **cd, ce, cf** |

### Complexity
- **Time:** O(n · 4ⁿ)
- **Space:** O(n) besides the output

## Explain
Both are fine; the backtracking version is the general template (one level per position, one branch per option). Call out the empty-input case explicitly, since both versions would otherwise return `[""]`.
