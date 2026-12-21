# 232. Implement Queue using Stacks
note: Push onto an "in" stack; pop/peek from an "out" stack, refilling it from "in" only when it's empty — O(1) amortised.
tags: Stack, Design, Queue

## Problem
Build a first-in-first-out queue, `MyQueue`, using only stack operations (push to top, peek/pop from top, size, is-empty). Support:
- `push(x)`: add `x` to the back.
- `pop()`: remove and return the front element.
- `peek()`: return the front element.
- `empty()`: return whether the queue is empty.

`pop` and `peek` are only called on a non-empty queue.

## Examples
**Example 1**
```text
Input:  push(4), push(9), peek(), pop(), push(6), pop(), empty()
Output: null, null, 4, 4, null, 9, false
```
4 went in first, so it comes out first; then 9. 6 is still inside at the end.

**Example 2**
```text
Input:  push(1), pop(), empty()
Output: null, 1, true
```

## Constraints
- 1 ≤ x ≤ 9
- At most 100 calls in total.

## Follow-up
Can every operation be O(1) **amortised**, so that n operations take O(n) in total?

## Hint 1
Pouring one stack into another reverses its order. What does reversing a stack give you?

## Hint 2
After pouring, the oldest element is on top of the second stack, ready to pop.

## Hint 3
Only pour when the second stack is empty. If you pour while it still has items, the order breaks.

## Starter
```csharp
public class MyQueue {

    public MyQueue() {
        
    }

    public void Push(int x) {
        
    }

    public int Pop() {
        
    }

    public int Peek() {
        
    }

    public bool Empty() {
        
    }
}
```

```java
class MyQueue {

    public MyQueue() {
        
    }

    public void push(int x) {
        
    }

    public int pop() {
        
    }

    public int peek() {
        
    }

    public boolean empty() {
        
    }
}
```

```python
class MyQueue:
    def __init__(self):
        pass

    def push(self, x: int) -> None:
        pass

    def pop(self) -> int:
        pass

    def peek(self) -> int:
        pass

    def empty(self) -> bool:
        pass
```

```cpp
class MyQueue {
public:
    void push(int x) {

    }
    int pop() {

    }
    int peek() {

    }
    bool empty() {

    }
};
```

## Tests
- `(lambda q: [q.push(4), q.push(9), q.peek(), q.pop(), q.push(6), q.pop(), q.empty()])(MyQueue())` => `[None, None, 4, 4, None, 9, False]`
- `(lambda q: [q.push(1), q.pop(), q.empty()])(MyQueue())` => `[None, 1, True]`
- `(lambda q: [q.push(1), q.push(2), q.push(3), q.pop(), q.push(4), q.pop(), q.pop(), q.pop(), q.empty()])(MyQueue())` => `[None, None, None, 1, None, 2, 3, 4, True]`

## Understanding
A stack gives you the newest element; a queue needs the oldest. Reversing a stack (by popping everything into another stack) puts the oldest on top. The design question is **when** to reverse. Doing it on every operation is O(n) each time; doing it lazily makes it O(1) amortised.

## Approach 1: Keep the main stack in queue order (costly push)
### Intuition
Keep `main` so that its top is always the front of the queue. To push `x`, move everything to `tmp`, push `x` onto the empty `main`, then move everything back on top of it.

```csharp
public class MyQueue {
    private readonly Stack<int> main = new(), tmp = new();
    public void Push(int x) {
        while (main.Count > 0) tmp.Push(main.Pop());
        main.Push(x);
        while (tmp.Count > 0) main.Push(tmp.Pop());
    }
    public int Pop() => main.Pop();
    public int Peek() => main.Peek();
    public bool Empty() => main.Count == 0;
}
```

```java
class MyQueue {
    private final Deque<Integer> main = new ArrayDeque<>(), tmp = new ArrayDeque<>();
    public void push(int x) {
        while (!main.isEmpty()) tmp.push(main.pop());
        main.push(x);
        while (!tmp.isEmpty()) main.push(tmp.pop());
    }
    public int pop() { return main.pop(); }
    public int peek() { return main.peek(); }
    public boolean empty() { return main.isEmpty(); }
}
```

