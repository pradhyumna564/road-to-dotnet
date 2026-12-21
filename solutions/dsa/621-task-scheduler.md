# 621. Task Scheduler
note: The most frequent task forces (maxCount − 1) blocks of length n + 1, plus one slot for each task tied for the max; the answer is max(that, number of tasks).
tags: Array, Hash Table, Greedy, Sorting, Heap (Priority Queue), Counting

## Problem
A CPU must run a list of tasks, each labelled with a letter A–Z. Each task takes one time unit. Two runs of the **same** task must be separated by at least `n` units, during which the CPU runs other tasks or sits idle. Tasks can be done in any order. Return the minimum total number of time units needed.

## Examples
**Example 1**
```text
Input:  tasks = ["A","A","A","B","B","B"], n = 2
Output: 8
```
A B idle A B idle A B.

**Example 2**
```text
Input:  tasks = ["A","C","A","B","D","B"], n = 1
Output: 6
```
A B A B C D — no idle time is needed.

**Example 3**
```text
Input:  tasks = ["A","A","A","B","B","B"], n = 3
Output: 10
```
A B idle idle A B idle idle A B.

## Constraints
- 1 ≤ tasks.length ≤ 10^4
- Tasks are uppercase letters; 0 ≤ n ≤ 100.

## Hint 1
Only the counts per letter matter. Which letter makes idle time unavoidable?

## Hint 2
Simulate: at each step, run the available task with the most remaining copies (a max-heap), and park tasks that are cooling down until their cooldown ends.

## Hint 3
Or count directly: with the most frequent count `m` and `t` letters tied at that count, the schedule needs at least `(m − 1)·(n + 1) + t` slots, and never fewer than `tasks.length`.

## Starter
```csharp
public class Solution {
    public int LeastInterval(char[] tasks, int n) {
        
    }
}
```

```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        
    }
}
```

```python
class Solution:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {

    }
};
```

## Tests
- `Solution().leastInterval(list("AAABBB"), 2)` => `8`
- `Solution().leastInterval(list("ACABDB"), 1)` => `6`
- `Solution().leastInterval(list("AAABBB"), 3)` => `10`
- `Solution().leastInterval(["A"], 5)` => `1`
- `Solution().leastInterval(list("AAAAAABCDEFG"), 2)` => `16`
- `Solution().leastInterval(list("AABBCC"), 0)` => `6`

## Understanding
The output is a **count** of time units, not the schedule. Picture the most frequent task A appearing m times: it splits the timeline into m − 1 gaps of length n that other tasks fill. If there are enough other tasks to fill every gap, there's no idle time at all and the answer is simply the number of tasks.

## Approach 1: Simulate with a max-heap and a cooldown queue
### Algorithm
1. Max-heap of remaining counts; a queue of `(count, readyTime)` for tasks cooling down.
2. Each time unit: move tasks whose `readyTime` has arrived back into the heap. If the heap isn't empty, run the top: decrement its count and, if copies remain, queue it with `readyTime = time + n + 1`.
3. Stop when both are empty. (Jump time forward when only the queue has tasks.)

```csharp
public class Solution {
    public int LeastInterval(char[] tasks, int n) {
        var cnt = new int[26];
        foreach (char t in tasks) cnt[t - 'A']++;
        var heap = new PriorityQueue<int, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
        foreach (int c in cnt) if (c > 0) heap.Enqueue(c, c);
        var cool = new Queue<(int count, int ready)>();
        int time = 0;
        while (heap.Count > 0 || cool.Count > 0) {
            if (heap.Count == 0) time = Math.Max(time, cool.Peek().ready);
            while (cool.Count > 0 && cool.Peek().ready <= time) {
                int c = cool.Dequeue().count;
                heap.Enqueue(c, c);
            }
            int left = heap.Dequeue() - 1;
            if (left > 0) cool.Enqueue((left, time + n + 1));
            time++;
        }
        return time;
    }
}
```

