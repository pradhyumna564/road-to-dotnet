# 787. Cheapest Flights Within K Stops
note: Bellman-Ford limited to k + 1 rounds; relax from a copy of last round's prices so each round adds at most one flight.

## Problem
Given flights with prices, find the cheapest price from src to dst using at most k stops (k + 1 flights). Return −1 if no such route exists.

## Hint 1
Plain Dijkstra ignores the stop limit — a cheap route with too many stops can hide a valid one.

## Hint 2
Bellman-Ford's i-th round finds the cheapest paths using at most i edges. You need at most k + 1 edges.

## Hint 3
Run k + 1 rounds. In each, start from a copy of the previous prices and relax every flight using the OLD prices, so a single round can't chain two flights.

## Starter
```csharp
public class Solution {
    public int FindCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        
    }
}
```

```java
class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        
    }
}
```

```python
class Solution:
    def findCheapestPrice(self, n: int, flights: List[List[int]], src: int, dst: int, k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int FindCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        var price = Enumerable.Repeat(int.MaxValue, n).ToArray();
        price[src] = 0;
        for (int round = 0; round <= k; round++) {
            var next = (int[])price.Clone();
            foreach (var f in flights)
                if (price[f[0]] != int.MaxValue && price[f[0]] + f[2] < next[f[1]])
                    next[f[1]] = price[f[0]] + f[2];
            price = next;
        }
        return price[dst] == int.MaxValue ? -1 : price[dst];
    }
}
```

```java
class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        int[] price = new int[n];
        Arrays.fill(price, Integer.MAX_VALUE);
        price[src] = 0;
        for (int round = 0; round <= k; round++) {
            int[] next = price.clone();
            for (int[] f : flights)
                if (price[f[0]] != Integer.MAX_VALUE && price[f[0]] + f[2] < next[f[1]])
                    next[f[1]] = price[f[0]] + f[2];
            price = next;
        }
        return price[dst] == Integer.MAX_VALUE ? -1 : price[dst];
    }
}
```

```python
class Solution:
    def findCheapestPrice(self, n: int, flights: List[List[int]], src: int, dst: int, k: int) -> int:
        price = [float("inf")] * n
        price[src] = 0
        for _ in range(k + 1):
            nxt = price[:]  # relax from last round's prices only
            for u, v, w in flights:
                if price[u] + w < nxt[v]:
                    nxt[v] = price[u] + w
            price = nxt
        return -1 if price[dst] == float("inf") else price[dst]
```

```cpp
class Solution {
public:
    int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
        vector<int> price(n, INT_MAX);
        price[src] = 0;
        for (int round = 0; round <= k; round++) {    // Bellman-Ford, k+1 edges at most
            vector<int> next = price;                 // read last round, write this one
            for (auto& f : flights)
                if (price[f[0]] != INT_MAX && price[f[0]] + f[2] < next[f[1]])
                    next[f[1]] = price[f[0]] + f[2];
            price = next;
        }
        return price[dst] == INT_MAX ? -1 : price[dst];
    }
};
```

## Explain
**Time** O(k · E), **space** O(n).
