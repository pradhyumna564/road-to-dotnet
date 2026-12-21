# 127. Word Ladder
note: BFS over words where neighbours differ by one letter; generate neighbours by trying all 26 letters at each position.

## Problem
Transform beginWord into endWord by changing one letter at a time, where every intermediate word must be in the given list. Return the number of words in the shortest such sequence (including both ends), or 0 if impossible.

## Hint 1
Shortest sequence of single steps → BFS on an implicit graph whose nodes are words.

## Hint 2
Comparing every pair of words is slow. Instead, from a word, try replacing each position with each letter a–z and check membership in a hash set.

## Hint 3
Remove words from the set when you enqueue them so they're never visited twice. Count BFS levels; return the level when you reach endWord.

## Starter
```csharp
public class Solution {
    public int LadderLength(string beginWord, string endWord, IList<string> wordList) {
        
    }
}
```

```java
class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        
    }
}
```

```python
class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        pass
```

```cpp
class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int LadderLength(string beginWord, string endWord, IList<string> wordList) {
        var words = new HashSet<string>(wordList);
        if (!words.Contains(endWord)) return 0;
        var q = new Queue<string>();
        q.Enqueue(beginWord);
        words.Remove(beginWord);
        for (int steps = 1; q.Count > 0; steps++) {
            for (int size = q.Count; size > 0; size--) {
                var w = q.Dequeue().ToCharArray();
                if (new string(w) == endWord) return steps;
                for (int i = 0; i < w.Length; i++) {
                    char orig = w[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        w[i] = ch;
                        var cand = new string(w);
                        if (words.Remove(cand)) q.Enqueue(cand);   // Remove returns true if it was present
                    }
                    w[i] = orig;
                }
            }
        }
        return 0;
    }
}
```

```java
class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> words = new HashSet<>(wordList);
        if (!words.contains(endWord)) return 0;
        Queue<String> q = new ArrayDeque<>();
        q.add(beginWord);
        words.remove(beginWord);
        for (int steps = 1; !q.isEmpty(); steps++) {
            for (int size = q.size(); size > 0; size--) {
                String word = q.poll();
                if (word.equals(endWord)) return steps;
                char[] w = word.toCharArray();
                for (int i = 0; i < w.length; i++) {
                    char orig = w[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        w[i] = ch;
                        String cand = new String(w);
                        if (words.remove(cand)) q.add(cand);
                    }
                    w[i] = orig;
                }
            }
        }
        return 0;
    }
}
```

```python
class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        words = set(wordList)
        if endWord not in words:
            return 0
        q, steps = deque([beginWord]), 1
        words.discard(beginWord)
        while q:
            for _ in range(len(q)):
                w = q.popleft()
                if w == endWord:
                    return steps
                for i in range(len(w)):
                    for ch in string.ascii_lowercase:
                        cand = w[:i] + ch + w[i + 1:]
                        if cand in words:
                            words.remove(cand)
                            q.append(cand)
            steps += 1
        return 0
```

```cpp
class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        unordered_set<string> words(wordList.begin(), wordList.end());
        if (!words.count(endWord)) return 0;
        queue<string> q;
        q.push(beginWord);
        words.erase(beginWord);
        for (int steps = 1; !q.empty(); steps++) {
            for (int size = q.size(); size > 0; size--) {
                string word = q.front(); q.pop();
                if (word == endWord) return steps;
                for (size_t i = 0; i < word.size(); i++) {
                    char orig = word[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {   // every one-letter change
                        word[i] = ch;
                        if (words.erase(word)) q.push(word);   // erase = mark visited
                    }
                    word[i] = orig;
                }
            }
        }
        return 0;
    }
};
```

## Explain
**Time** O(N · L · 26) for N words of length L, **space** O(N · L). Bidirectional BFS speeds it up further.
