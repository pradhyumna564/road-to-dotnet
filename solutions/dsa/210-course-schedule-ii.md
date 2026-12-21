# 210. Course Schedule II
note: Same Kahn's topological sort as Course Schedule, but record the order courses are taken.

## Problem
Same setup as Course Schedule, but return one valid order in which to take every course, or an empty array if it's impossible.

## Hint 1
A valid order is a topological ordering of the prerequisite graph.

## Hint 2
Kahn's algorithm produces one naturally: the order in which courses leave the queue.

## Hint 3
If the resulting list is shorter than numCourses, there was a cycle — return an empty array.

## Starter
```csharp
public class Solution {
    public int[] FindOrder(int numCourses, int[][] prerequisites) {
        
    }
}
```

```java
class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        
    }
}
```

```python
class Solution:
    def findOrder(self, numCourses: int, prerequisites: List[List[int]]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int[] FindOrder(int numCourses, int[][] prerequisites) {
        var next = new List<int>[numCourses];
        var indeg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) next[i] = new List<int>();
        foreach (var p in prerequisites) { next[p[1]].Add(p[0]); indeg[p[0]]++; }
        var q = new Queue<int>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.Enqueue(i);
        var order = new List<int>();
        while (q.Count > 0) {
            int c = q.Dequeue();
            order.Add(c);
            foreach (var n in next[c]) if (--indeg[n] == 0) q.Enqueue(n);
        }
        return order.Count == numCourses ? order.ToArray() : Array.Empty<int>();
    }
}
```

```java
class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> next = new ArrayList<>();
        int[] indeg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) next.add(new ArrayList<>());
        for (int[] p : prerequisites) { next.get(p[1]).add(p[0]); indeg[p[0]]++; }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.add(i);
        int[] order = new int[numCourses];
        int k = 0;
        while (!q.isEmpty()) {
            int c = q.poll();
            order[k++] = c;
            for (int n : next.get(c)) if (--indeg[n] == 0) q.add(n);
        }
        return k == numCourses ? order : new int[0];
    }
}
```

```python
class Solution:
    def findOrder(self, numCourses: int, prerequisites: List[List[int]]) -> List[int]:
        nxt = [[] for _ in range(numCourses)]
        indeg = [0] * numCourses
        for a, b in prerequisites:
            nxt[b].append(a)
            indeg[a] += 1
        q = deque(i for i in range(numCourses) if indeg[i] == 0)
        order = []
        while q:
            c = q.popleft()
            order.append(c)
            for n in nxt[c]:
                indeg[n] -= 1
                if indeg[n] == 0:
                    q.append(n)
        return order if len(order) == numCourses else []
```

```cpp
class Solution {
public:
    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> next(numCourses);
        vector<int> indeg(numCourses, 0);
        for (auto& p : prerequisites) { next[p[1]].push_back(p[0]); indeg[p[0]]++; }
        queue<int> q;
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.push(i);
        vector<int> order;
        while (!q.empty()) {
            int c = q.front(); q.pop();
            order.push_back(c);
            for (int n : next[c]) if (--indeg[n] == 0) q.push(n);
        }
        return (int)order.size() == numCourses ? order : vector<int>{};
    }
};
```

## Explain
**Time** O(V + E), **space** O(V + E).
