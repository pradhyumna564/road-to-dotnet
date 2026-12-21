# 763. Partition Labels
note: Record each letter's last index; extend the current part's end to cover every letter in it, cut when i reaches the end.

## Problem
Split a string into as many parts as possible so that each letter appears in at most one part. Return the part sizes.

## Hint 1
A part that contains letter x must reach at least to the last occurrence of x.

## Hint 2
Precompute last[c] for every letter.

## Hint 3
Scan with end = max(end, last[s[i]]). When i == end, the current part can close: record its size and start a new one.

## Starter
```csharp
public class Solution {
    public IList<int> PartitionLabels(string s) {
        
    }
}
```

```java
class Solution {
    public List<Integer> partitionLabels(String s) {
        
    }
}
```

```python
class Solution:
    def partitionLabels(self, s: str) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> partitionLabels(string s) {

    }
};
```

## Solution
```csharp
public class Solution {
    public IList<int> PartitionLabels(string s) {
        var last = new int[26];
        for (int i = 0; i < s.Length; i++) last[s[i] - 'a'] = i;
        var res = new List<int>();
        int start = 0, end = 0;
        for (int i = 0; i < s.Length; i++) {
            end = Math.Max(end, last[s[i] - 'a']);
            if (i == end) { res.Add(end - start + 1); start = i + 1; }
        }
        return res;
    }
}
```

```java
class Solution {
    public List<Integer> partitionLabels(String s) {
        int[] last = new int[26];
        for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
        List<Integer> res = new ArrayList<>();
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            end = Math.max(end, last[s.charAt(i) - 'a']);
            if (i == end) { res.add(end - start + 1); start = i + 1; }
        }
        return res;
    }
}
```

```python
class Solution:
    def partitionLabels(self, s: str) -> List[int]:
        last = {c: i for i, c in enumerate(s)}
        res, start, end = [], 0, 0
        for i, c in enumerate(s):
            end = max(end, last[c])
            if i == end:
                res.append(end - start + 1)
                start = i + 1
        return res
```

```cpp
class Solution {
public:
    vector<int> partitionLabels(string s) {
        int last[26] = {};
        for (int i = 0; i < (int)s.size(); i++) last[s[i] - 'a'] = i;
        vector<int> res;
        int start = 0, end = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            end = max(end, last[s[i] - 'a']);      // the part must reach this letter's last spot
            if (i == end) { res.push_back(end - start + 1); start = i + 1; }
        }
        return res;
    }
};
```

## Explain
**Time** O(n), **space** O(1) (26 letters).
