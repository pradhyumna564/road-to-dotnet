# 49. Group Anagrams
note: Anagrams share a key — the sorted word (or its 26 letter counts); group by that key.

## Problem
Given a list of words, put words that are anagrams of each other into the same group. Groups can come back in any order.

## Hint 1
Two words belong together if they have the same letters. Can you turn a word into a "signature" that is identical for all its anagrams?

## Hint 2
Sorting the letters gives such a signature: "eat", "tea" and "ate" all become "aet".

## Hint 3
Use a dictionary from signature → list of words. Append each word to its bucket and return the buckets.

## Starter
```csharp
public class Solution {
    public IList<IList<string>> GroupAnagrams(string[] strs) {
        
    }
}
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        
    }
}
```

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        pass
```

## Solution
```csharp
public class Solution {
    public IList<IList<string>> GroupAnagrams(string[] strs) {
        var groups = new Dictionary<string, IList<string>>();
        foreach (var s in strs) {
            var chars = s.ToCharArray();
            Array.Sort(chars);
            var key = new string(chars);
            if (!groups.TryGetValue(key, out var list)) groups[key] = list = new List<string>();
            list.Add(s);
        }
        return groups.Values.ToList();
    }
}
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String s : strs) {
            char[] chars = s.toCharArray();
            Arrays.sort(chars);
            groups.computeIfAbsent(new String(chars), k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(groups.values());
    }
}
```

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = defaultdict(list)
        for s in strs:
            groups["".join(sorted(s))].append(s)
        return list(groups.values())
```

## Explain
**Time** O(n · k log k) for n words of length k (sorting each word). Using a 26-count string as the key makes it O(n · k). **Space** O(n · k).
