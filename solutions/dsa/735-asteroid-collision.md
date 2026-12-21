# 735. Asteroid Collision
note: Stack of survivors; a left-mover collides with right-movers on top — pop smaller ones, both die if equal, it dies if the top is bigger.
tags: Array, Stack, Simulation

## Problem
Asteroids sit in a row. Each value's absolute value is its size and its sign is its direction (positive moves right, negative moves left). All move at the same speed. When two meet, the smaller one explodes; if they're the same size, both explode. Two asteroids moving the same way never meet. Return the asteroids left after all collisions, in order.

## Examples
**Example 1**
```text
Input:  asteroids = [3, 8, -6, -9, 2]
Output: [-9, 2]
```
−6 hits 8 and explodes. −9 then hits 8 (8 explodes) and 3 (3 explodes). 2 moves right, away from everything.

**Example 2**
```text
Input:  asteroids = [4, -4]
Output: []
```
Same size, so both explode.

**Example 3**
```text
Input:  asteroids = [-2, -1, 1, 2]
Output: [-2, -1, 1, 2]
```
The left-movers are already to the left of the right-movers, so nothing ever meets.

## Constraints
- 2 ≤ asteroids.length ≤ 10^4
- −1000 ≤ asteroids[i] ≤ 1000, and asteroids[i] ≠ 0

## Hint 1
A collision only happens when a right-mover is somewhere to the **left** of a left-mover. Which right-mover does a new left-mover hit first?

## Hint 2
The nearest surviving one to its left, which is the top of a stack of survivors.

## Hint 3
For a negative `a`: while the top is positive and smaller than `|a|`, pop it. Then, if the top equals `|a|`, pop it and drop `a`; if the top is a bigger positive, drop `a`; otherwise push `a`.

## Starter
```csharp
public class Solution {
    public int[] AsteroidCollision(int[] asteroids) {
        
    }
}
```

```java
class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        
    }
}
```

```python
class Solution:
    def asteroidCollision(self, asteroids: List[int]) -> List[int]:
        pass
```

```cpp
class Solution {
public:
    vector<int> asteroidCollision(vector<int>& asteroids) {

    }
};
```

## Tests
- `Solution().asteroidCollision([3, 8, -6, -9, 2])` => `[-9, 2]`
- `Solution().asteroidCollision([4, -4])` => `[]`
- `Solution().asteroidCollision([-2, -1, 1, 2])` => `[-2, -1, 1, 2]`
- `Solution().asteroidCollision([10, 2, -5])` => `[10]`
- `Solution().asteroidCollision([1, -2, -2, -2])` => `[-2, -2, -2]`

## Understanding
Scanning left to right, the stack holds asteroids that are safe so far. Only a **negative** newcomer meeting a **positive** top can collide, and one newcomer may destroy several asteroids before stopping. The `[-2, -1, 1, 2]` case is the classic trap: a negative followed by a positive never collide.

## Approach 1: Resolve one collision at a time
### Intuition
Find the first adjacent pair "positive then negative", resolve it, and repeat until there is no such pair.

```csharp
public class Solution {
    public int[] AsteroidCollision(int[] asteroids) {
        var a = new List<int>(asteroids);
        bool changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i + 1 < a.Count; i++) {
                if (a[i] > 0 && a[i + 1] < 0) {
                    int l = a[i], r = -a[i + 1];
                    if (l == r) a.RemoveRange(i, 2);
                    else if (l > r) a.RemoveAt(i + 1);
                    else a.RemoveAt(i);
                    changed = true;
                    break;
                }
            }
        }
        return a.ToArray();
    }
}
```

```java
class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        List<Integer> a = new ArrayList<>();
        for (int x : asteroids) a.add(x);
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i + 1 < a.size(); i++) {
                if (a.get(i) > 0 && a.get(i + 1) < 0) {
                    int l = a.get(i), r = -a.get(i + 1);
                    if (l == r) { a.remove(i + 1); a.remove(i); }
                    else if (l > r) a.remove(i + 1);
                    else a.remove(i);
                    changed = true;
                    break;
                }
            }
        }
        return a.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

```python
class Solution:
    def asteroidCollision(self, asteroids: List[int]) -> List[int]:
        a = list(asteroids)
        changed = True
        while changed:
            changed = False
            for i in range(len(a) - 1):
                if a[i] > 0 and a[i + 1] < 0:
                    l, r = a[i], -a[i + 1]
                    if l == r:
                        del a[i:i + 2]
                    elif l > r:
                        del a[i + 1]
                    else:
                        del a[i]
                    changed = True
                    break
        return a
