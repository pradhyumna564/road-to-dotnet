# 134. Gas Station
note: If total gas ≥ total cost a start exists; whenever the running tank goes negative, the start must be after this station.

## Problem
Gas stations sit on a circular route; station i gives gas[i] and driving to the next costs cost[i]. Return the station index from which you can drive all the way round with an empty tank at the start, or −1. The answer is unique if it exists.

## Hint 1
If total gas < total cost, no start can work. Otherwise exactly one does.

## Hint 2
Simulate from a candidate start. If the tank drops below 0 at station i, then no station between the start and i can be the start either.

## Hint 3
So reset: start = i + 1 and tank = 0. After one pass, `start` is the answer (when the totals allow it).

## Starter
```csharp
public class Solution {
    public int CanCompleteCircuit(int[] gas, int[] cost) {
        
    }
}
```

```java
class Solution {
    public int canCompleteCircuit(int[] gas, int[] cost) {
        
    }
}
```

```python
class Solution:
    def canCompleteCircuit(self, gas: List[int], cost: List[int]) -> int:
        pass
```

```cpp
class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {

    }
};
```

## Solution
```csharp
public class Solution {
    public int CanCompleteCircuit(int[] gas, int[] cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.Length; i++) {
            total += gas[i] - cost[i];
            tank += gas[i] - cost[i];
            if (tank < 0) { start = i + 1; tank = 0; }
        }
        return total < 0 ? -1 : start;
    }
}
```

```java
class Solution {
    public int canCompleteCircuit(int[] gas, int[] cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            total += gas[i] - cost[i];
            tank += gas[i] - cost[i];
            if (tank < 0) { start = i + 1; tank = 0; }
        }
        return total < 0 ? -1 : start;
    }
}
```

```python
class Solution:
    def canCompleteCircuit(self, gas: List[int], cost: List[int]) -> int:
        total = tank = start = 0
        for i in range(len(gas)):
            total += gas[i] - cost[i]
            tank += gas[i] - cost[i]
            if tank < 0:  # can't start anywhere up to i
                start, tank = i + 1, 0
        return -1 if total < 0 else start
```

```cpp
class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < (int)gas.size(); i++) {
            total += gas[i] - cost[i];
            tank += gas[i] - cost[i];
            if (tank < 0) { start = i + 1; tank = 0; }   // no start up to i works
        }
        return total < 0 ? -1 : start;
    }
};
```

## Explain
**Time** O(n), **space** O(1).
