# 155. Min Stack
note: Store each value together with the minimum at the time it was pushed.

## Problem
Design a stack that supports push, pop, top and getMin, all in O(1) time.

## Hint 1
A single variable for the minimum breaks when you pop the minimum — what was the minimum before it?

## Hint 2
The minimum only depends on what's below in the stack. So each element can remember "the min of everything up to me".

## Hint 3
Push pairs (value, min(value, currentMin)), or keep a second stack of minimums alongside the main one.

## Starter
```csharp
public class MinStack {
    public MinStack() { }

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
    public MinStack() { }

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

## Solution
```csharp
public class MinStack {
    private readonly Stack<(int val, int min)> stack = new();

    public MinStack() { }

    public void Push(int val) {
        int min = stack.Count == 0 ? val : Math.Min(val, stack.Peek().min);
        stack.Push((val, min));
    }

    public void Pop() {
        stack.Pop();
    }

    public int Top() {
        return stack.Peek().val;
    }

    public int GetMin() {
        return stack.Peek().min;
    }
}
```

```java
class MinStack {
    private final Deque<int[]> stack = new ArrayDeque<>();   // {value, minSoFar}

    public MinStack() { }

    public void push(int val) {
        int min = stack.isEmpty() ? val : Math.min(val, stack.peek()[1]);
        stack.push(new int[] { val, min });
    }

    public void pop() {
        stack.pop();
    }

    public int top() {
        return stack.peek()[0];
    }

    public int getMin() {
        return stack.peek()[1];
    }
}
```

```python
class MinStack:
    def __init__(self):
        self.stack = []  # (value, min so far)

    def push(self, val: int) -> None:
        low = val if not self.stack else min(val, self.stack[-1][1])
        self.stack.append((val, low))

    def pop(self) -> None:
        self.stack.pop()

    def top(self) -> int:
        return self.stack[-1][0]

    def getMin(self) -> int:
        return self.stack[-1][1]
```

## Explain
**Time** O(1) for every operation, **space** O(n).
