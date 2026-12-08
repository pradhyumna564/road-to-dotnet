# 621. Task Scheduler
note: The most frequent task sets the frame: (maxCount − 1) × (n + 1) + number of tasks tied for maxCount — or just the task count if that's larger.

## Problem
A CPU runs tasks (letters) one per time unit, and the same letter must wait at least n units before running again. Idle units are allowed. Return the least total time to run all tasks.

## Hint 1
The task that appears most often is the bottleneck. Picture it placed first, then every n + 1 slots.

## Hint 2
That creates maxCount − 1 full "frames" of length n + 1, plus a final partial frame containing every task tied for the top count.

## Hint 3
Answer = max(tasks.Length, (maxCount − 1) · (n + 1) + numberOfTasksWithMaxCount). If other tasks overflow the frames, no idle time is needed at all.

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

## Solution
```csharp
public class Solution {
    public int LeastInterval(char[] tasks, int n) {
        var count = new int[26];
        foreach (var t in tasks) count[t - 'A']++;
        int max = count.Max();
        int tied = count.Count(c => c == max);
        return Math.Max(tasks.Length, (max - 1) * (n + 1) + tied);
    }
}
```

```java
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] count = new int[26];
        for (char t : tasks) count[t - 'A']++;
        int max = 0, tied = 0;
        for (int c : count) max = Math.max(max, c);
        for (int c : count) if (c == max) tied++;
        return Math.max(tasks.length, (max - 1) * (n + 1) + tied);
    }
}
```

```python
class Solution:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        count = Counter(tasks)
        top = max(count.values())
        tied = sum(1 for c in count.values() if c == top)
        return max(len(tasks), (top - 1) * (n + 1) + tied)
```

## Explain
**Time** O(N), **space** O(1) (26 counters). A max-heap simulation also works and is easier to adapt to variants.
