# 383. Ransom Note
note: Count the letters available in the magazine, then spend them on the note — if any count goes negative, the note can't be built.
tags: String, Hash Table, Counting

## Problem
You want to write the string `ransomNote` by cutting letters out of the string `magazine`. Each letter in the magazine can be used **at most once**. Return `true` if the note can be built, otherwise `false`.

## Examples
**Example 1**
```text
Input:  ransomNote = "cab", magazine = "abcd"
Output: true
```

**Example 2**
```text
Input:  ransomNote = "noon", magazine = "onion"
Output: true
```
`onion` has two n's and two o's — exactly what `noon` needs.

**Example 3**
```text
Input:  ransomNote = "aab", magazine = "abb"
Output: false
```
The note needs two a's but the magazine has only one.

## Constraints
- 1 ≤ ransomNote.length, magazine.length ≤ 10^5
- Both strings contain only lowercase English letters.

## Hint 1
The order of letters in the magazine doesn't matter. Only how many of each letter it has matters.

## Hint 2
Count the magazine's letters first.

## Hint 3
Then go through the note and use one letter at a time: decrement its count. If a count would drop below zero, the magazine has run out of that letter.

## Starter
```csharp
public class Solution {
    public bool CanConstruct(string ransomNote, string magazine) {
        
    }
}
```

```java
class Solution {
    public boolean canConstruct(String ransomNote, String magazine) {
        
    }
}
```

```python
class Solution:
    def canConstruct(self, ransomNote: str, magazine: str) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool canConstruct(string ransomNote, string magazine) {

    }
};
```

## Tests
- `Solution().canConstruct("cab", "abcd")` => `True`
- `Solution().canConstruct("noon", "onion")` => `True`
- `Solution().canConstruct("aab", "abb")` => `False`
- `Solution().canConstruct("z", "a")` => `False`
- `Solution().canConstruct("aa", "aab")` => `True`

## Understanding
This is the "is A a sub-multiset of B?" question. It's like *Valid Anagram*, except the magazine may have **extra** letters, so you check for "never below zero" instead of "all zeros".

## Approach 1: Remove letters from a list
### Intuition
Keep the magazine's letters in a list. For each note letter, find it in the list and remove it; if it isn't there, fail.

```csharp
public class Solution {
    public bool CanConstruct(string ransomNote, string magazine) {
        var pool = magazine.ToList();
        foreach (char c in ransomNote)
            if (!pool.Remove(c)) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean canConstruct(String ransomNote, String magazine) {
        List<Character> pool = new ArrayList<>();
        for (char c : magazine.toCharArray()) pool.add(c);
        for (char c : ransomNote.toCharArray())
            if (!pool.remove((Character) c)) return false;
        return true;
    }
}
```

```python
class Solution:
    def canConstruct(self, ransomNote: str, magazine: str) -> bool:
        pool = list(magazine)
        for c in ransomNote:
            if c not in pool:
                return False
            pool.remove(c)
        return True
```

```cpp
class Solution {
public:
    bool canConstruct(string ransomNote, string magazine) {
        string pool = magazine;
        for (char c : ransomNote) {
            size_t pos = pool.find(c);
            if (pos == string::npos) return false;
            pool.erase(pos, 1);                       // use this letter up
        }
        return true;
    }
};
```

### Complexity
- **Time:** O(n · m) — each removal searches the list and shifts it.
- **Space:** O(m)

## Approach 2: Count, then spend
### Intuition
Swap the list for 26 counters. Fill them from the magazine, then decrement for each letter of the note. A negative counter means the magazine ran out of that letter.

### Algorithm
1. If the note is longer than the magazine, return `false` (a quick exit).
2. `count[c]++` for every magazine letter.
3. For every note letter: `count[c]--`; if it drops below 0, return `false`.
4. Return `true`.

```csharp
public class Solution {
    public bool CanConstruct(string ransomNote, string magazine) {
        if (ransomNote.Length > magazine.Length) return false;
        var count = new int[26];
        foreach (char c in magazine) count[c - 'a']++;
        foreach (char c in ransomNote)
            if (--count[c - 'a'] < 0) return false;
        return true;
    }
}
```

```java
class Solution {
    public boolean canConstruct(String ransomNote, String magazine) {
        if (ransomNote.length() > magazine.length()) return false;
        int[] count = new int[26];
        for (char c : magazine.toCharArray()) count[c - 'a']++;
        for (char c : ransomNote.toCharArray())
            if (--count[c - 'a'] < 0) return false;
        return true;
    }
}
```

```python
class Solution:
    def canConstruct(self, ransomNote: str, magazine: str) -> bool:
        if len(ransomNote) > len(magazine):
            return False
        count = [0] * 26
        for c in magazine:
            count[ord(c) - 97] += 1
        for c in ransomNote:
            count[ord(c) - 97] -= 1
            if count[ord(c) - 97] < 0:
                return False
        return True
```

```cpp
class Solution {
public:
    bool canConstruct(string ransomNote, string magazine) {
        if (ransomNote.size() > magazine.size()) return false;
        int count[26] = {};
        for (char c : magazine) count[c - 'a']++;
        for (char c : ransomNote)
            if (--count[c - 'a'] < 0) return false;
        return true;
    }
};
```

### Dry run — `ransomNote = "aab"`, `magazine = "abb"`
| step | a | b | action |
|------|---|---|--------|
| magazine counted | 1 | 2 | |
| note 'a' | 0 | 2 | ok |
| note 'a' | −1 | 2 | below zero → **false** |

### Complexity
- **Time:** O(n + m)
- **Space:** O(1) — 26 counters.

## Explain
Approach 2 is optimal. In Python, `not (Counter(ransomNote) - Counter(magazine))` does the same in one line (counter subtraction drops non-positive counts). The "count supply, then spend demand" shape shows up again in sliding-window problems like *Permutation in String*.
