# 207. Course Schedule
note: Kahn's algorithm: repeatedly take courses with no remaining prerequisites; if some never free up, there's a cycle.

## Problem
There are numCourses courses and pairs [a, b] meaning "take b before a". Decide whether it's possible to finish all of them.

## Hint 1
Model courses as nodes and prerequisites as directed edges b → a. When is finishing impossible?

## Hint 2
Exactly when the graph has a cycle. Topological sort detects that.

## Hint 3
Count incoming edges per course. Start a queue with every course at 0, pop one, "complete" it, and decrement its dependents; add any that reach 0. If you completed all courses, return true.

## Starter
```csharp
public class Solution {
    public bool CanFinish(int numCourses, int[][] prerequisites) {
        
    }
}
```

```java
class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        
    }
}
```

```python
class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        pass
```

```cpp
class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {

    }
};
```

## Solution
```csharp
public class Solution {
    public bool CanFinish(int numCourses, int[][] prerequisites) {
        var next = new List<int>[numCourses];
        var indeg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) next[i] = new List<int>();
        foreach (var p in prerequisites) { next[p[1]].Add(p[0]); indeg[p[0]]++; }
        var q = new Queue<int>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.Enqueue(i);
        int done = 0;
        while (q.Count > 0) {
            int c = q.Dequeue();
            done++;
            foreach (var n in next[c]) if (--indeg[n] == 0) q.Enqueue(n);
        }
        return done == numCourses;
    }
}
```

```java
class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> next = new ArrayList<>();
        int[] indeg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) next.add(new ArrayList<>());
        for (int[] p : prerequisites) { next.get(p[1]).add(p[0]); indeg[p[0]]++; }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.add(i);
        int done = 0;
        while (!q.isEmpty()) {
            int c = q.poll();
            done++;
            for (int n : next.get(c)) if (--indeg[n] == 0) q.add(n);
        }
        return done == numCourses;
    }
}
```

```python
class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        nxt = [[] for _ in range(numCourses)]
        indeg = [0] * numCourses
        for a, b in prerequisites:
            nxt[b].append(a)
            indeg[a] += 1
        q = deque(i for i in range(numCourses) if indeg[i] == 0)
        done = 0
        while q:
            c = q.popleft()
            done += 1
            for n in nxt[c]:
                indeg[n] -= 1
                if indeg[n] == 0:
                    q.append(n)
        return done == numCourses
```

```cpp
class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> next(numCourses);
        vector<int> indeg(numCourses, 0);
        for (auto& p : prerequisites) { next[p[1]].push_back(p[0]); indeg[p[0]]++; }
        queue<int> q;
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.push(i);
        int done = 0;
        while (!q.empty()) {                       // Kahn's algorithm
            int c = q.front(); q.pop();
            done++;
            for (int n : next[c]) if (--indeg[n] == 0) q.push(n);
        }
        return done == numCourses;                 // fewer means a cycle
    }
};
```

## Explain
**Time** O(V + E), **space** O(V + E). DFS with three colours (unvisited / visiting / done) is the other classic approach.
