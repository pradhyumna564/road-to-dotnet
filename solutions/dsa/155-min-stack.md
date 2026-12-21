# 155. Min Stack
note: Store (value, minimum-so-far) on each entry; the top's pair always holds the current minimum, and popping restores the old one.
tags: Stack, Design

## Problem
Design a stack, `MinStack`, that supports these operations, **each in O(1) time**:
- `push(val)`: put `val` on top.
- `pop()`: remove the top element.
- `top()`: return the top element.
- `getMin()`: return the smallest element currently in the stack.

`pop`, `top` and `getMin` are only called when the stack is non-empty.

## Examples
**Example 1**
```text
Input:  push(5), push(2), push(8), getMin(), pop(), top(), pop(), getMin()
Output: null, null, null, 2, null, 2, null, 5
```
While 5, 2, 8 are inside, the minimum is 2. After popping 8 and then 2, only 5 is left.

**Example 2**
```text
Input:  push(1), push(1), pop(), getMin()
Output: null, null, null, 1
```
Duplicates of the minimum must be handled: after one 1 is popped, the other is still there.

## Constraints
- −2^31 ≤ val ≤ 2^31 − 1
- At most 3 × 10^4 calls in total.

## Hint 1
Scanning for the minimum is O(n). What could each entry remember at the moment it's pushed?

## Hint 2
The minimum of the stack *at the moment `x` is pushed* never changes while `x` stays in the stack, because everything below `x` is frozen.

## Hint 3
Push the pair `(x, min(x, previous min))`. `getMin` reads the top pair; `pop` naturally reveals the previous minimum.

## Starter
```csharp
public class MinStack {

    public MinStack() {
        
    }

    public void Push(int val) {
        
    }

    public void Pop() {
        
    }

    public int Top() {
        
    }

    public int GetMin() {
        
    }
}
```

```java
class MinStack {

    public MinStack() {
        
    }

    public void push(int val) {
        
    }

    public void pop() {
        
    }

    public int top() {
        
    }

    public int getMin() {
        
    }
}
```

```python
class MinStack:
    def __init__(self):
        pass

    def push(self, val: int) -> None:
        pass

    def pop(self) -> None:
        pass

    def top(self) -> int:
        pass

    def getMin(self) -> int:
        pass
```

```cpp
class MinStack {
public:
    void push(int val) {

    }
    void pop() {

    }
    int top() {

    }
    int getMin() {

    }
};
```

## Tests
- `(lambda s: [s.push(5), s.push(2), s.push(8), s.getMin(), s.pop(), s.top(), s.pop(), s.getMin()])(MinStack())` => `[None, None, None, 2, None, 2, None, 5]`
- `(lambda s: [s.push(1), s.push(1), s.pop(), s.getMin()])(MinStack())` => `[None, None, None, 1]`
- `(lambda s: [s.push(-2), s.push(0), s.push(-3), s.getMin(), s.pop(), s.top(), s.getMin()])(MinStack())` => `[None, None, None, -3, None, 0, -2]`

## Understanding
The difficulty is `pop`. When the current minimum is popped, you need the **previous** minimum immediately, without rescanning. A stack is a timeline, so saving "the min as of now" with each entry means popping rewinds the minimum along with the value.

## Approach 1: Plain stack, scan for the minimum
```csharp
public class MinStack {
    private readonly List<int> st = new();
    public void Push(int val) => st.Add(val);
    public void Pop() => st.RemoveAt(st.Count - 1);
    public int Top() => st[^1];
    public int GetMin() => st.Min();
}
```

```java
class MinStack {
    private final List<Integer> st = new ArrayList<>();
    public void push(int val) { st.add(val); }
    public void pop() { st.remove(st.size() - 1); }
    public int top() { return st.get(st.size() - 1); }
    public int getMin() { return Collections.min(st); }
}
```

```python
class MinStack:
    def __init__(self):
        self.st = []

    def push(self, val: int) -> None:
        self.st.append(val)

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1]

    def getMin(self) -> int:
        return min(self.st)
```

```cpp
class MinStack {
    vector<int> st;
public:
    void push(int val) { st.push_back(val); }
    void pop() { st.pop_back(); }
    int top() { return st.back(); }
    int getMin() { return *min_element(st.begin(), st.end()); }
};
```

### Complexity
- **Time:** O(1) for everything except `getMin`, which is O(n). That fails the requirement.
- **Space:** O(n)

## Approach 2: Stack of (value, min so far)
### Algorithm
1. `push(x)`: push `(x, x)` if empty, otherwise `(x, min(x, top.min))`.
2. `pop()`: pop.
3. `top()`: `top.value`. `getMin()`: `top.min`.

```csharp
public class MinStack {
    private readonly Stack<(int val, int min)> st = new();
    public void Push(int val) => st.Push((val, st.Count == 0 ? val : Math.Min(val, st.Peek().min)));
    public void Pop() => st.Pop();
    public int Top() => st.Peek().val;
    public int GetMin() => st.Peek().min;
}
```

```java
class MinStack {
    private final Deque<int[]> st = new ArrayDeque<>();
    public void push(int val) { st.push(new int[]{val, st.isEmpty() ? val : Math.min(val, st.peek()[1])}); }
    public void pop() { st.pop(); }
    public int top() { return st.peek()[0]; }
    public int getMin() { return st.peek()[1]; }
}
```

```python
class MinStack:
    def __init__(self):
        self.st = []                      # (value, min so far)

    def push(self, val: int) -> None:
        self.st.append((val, val if not self.st else min(val, self.st[-1][1])))

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1][0]

    def getMin(self) -> int:
        return self.st[-1][1]
```

```cpp
class MinStack {
    vector<pair<int, int>> st;                     // {value, minimum at this depth}
public:
    void push(int val) { st.push_back({val, st.empty() ? val : min(val, st.back().second)}); }
    void pop() { st.pop_back(); }
    int top() { return st.back().first; }
    int getMin() { return st.back().second; }
};
```

### Dry run — push 5, push 2, push 8, pop, pop
| op | stack (value, min) bottom→top | getMin |
|----|-------------------------------|--------|
| push 5 | (5,5) | 5 |
| push 2 | (5,5) (2,2) | 2 |
| push 8 | (5,5) (2,2) (8,2) | 2 |
| pop | (5,5) (2,2) | 2 |
| pop | (5,5) | **5** |

### Complexity
- **Time:** O(1) for every operation.
- **Space:** O(n)

## Explain
Give Approach 2. A common space-saving variant keeps a second stack that only gets a push when `val ≤ current min` (note the `≤`, which handles duplicates) and pops it when the popped value equals its top. There's also an O(1)-extra-space trick that stores encoded differences from the minimum, but it needs care with overflow and is rarely expected.
