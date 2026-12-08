# 853. Car Fleet
note: Sort by position (closest to target first); a car whose arrival time isn't later than the fleet ahead joins it.

## Problem
Cars drive toward a target on a one-lane road; a faster car that catches a slower one slows down and they move as a single fleet. Count how many fleets reach the target.

## Hint 1
Work out each car's arrival time if it drove alone: (target − position) / speed.

## Hint 2
Process cars from the one nearest the target backwards. A car can only be blocked by fleets in front of it.

## Hint 3
If a car would arrive no later than the fleet in front, it merges into it. Otherwise it starts a new fleet, whose time becomes the new "front" time.

## Starter
```csharp
public class Solution {
    public int CarFleet(int target, int[] position, int[] speed) {
        
    }
}
```

```java
class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        
    }
}
```

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        pass
```

## Solution
```csharp
public class Solution {
    public int CarFleet(int target, int[] position, int[] speed) {
        var order = Enumerable.Range(0, position.Length).OrderByDescending(i => position[i]);
        int fleets = 0;
        double front = 0;
        foreach (var i in order) {
            double time = (double)(target - position[i]) / speed[i];
            if (time > front) { fleets++; front = time; }   // can't catch up: new fleet
        }
        return fleets;
    }
}
```

```java
class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int n = position.length;
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> position[b] - position[a]);
        int fleets = 0;
        double front = 0;
        for (int i : order) {
            double time = (double) (target - position[i]) / speed[i];
            if (time > front) { fleets++; front = time; }
        }
        return fleets;
    }
}
```

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        fleets, front = 0, 0.0
        for p, s in sorted(zip(position, speed), reverse=True):
            time = (target - p) / s
            if time > front:  # can't catch the fleet ahead
                fleets += 1
                front = time
        return fleets
```

## Explain
**Time** O(n log n) for the sort, **space** O(n). You only need the slowest arrival time seen so far — a stack of times works the same way.
