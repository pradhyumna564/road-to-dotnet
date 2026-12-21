# 1823. Find the Winner of the Circular Game
note: Josephus recursion — with 0-based positions, winner(1) = 0 and winner(n) = (winner(n−1) + k) % n; add 1 at the end.
tags: Array, Math, Recursion, Queue, Simulation

## Problem
`n` friends, numbered 1 to n, sit in a circle. Starting from friend 1, count `k` friends clockwise (counting the starting friend as 1). The friend you land on leaves the circle, and counting restarts from the next friend clockwise. Repeat until one friend is left, and return that friend's number.

## Examples
**Example 1**
```text
Input:  n = 5, k = 2
Output: 3
```
Friends leave in the order 2, 4, 1, 5, so 3 remains.

**Example 2**
```text
Input:  n = 6, k = 5
Output: 1
```
Friends leave in the order 5, 4, 6, 2, 3.

**Example 3**
```text
Input:  n = 1, k = 1
Output: 1
```

## Constraints
- 1 ≤ k ≤ n ≤ 500

## Follow-up
Can you do it in O(n) time with O(1) extra space?

## Hint 1
Simulating with a list works: the next friend to leave is at index `(start + k − 1) % size`.

## Hint 2
After the first friend leaves, you have the same game with n − 1 friends, just with everyone renumbered starting from the friend after the one who left.

## Hint 3
Use 0-based positions. If `w` is the winner's position in the (n − 1)-game, its position in the n-game is `(w + k) % n`. The base case is 1 friend at position 0.

## Starter
```csharp
public class Solution {
    public int FindTheWinner(int n, int k) {
        
    }
}
```

```java
class Solution {
    public int findTheWinner(int n, int k) {
        
    }
}
```

```python
class Solution:
    def findTheWinner(self, n: int, k: int) -> int:
        pass
```

```cpp
class Solution {
public:
    int findTheWinner(int n, int k) {

    }
};
```

## Tests
- `Solution().findTheWinner(5, 2)` => `3`
- `Solution().findTheWinner(6, 5)` => `1`
- `Solution().findTheWinner(1, 1)` => `1`
- `Solution().findTheWinner(7, 3)` => `4`
- `Solution().findTheWinner(3, 1)` => `3`

## Understanding
This is the classic **Josephus problem**. The simulation is fine for n ≤ 500, but the recursion is the insight interviewers look for: it relates the answer for n to the answer for n − 1 by a shift of k positions.

## Approach 1: Simulate with a list
### Algorithm
1. `friends = [1..n]`, `idx = 0`.
2. While more than one friend: `idx = (idx + k − 1) % size`; remove `friends[idx]` (the next count starts at the same index).
3. Return the remaining friend.

```csharp
public class Solution {
    public int FindTheWinner(int n, int k) {
        var friends = Enumerable.Range(1, n).ToList();
        int idx = 0;
        while (friends.Count > 1) {
            idx = (idx + k - 1) % friends.Count;
            friends.RemoveAt(idx);
        }
        return friends[0];
    }
}
```

```java
class Solution {
    public int findTheWinner(int n, int k) {
        List<Integer> friends = new ArrayList<>();
        for (int i = 1; i <= n; i++) friends.add(i);
        int idx = 0;
        while (friends.size() > 1) {
            idx = (idx + k - 1) % friends.size();
            friends.remove(idx);
        }
        return friends.get(0);
    }
}
```

```python
class Solution:
    def findTheWinner(self, n: int, k: int) -> int:
        friends, idx = list(range(1, n + 1)), 0
        while len(friends) > 1:
            idx = (idx + k - 1) % len(friends)
            friends.pop(idx)
        return friends[0]
```

```cpp
class Solution {
public:
    int findTheWinner(int n, int k) {
        vector<int> friends(n);
        iota(friends.begin(), friends.end(), 1);   // 1, 2, ..., n
        int idx = 0;
        while (friends.size() > 1) {
            idx = (idx + k - 1) % friends.size();
            friends.erase(friends.begin() + idx);
        }
        return friends[0];
    }
};
```

### Complexity
- **Time:** O(n²) because removing from the middle of a list shifts elements.
- **Space:** O(n)

## Approach 2: Josephus recursion
### Intuition
After the friend at 0-based position `k − 1` leaves, the next game starts at position `k`. So position `w` in the smaller game is position `(w + k) % n` in the current one.

### Algorithm
1. `J(1) = 0`.
2. `J(m) = (J(m − 1) + k) % m`.
3. Return `J(n) + 1`.

```csharp
public class Solution {
    public int FindTheWinner(int n, int k) => J(n, k) + 1;
    private int J(int n, int k) => n == 1 ? 0 : (J(n - 1, k) + k) % n;
}
```

```java
class Solution {
    public int findTheWinner(int n, int k) { return j(n, k) + 1; }
    private int j(int n, int k) { return n == 1 ? 0 : (j(n - 1, k) + k) % n; }
}
```

```python
class Solution:
    def findTheWinner(self, n: int, k: int) -> int:
        def j(m):
            return 0 if m == 1 else (j(m - 1) + k) % m
        return j(n) + 1
```

```cpp
class Solution {
public:
    int findTheWinner(int n, int k) { return j(n, k) + 1; }
private:
    int j(int n, int k) { return n == 1 ? 0 : (j(n - 1, k) + k) % n; }   // Josephus, 0-based
};
```

### Dry run — `n = 5, k = 2`
| m | J(m) = (J(m−1) + 2) % m |
|---|--------------------------|
| 1 | 0 |
| 2 | (0 + 2) % 2 = 0 |
| 3 | (0 + 2) % 3 = 2 |
| 4 | (2 + 2) % 4 = 0 |
| 5 | (0 + 2) % 5 = 2 → friend **3** |

### Complexity
- **Time:** O(n)
- **Space:** O(n) call stack. The loop version `w = 0; for m in 2..n: w = (w + k) % m` is O(1) space.

## Explain
Start with the simulation to show you understand the rules, then derive the recursion by renumbering after the first removal. Finish with the loop version for the O(1)-space follow-up.