```python
class MyQueue:
    def __init__(self):
        self.main, self.tmp = [], []

    def push(self, x: int) -> None:
        while self.main:
            self.tmp.append(self.main.pop())
        self.main.append(x)
        while self.tmp:
            self.main.append(self.tmp.pop())

    def pop(self) -> int:
        return self.main.pop()

    def peek(self) -> int:
        return self.main[-1]

    def empty(self) -> bool:
        return not self.main
```

```cpp
class MyQueue {
    stack<int> mainSt, tmp;                        // mainSt keeps the oldest on top
public:
    void push(int x) {
        while (!mainSt.empty()) { tmp.push(mainSt.top()); mainSt.pop(); }
        mainSt.push(x);
        while (!tmp.empty()) { mainSt.push(tmp.top()); tmp.pop(); }
    }
    int pop() { int x = mainSt.top(); mainSt.pop(); return x; }
    int peek() { return mainSt.top(); }
    bool empty() { return mainSt.empty(); }
};
```

### Complexity
- **Time:** push O(n); pop, peek and empty O(1).
- **Space:** O(n)

## Approach 2: Lazy transfer (amortised O(1))
### Algorithm
1. `push(x)`: push onto `inS`.
2. `peek()` / `pop()`: if `outS` is empty, move everything from `inS` to `outS`. Then peek/pop `outS`.
3. `empty()`: both stacks are empty.

```csharp
public class MyQueue {
    private readonly Stack<int> inS = new(), outS = new();
    public void Push(int x) => inS.Push(x);
    public int Pop() { Shift(); return outS.Pop(); }
    public int Peek() { Shift(); return outS.Peek(); }
    public bool Empty() => inS.Count == 0 && outS.Count == 0;
    private void Shift() {
        if (outS.Count == 0)
            while (inS.Count > 0) outS.Push(inS.Pop());
    }
}
```

```java
class MyQueue {
    private final Deque<Integer> inS = new ArrayDeque<>(), outS = new ArrayDeque<>();
    public void push(int x) { inS.push(x); }
    public int pop() { shift(); return outS.pop(); }
    public int peek() { shift(); return outS.peek(); }
    public boolean empty() { return inS.isEmpty() && outS.isEmpty(); }
    private void shift() {
        if (outS.isEmpty())
            while (!inS.isEmpty()) outS.push(inS.pop());
    }
}
```

```python
class MyQueue:
    def __init__(self):
        self.in_s, self.out_s = [], []

    def push(self, x: int) -> None:
        self.in_s.append(x)

    def _shift(self) -> None:
        if not self.out_s:
            while self.in_s:
                self.out_s.append(self.in_s.pop())

    def pop(self) -> int:
        self._shift()
        return self.out_s.pop()

    def peek(self) -> int:
        self._shift()
        return self.out_s[-1]

    def empty(self) -> bool:
        return not self.in_s and not self.out_s
```

```cpp
class MyQueue {
    stack<int> inS, outS;
    void shift() {                                 // refill out only when it is empty
        if (outS.empty())
            while (!inS.empty()) { outS.push(inS.top()); inS.pop(); }
    }
public:
    void push(int x) { inS.push(x); }
    int pop() { shift(); int x = outS.top(); outS.pop(); return x; }
    int peek() { shift(); return outS.top(); }
    bool empty() { return inS.empty() && outS.empty(); }
};
```

### Dry run — push 4, push 9, peek, pop, push 6, pop
| op | in (bottom→top) | out (bottom→top) | returns |
|----|-----------------|------------------|---------|
| push 4 | 4 | | |
| push 9 | 4 9 | | |
| peek | | 9 4 (poured) | 4 |
| pop | | 9 | 4 |
| push 6 | 6 | 9 | |
| pop | 6 | | 9 (no pour: out wasn't empty) |

### Complexity
- **Time:** O(1) amortised per operation. Each element is pushed to `in`, moved to `out` and popped once.
- **Space:** O(n)

## Explain
Give Approach 2 and explain the amortised argument: a single `pop` may move n items, but each item is moved only once in its lifetime. This is also how functional languages build immutable queues. The reverse puzzle, *Implement Stack using Queues* (225), rotates a single queue after each push.
