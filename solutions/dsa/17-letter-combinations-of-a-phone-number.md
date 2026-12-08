# 17. Letter Combinations of a Phone Number
note: Backtrack digit by digit, trying each letter mapped to the current digit.

## Problem
Given a string of digits 2–9, return every letter combination they could stand for on a phone keypad (2 = abc, 3 = def, …).

## Hint 1
Each digit contributes exactly one letter, chosen from its 3 or 4 options.

## Hint 2
Recurse over the digit positions: for position i, loop over the letters of digits[i], append one, recurse to i + 1.

## Hint 3
When i reaches the end, record the string. An empty input should return an empty list, not [""].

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

## Solution
```csharp
public class Solution {
    private static readonly string[] Keys = { "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz" };

    public IList<string> LetterCombinations(string digits) {
        var res = new List<string>();
        if (digits.Length == 0) return res;
        var sb = new StringBuilder();
        void Go(int i) {
            if (i == digits.Length) { res.Add(sb.ToString()); return; }
            foreach (var ch in Keys[digits[i] - '0']) {
                sb.Append(ch);
                Go(i + 1);
                sb.Length--;
            }
        }
        Go(0);
        return res;
    }
}
```

```java
class Solution {
    private static final String[] KEYS = { "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz" };

    public List<String> letterCombinations(String digits) {
        List<String> res = new ArrayList<>();
        if (digits.isEmpty()) return res;
        go(digits, 0, new StringBuilder(), res);
        return res;
    }

    private void go(String digits, int i, StringBuilder sb, List<String> res) {
        if (i == digits.length()) { res.add(sb.toString()); return; }
        for (char ch : KEYS[digits.charAt(i) - '0'].toCharArray()) {
            sb.append(ch);
            go(digits, i + 1, sb, res);
            sb.setLength(sb.length() - 1);
        }
    }
}
```

```python
class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        if not digits:
            return []
        keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
        res = []
        def go(i, cur):
            if i == len(digits):
                res.append(cur)
                return
            for ch in keys[digits[i]]:
                go(i + 1, cur + ch)
        go(0, "")
        return res
```

## Explain
**Time** O(4ⁿ · n), **space** O(n) recursion besides the output.
