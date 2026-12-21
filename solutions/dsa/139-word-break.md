# 139. Word Break
note: ok[i] = the first i characters can be split; ok[i] is true if some ok[j] is true and s[j..i) is a dictionary word.

## Problem
Decide whether a string can be split into a sequence of one or more words from a given dictionary (words may be reused).

## Hint 1
Trying every split recursively repeats the same suffixes many times — memoise or go bottom-up.

## Hint 2
Let ok[i] mean "the prefix of length i can be segmented". ok[0] is true (empty prefix).

## Hint 3
ok[i] is true if there's a j < i with ok[j] true and s[j:i] in the word set. Return ok[n].

## Starter
```csharp
public class Solution {
    public bool WordBreak(string s, IList<string> wordDict) {
        
    }
}
```

```java
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        
    }
}
```

```python
class Solution:
    def wordBreak(self, s: str, wordDict: List[str]) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool WordBreak(string s, IList<string> wordDict) {
        var words = new HashSet<string>(wordDict);
        var ok = new bool[s.Length + 1];
        ok[0] = true;
        for (int i = 1; i <= s.Length; i++)
            for (int j = 0; j < i && !ok[i]; j++)
                ok[i] = ok[j] && words.Contains(s.Substring(j, i - j));
        return ok[s.Length];
    }
}
```

```java
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> words = new HashSet<>(wordDict);
        boolean[] ok = new boolean[s.length() + 1];
        ok[0] = true;
        for (int i = 1; i <= s.length(); i++)
            for (int j = 0; j < i && !ok[i]; j++)
                ok[i] = ok[j] && words.contains(s.substring(j, i));
        return ok[s.length()];
    }
}
```

```python
class Solution:
    def wordBreak(self, s: str, wordDict: List[str]) -> bool:
        words = set(wordDict)
        ok = [True] + [False] * len(s)
        for i in range(1, len(s) + 1):
            ok[i] = any(ok[j] and s[j:i] in words for j in range(i))
        return ok[len(s)]
```

```cpp
class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        unordered_set<string> words(wordDict.begin(), wordDict.end());
        int n = s.size();
        vector<bool> ok(n + 1, false);             // ok[i]: the first i letters can be split
        ok[0] = true;
        for (int i = 1; i <= n; i++)
            for (int j = 0; j < i && !ok[i]; j++)
                ok[i] = ok[j] && words.count(s.substr(j, i - j));
        return ok[n];
    }
};
```

## Explain
**Time** O(n² · L) with substring hashing (L = substring length), **space** O(n). Only checking j where i − j ≤ longest word length speeds it up.
