# 767. Reorganize String
note: Impossible if some letter appears more than (n+1)/2 times; otherwise always place the most frequent letter that isn't the previous one (max-heap), or fill even indices then odd ones starting with the most frequent.
tags: Hash Table, String, Greedy, Sorting, Heap (Priority Queue), Counting

## Problem
Given a string `s`, rearrange its characters so that **no two adjacent characters are the same**. Return any valid arrangement, or `""` if none exists.

## Examples
**Example 1**
```text
Input:  s = "aab"
Output: "aba"
```

**Example 2**
```text
Input:  s = "aaab"
Output: ""
```
Three a's need at least two separators, but there's only one b.

**Example 3**
```text
Input:  s = "vvvlo"
Output: "vlvov"   (any valid answer)
```

## Constraints
- 1 ≤ s.length ≤ 500
- `s` has lowercase English letters.

## Hint 1
When is it impossible? Think about the most frequent letter and how many slots it needs between its copies.

## Hint 2
If the top count is more than `(n + 1) / 2`, return `""`. Otherwise, greedily place the most frequent letter that differs from the last one placed.

## Hint 3
Even simpler: write the most frequent letter into indices 0, 2, 4, …, then continue filling the remaining even indices and then the odd indices with the other letters.

## Starter
```csharp
public class Solution {
    public string ReorganizeString(string s) {
        
    }
}
```

```java
class Solution {
    public String reorganizeString(String s) {
        
    }
}
```

```python
class Solution:
    def reorganizeString(self, s: str) -> str:
        pass
```

```cpp
class Solution {
public:
    string reorganizeString(string s) {

    }
};
```

## Tests
- `(lambda s, r: sorted(r) == sorted(s) and all(a != b for a, b in zip(r, r[1:])))("aab", Solution().reorganizeString("aab"))` => `True`
- `Solution().reorganizeString("aaab")` => `""`
- `(lambda s, r: sorted(r) == sorted(s) and all(a != b for a, b in zip(r, r[1:])))("vvvlo", Solution().reorganizeString("vvvlo"))` => `True`
- `(lambda s, r: sorted(r) == sorted(s) and all(a != b for a, b in zip(r, r[1:])))("aabbcc", Solution().reorganizeString("aabbcc"))` => `True`
- `Solution().reorganizeString("z")` => `"z"`

## Understanding
Many answers can be valid, so the tests check the property: the result is a rearrangement of `s` and no neighbours match. The feasibility condition is exact: if the top count is at most `⌈n / 2⌉`, an arrangement always exists.

## Approach 1: Max-heap, never repeat the previous letter
### Algorithm
1. Count letters; if any count exceeds `(n + 1) / 2`, return `""`.
2. Max-heap by count. Each step: pop the most frequent letter `a`, append it; then push back the letter held from the **previous** step (if it still has copies), and hold `a` with its count minus one.

```csharp
public class Solution {
    public string ReorganizeString(string s) {
        var cnt = new int[26];
        foreach (char c in s) cnt[c - 'a']++;
        if (cnt.Max() > (s.Length + 1) / 2) return "";
        var pq = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
        for (int i = 0; i < 26; i++) if (cnt[i] > 0) pq.Enqueue(i, cnt[i]);
        var sb = new StringBuilder();
        int held = -1;
        while (pq.Count > 0) {
            int c = pq.Dequeue();
            sb.Append((char)('a' + c));
            cnt[c]--;
            if (held >= 0 && cnt[held] > 0) pq.Enqueue(held, cnt[held]);
            held = c;
        }
        return sb.ToString();
    }
}
```

```java
class Solution {
    public String reorganizeString(String s) {
        int[] cnt = new int[26];
        for (char c : s.toCharArray()) cnt[c - 'a']++;
        int max = 0;
        for (int c : cnt) max = Math.max(max, c);
        if (max > (s.length() + 1) / 2) return "";
        PriorityQueue<Integer> pq = new PriorityQueue<>((a, b) -> Integer.compare(cnt[b], cnt[a]));
        for (int i = 0; i < 26; i++) if (cnt[i] > 0) pq.offer(i);
        StringBuilder sb = new StringBuilder();
        int held = -1;
        while (!pq.isEmpty()) {
            int c = pq.poll();
            sb.append((char) ('a' + c));
            cnt[c]--;
            if (held >= 0 && cnt[held] > 0) pq.offer(held);
            held = c;
        }
        return sb.toString();
    }
}
```

```python
class Solution:
    def reorganizeString(self, s: str) -> str:
        cnt = Counter(s)
        if max(cnt.values()) > (len(s) + 1) // 2:
            return ""
        heap = [(-c, ch) for ch, c in cnt.items()]
        heapq.heapify(heap)
        out, held = [], None
        while heap:
            c, ch = heapq.heappop(heap)
            out.append(ch)
            if held and held[0] < 0:
                heapq.heappush(heap, held)
            held = (c + 1, ch)                   # one fewer copy (counts are negated)
        return "".join(out)
```