```

```cpp
class Solution {
public:
    vector<int> asteroidCollision(vector<int>& asteroids) {
        vector<int> a = asteroids;
        bool changed = true;
        while (changed) {
            changed = false;
            for (size_t i = 0; i + 1 < a.size(); i++) {
                if (a[i] > 0 && a[i + 1] < 0) {
                    int l = a[i], r = -a[i + 1];
                    if (l == r) a.erase(a.begin() + i, a.begin() + i + 2);
                    else if (l > r) a.erase(a.begin() + i + 1);
                    else a.erase(a.begin() + i);
                    changed = true;
                    break;
                }
            }
        }
        return a;
    }
};
```

### Complexity
- **Time:** O(n²)
- **Space:** O(n)

## Approach 2: Stack of survivors
### Algorithm
1. For each `a`, set `alive = true`.
2. While `alive`, `a < 0`, and the top is positive: if `top < −a`, pop and keep checking; if `top == −a`, pop and set `alive = false`; otherwise set `alive = false`.
3. If still `alive`, push `a`. The stack, from bottom to top, is the answer.

```csharp
public class Solution {
    public int[] AsteroidCollision(int[] asteroids) {
        var st = new List<int>();                    // used as a stack
        foreach (int a in asteroids) {
            bool alive = true;
            while (alive && a < 0 && st.Count > 0 && st[^1] > 0) {
                int top = st[^1];
                if (top < -a) { st.RemoveAt(st.Count - 1); continue; }
                if (top == -a) st.RemoveAt(st.Count - 1);
                alive = false;
            }
            if (alive) st.Add(a);
        }
        return st.ToArray();
    }
}
```

```java
class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        int[] st = new int[asteroids.length];        // array used as a stack
        int size = 0;
        for (int a : asteroids) {
            boolean alive = true;
            while (alive && a < 0 && size > 0 && st[size - 1] > 0) {
                int top = st[size - 1];
                if (top < -a) { size--; continue; }
                if (top == -a) size--;
                alive = false;
            }
            if (alive) st[size++] = a;
        }
        return Arrays.copyOf(st, size);
    }
}
```

```python
class Solution:
    def asteroidCollision(self, asteroids: List[int]) -> List[int]:
        st = []
        for a in asteroids:
            alive = True
            while alive and a < 0 and st and st[-1] > 0:
                if st[-1] < -a:
                    st.pop()
                    continue
                if st[-1] == -a:
                    st.pop()
                alive = False
            if alive:
                st.append(a)
        return st
```

```cpp
class Solution {
public:
    vector<int> asteroidCollision(vector<int>& asteroids) {
        vector<int> st;                            // survivors so far
        for (int a : asteroids) {
            bool alive = true;
            while (alive && a < 0 && !st.empty() && st.back() > 0) {
                int top = st.back();
                if (top < -a) { st.pop_back(); continue; }   // top explodes
                if (top == -a) st.pop_back();                // both explode
                alive = false;
            }
            if (alive) st.push_back(a);
        }
        return st;
    }
};
```

### Dry run — `[3, 8, -6, -9, 2]`
| a | collisions | stack |
|---|------------|-------|
| 3 | | 3 |
| 8 | | 3 8 |
| −6 | 8 > 6, so −6 dies | 3 8 |
| −9 | 8 < 9 pop; 3 < 9 pop | −9 |
| 2 | | **−9 2** |

### Complexity
- **Time:** O(n) — each asteroid is pushed once and popped at most once.
- **Space:** O(n)

## Explain
Give Approach 2. Name the collision condition precisely ("top > 0 and incoming < 0") and the three outcomes. Using an array or list as the stack makes returning the result trivial, because it's already in bottom-to-top order.