```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] cnt = new int[26];
        for (char t : tasks) cnt[t - 'A']++;
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
        for (int c : cnt) if (c > 0) heap.offer(c);
        Deque<int[]> cool = new ArrayDeque<>();
        int time = 0;
        while (!heap.isEmpty() || !cool.isEmpty()) {
            if (heap.isEmpty()) time = Math.max(time, cool.peek()[1]);
            while (!cool.isEmpty() && cool.peek()[1] <= time) heap.offer(cool.poll()[0]);
            int left = heap.poll() - 1;
            if (left > 0) cool.add(new int[]{left, time + n + 1});
            time++;
        }
        return time;
    }
}
```

```python
class Solution:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        heap = [-c for c in Counter(tasks).values()]
        heapq.heapify(heap)
        cool, time = deque(), 0
        while heap or cool:
            if not heap:
                time = max(time, cool[0][1])
            while cool and cool[0][1] <= time:
                heapq.heappush(heap, -cool.popleft()[0])
            left = -heapq.heappop(heap) - 1
            if left > 0:
                cool.append((left, time + n + 1))
            time += 1
        return time
```

```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int cnt[26] = {};
        for (char t : tasks) cnt[t - 'A']++;
        priority_queue<int> heap;                  // remaining counts, most first
        for (int c : cnt) if (c > 0) heap.push(c);
        queue<pair<int, int>> cool;                // {remaining, time it may run again}
        int time = 0;
        while (!heap.empty() || !cool.empty()) {
            if (heap.empty()) time = max(time, cool.front().second);   // idle until one is ready
            while (!cool.empty() && cool.front().second <= time) { heap.push(cool.front().first); cool.pop(); }
            int left = heap.top() - 1; heap.pop();
            if (left > 0) cool.push({left, time + n + 1});
            time++;
        }
        return time;
    }
};
```

### Complexity
- **Time:** O(T log 26) = O(T), where T is the total time.
- **Space:** O(26)

## Approach 2: Counting formula
### Algorithm
1. `m` = the highest count; `t` = how many letters have count `m`.
2. Return `max(tasks.length, (m − 1)·(n + 1) + t)`.

```csharp
public class Solution {
    public int LeastInterval(char[] tasks, int n) {
        var cnt = new int[26];
        foreach (char t in tasks) cnt[t - 'A']++;
        int m = cnt.Max(), tied = cnt.Count(c => c == m);
        return Math.Max(tasks.Length, (m - 1) * (n + 1) + tied);
    }
}
```

```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] cnt = new int[26];
        for (char t : tasks) cnt[t - 'A']++;
        int m = 0, tied = 0;
        for (int c : cnt) m = Math.max(m, c);
        for (int c : cnt) if (c == m) tied++;
        return Math.max(tasks.length, (m - 1) * (n + 1) + tied);
    }
}
```

```python
class Solution:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        cnt = Counter(tasks).values()
        m = max(cnt)
        tied = sum(1 for c in cnt if c == m)
        return max(len(tasks), (m - 1) * (n + 1) + tied)
```

```cpp
class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int cnt[26] = {};
        for (char t : tasks) cnt[t - 'A']++;
        int m = *max_element(cnt, cnt + 26), tied = 0;
        for (int c : cnt) if (c == m) tied++;
        return max((int)tasks.size(), (m - 1) * (n + 1) + tied);
    }
};
```

### Dry run — `AAABBB`, n = 2
| quantity | value |
|----------|-------|
| m (max count) | 3 |
| tied letters | 2 (A, B) |
| frame | (3 − 1)·(2 + 1) + 2 = 8 |
| answer | max(6, 8) = **8** |

Frame: `A B _ | A B _ | A B`.

### Complexity
- **Time:** O(T), where T is the number of tasks.
- **Space:** O(26)

## Explain
Start with the heap simulation (it shows the greedy idea: always run the most frequent available task). Then derive the formula from the "frame" built by the most frequent task, and explain the `max` with the task count: once the gaps are full, extra tasks just extend the schedule with no idle slots.