```cpp
class Solution {
public:
    string reorganizeString(string s) {
        int cnt[26] = {};
        for (char c : s) cnt[c - 'a']++;
        if (*max_element(cnt, cnt + 26) > ((int)s.size() + 1) / 2) return "";
        auto fewer = [&](int a, int b) { return cnt[a] < cnt[b]; };
        priority_queue<int, vector<int>, decltype(fewer)> pq(fewer);   // letters, most left first
        for (int i = 0; i < 26; i++) if (cnt[i] > 0) pq.push(i);
        string out;
        int held = -1;                             // the letter just used sits out one turn
        while (!pq.empty()) {
            int c = pq.top(); pq.pop();
            out += (char)('a' + c);
            cnt[c]--;
            if (held >= 0 && cnt[held] > 0) pq.push(held);
            held = c;
        }
        return out;
    }
};
```

### Complexity
- **Time:** O(n log 26) = O(n)
- **Space:** O(26)

## Approach 2: Fill even indices, then odd ones
### Algorithm
1. Count letters; if the top count exceeds `(n + 1) / 2`, return `""`.
2. Place the most frequent letter at indices 0, 2, 4, …
3. Place every other letter, continuing at the next even index; when the even indices run out, wrap to 1, 3, 5, …

```csharp
public class Solution {
    public string ReorganizeString(string s) {
        int n = s.Length;
        var cnt = new int[26];
        foreach (char c in s) cnt[c - 'a']++;
        int top = 0;
        for (int i = 1; i < 26; i++) if (cnt[i] > cnt[top]) top = i;
        if (cnt[top] > (n + 1) / 2) return "";
        var res = new char[n];
        int idx = 0;
        void Place(int letter) {
            while (cnt[letter] > 0) {
                if (idx >= n) idx = 1;
                res[idx] = (char)('a' + letter);
                idx += 2;
                cnt[letter]--;
            }
        }
        Place(top);
        for (int i = 0; i < 26; i++) Place(i);
        return new string(res);
    }
}
```

```java
class Solution {
    public String reorganizeString(String s) {
        int n = s.length();
        int[] cnt = new int[26];
        for (char c : s.toCharArray()) cnt[c - 'a']++;
        int top = 0;
        for (int i = 1; i < 26; i++) if (cnt[i] > cnt[top]) top = i;
        if (cnt[top] > (n + 1) / 2) return "";
        char[] res = new char[n];
        int idx = 0;
        int[] order = new int[27];
        order[0] = top;
        for (int i = 0; i < 26; i++) order[i + 1] = i;
        for (int letter : order) {
            while (cnt[letter] > 0) {
                if (idx >= n) idx = 1;
                res[idx] = (char) ('a' + letter);
                idx += 2;
                cnt[letter]--;
            }
        }
        return new String(res);
    }
}
```

```python
class Solution:
    def reorganizeString(self, s: str) -> str:
        n, cnt = len(s), Counter(s)
        top = max(cnt, key=cnt.get)
        if cnt[top] > (n + 1) // 2:
            return ""
        res, idx = [""] * n, 0
        for ch in [top] + [c for c in cnt if c != top]:
            for _ in range(cnt[ch]):
                if idx >= n:
                    idx = 1
                res[idx] = ch
                idx += 2
        return "".join(res)
```

```cpp
class Solution {
public:
    string reorganizeString(string s) {
        int n = s.size();
        int cnt[26] = {};
        for (char c : s) cnt[c - 'a']++;
        int top = max_element(cnt, cnt + 26) - cnt;
        if (cnt[top] > (n + 1) / 2) return "";
        string res(n, ' ');
        int idx = 0;
        vector<int> order{top};                    // most common letter first
        for (int i = 0; i < 26; i++) order.push_back(i);
        for (int letter : order) {
            while (cnt[letter] > 0) {
                if (idx >= n) idx = 1;             // even slots full: switch to odd
                res[idx] = (char)('a' + letter);
                idx += 2;
                cnt[letter]--;
            }
        }
        return res;
    }
};
```

### Dry run — `"vvvlo"` (n = 5)
| letter | indices filled | result so far |
|--------|----------------|---------------|
| v ×3 | 0, 2, 4 | v _ v _ v |
| l ×1 | (even full → wrap) 1 | v l v _ v |
| o ×1 | 3 | **v l v o v** |

### Complexity
- **Time:** O(n)
- **Space:** O(n) for the result

## Explain
Lead with the impossibility condition: it's the key insight. The heap version is the general greedy (it extends to "at least k apart"); the even/odd fill is a neat O(n) trick that works because the most frequent letter goes first, so its copies can never end up adjacent.
