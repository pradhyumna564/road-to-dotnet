## What is a stack?
A **stack** is a pile: you can only add to the top (**push**), look at the top (**peek**) and take from the top (**pop**). The last thing in is the first thing out (**LIFO**). Each of those operations is O(1).

That one restriction makes stacks the natural fit whenever the **most recent unfinished thing** is the one you have to deal with next: the last opened bracket must close first, the last function called must return first, the last edit is the first one undone.

```text
push 3     push 7     push 1     pop → 1    peek → 7
  [3]      [3, 7]    [3, 7, 1]   [3, 7]      [3, 7]
                         ^ top
```

> Remember: a stack answers "what is the most recent thing I haven't finished with yet?" in O(1).

> **In real projects:** The call stack itself, undo/redo in editors (two stacks), browser back/forward history, parsing JSON/XML/HTML (open tags on a stack), expression evaluation in calculators and query engines, and depth-first traversal without recursion.

## The stack in C#, Java, Python and C++
Use the language's built-in type, not a hand-written linked list.

```csharp
var st = new Stack<int>();
st.Push(1); st.Push(2);
int top = st.Peek();            // 2
int x = st.Pop();               // 2
bool empty = st.Count == 0;
st.TryPeek(out int t);          // safe peek — no exception when empty
```

```java
Deque<Integer> st = new ArrayDeque<>();   // preferred over the legacy java.util.Stack
st.push(1); st.push(2);
int top = st.peek();            // 2
int x = st.pop();               // 2
boolean empty = st.isEmpty();
```

```python
st = []
st.append(1); st.append(2)
top = st[-1]                    # 2
x = st.pop()                    # 2
empty = not st
```

```cpp
stack<int> st;                  // std::stack (a vector works too: push_back / back / pop_back)
st.push(1); st.push(2);
int top = st.top();             // 2
st.pop();                       // pop() returns nothing: read top() first
bool empty = st.empty();
```

> Remember: C# `Stack<T>`, Java `ArrayDeque` (not `Stack`, which is synchronized and old), Python `list`. Calling `Pop`/`Peek` on an empty stack throws in C# and Java (`pop` raises in Python), so always check first.

> **In real projects:** In .NET, `Stack<T>` is array-backed, so pushes are amortised O(1) and cache-friendly. Iterating it goes from top to bottom, which surprises people when they print it.

## When should you reach for it?
| Signal in the problem | Pattern |
|---|---|
| Brackets, tags, "valid nesting", "remove adjacent pairs" | Matching pairs |
| "Undo", "go back", `..` in a path | Stack of states |
| `getMin()` in O(1), queue built from stacks | Stack carrying extra state |
| Evaluate `"3 4 + 2 *"` or `"1 + (2 - 3)"` | Expression evaluation |
| Things moving and colliding; merging groups as you go | Simulation with a stack |
| "**next greater / smaller** element", "how many days until warmer" | Monotonic stack |
| "largest rectangle", "sum over all subarrays of min/max", "span" | Monotonic stack for boundaries |
| "remove k digits to make the smallest number" | Greedy monotonic stack |

> Remember: if the answer for an element depends on the **nearest** earlier element that satisfies something, think stack.

> **In real projects:** "For each day, when is the next higher price?" and "how long has this metric been rising?" are monotonic-stack questions that turn up in finance and monitoring code.

## Pattern 1 — Matching pairs
Push every opener. When a closer arrives, it must match the **top**; pop it. At the end the stack must be empty. The same shape removes adjacent duplicates: if the new character equals the top, pop instead of pushing.

```csharp
var st = new Stack<char>();
foreach (char c in s)
{
    if (c is '(' or '[' or '{') st.Push(c);
    else if (st.Count == 0 || st.Pop() != Open(c)) return false;
}
return st.Count == 0;
```

```java
Deque<Character> st = new ArrayDeque<>();
for (char c : s.toCharArray()) {
    if (c == '(' || c == '[' || c == '{') st.push(c);
    else if (st.isEmpty() || st.pop() != open(c)) return false;
}
return st.isEmpty();
```

```python
pairs = {")": "(", "]": "[", "}": "{"}
st = []
for c in s:
    if c in "([{":
        st.append(c)
    elif not st or st.pop() != pairs[c]:
        return False
return not st
```

```cpp
stack<char> st;
for (char c : s) {
    if (c == '(' || c == '[' || c == '{') st.push(c);
    else if (st.empty() || st.top() != open(c)) return false;
    else st.pop();
}
return st.empty();
```

> Remember: two failure cases, a closer with an empty stack and openers left over at the end. Forgetting the second is the classic bug.

> **In real projects:** Linters, template engines and HTML parsers check that tags nest properly this way. File-path normalisation (`a/./b/../c` → `a/c`) is the same stack of "directories I'm currently inside".

Practise with: *Valid Parentheses*, *Remove All Adjacent Duplicates In String*, *Simplify Path*.

## Pattern 2 — A stack that carries extra state
Sometimes you need more than the top. Push a **pair** (value, extra info) so that each level remembers what was true when it was pushed. *Min Stack* stores `(value, min so far)`, and when you pop you automatically get back the old minimum. *Online Stock Span* stores `(price, span)` so merged days don't need to be revisited.

Two stacks can also build a **queue**: push onto `in`; to pop, if `out` is empty, pour everything from `in` into `out` (which reverses the order), then pop from `out`.

```csharp
// min stack: each entry knows the minimum of itself and everything below it
var st = new Stack<(int val, int min)>();
void Push(int x) => st.Push((x, st.Count == 0 ? x : Math.Min(x, st.Peek().min)));
int GetMin() => st.Peek().min;
```

```java
// min stack: each entry knows the minimum of itself and everything below it
Deque<int[]> st = new ArrayDeque<>();
void push(int x) { st.push(new int[]{x, st.isEmpty() ? x : Math.min(x, st.peek()[1])}); }
int getMin() { return st.peek()[1]; }
```

```python
# min stack: each entry knows the minimum of itself and everything below it
st = []
def push(x):
    st.append((x, x if not st else min(x, st[-1][1])))
def get_min():
    return st[-1][1]
```

```cpp
// min stack: each entry knows the minimum of itself and everything below it
vector<pair<int, int>> st;      // {value, minimum so far}
void push(int x) { st.push_back({x, st.empty() ? x : min(x, st.back().second)}); }
int getMin() { return st.back().second; }
```

> Remember: a stack is a timeline. Store "the answer as of this moment" with each entry and popping rewinds time for free.

> **In real projects:** Undo stacks store a snapshot or inverse operation per entry. Transaction savepoints in a database are a stack of states you can roll back to.

Practise with: *Min Stack*, *Implement Queue using Stacks*, *Online Stock Span*.

## Pattern 3 — Expression evaluation
In **Reverse Polish Notation** (`3 4 + 2 *`) operands come first. Push numbers; on an operator, pop two, apply it (the **second** pop is the left operand), and push the result.

For ordinary infix with `+`, `-` and parentheses, keep a running `result` and `sign`. On `(` push the current `result` and `sign` and start fresh; on `)` pop them and combine.

```csharp
var st = new Stack<int>();
foreach (var tok in tokens)
{
    if (tok is "+" or "-" or "*" or "/")
    {
        int b = st.Pop(), a = st.Pop();        // a is the LEFT operand
        st.Push(tok switch { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b });
    }
    else st.Push(int.Parse(tok));
}
return st.Pop();
```

```java
Deque<Integer> st = new ArrayDeque<>();
for (String tok : tokens) {
    switch (tok) {
        case "+" -> st.push(st.pop() + st.pop());
        case "*" -> st.push(st.pop() * st.pop());
        case "-" -> { int b = st.pop(), a = st.pop(); st.push(a - b); }
        case "/" -> { int b = st.pop(), a = st.pop(); st.push(a / b); }
        default -> st.push(Integer.parseInt(tok));
    }
}
return st.pop();
```

```python
st = []
for tok in tokens:
    if tok in "+-*/":
        b, a = st.pop(), st.pop()               # a is the LEFT operand
        if tok == "+": st.append(a + b)
        elif tok == "-": st.append(a - b)
        elif tok == "*": st.append(a * b)
        else: st.append(int(a / b))             # truncate toward zero, like C#/Java
    else:
        st.append(int(tok))
return st.pop()
```

```cpp
stack<int> st;
for (const string& tok : tokens) {
    if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
        int b = st.top(); st.pop();
        int a = st.top(); st.pop();
        if (tok == "+") st.push(a + b);
        else if (tok == "-") st.push(a - b);
        else if (tok == "*") st.push(a * b);
        else st.push(a / b);            // C++ int division also truncates toward zero
    } else st.push(stoi(tok));
}
return st.top();
```

> Remember: operand order matters for `-` and `/`. Python's `//` floors (−7 // 2 = −4), while C# and Java truncate toward zero (−3), so use `int(a / b)` in Python.

> **In real projects:** Compilers and query engines turn expressions into postfix (the shunting-yard algorithm) and then evaluate them with exactly this stack. Spreadsheet formulas and rule engines do the same.

Practise with: *Evaluate Reverse Polish Notation*, *Basic Calculator*.

## Pattern 4 — Simulation with a stack
Process items left to right. The stack holds the "survivors so far". Each new item may interact with the top (collide, merge, cancel), possibly several times, before it settles.

```csharp
var st = new Stack<int>();
foreach (int a in asteroids)
{
    bool alive = true;
    while (alive && a < 0 && st.Count > 0 && st.Peek() > 0)
    {
        if (st.Peek() < -a) { st.Pop(); continue; }   // top explodes, keep checking
        if (st.Peek() == -a) st.Pop();                // both explode
        alive = false;                                // new one explodes
    }
    if (alive) st.Push(a);
}
```

```java
Deque<Integer> st = new ArrayDeque<>();
for (int a : asteroids) {
    boolean alive = true;
    while (alive && a < 0 && !st.isEmpty() && st.peek() > 0) {
        if (st.peek() < -a) { st.pop(); continue; }   // top explodes, keep checking
        if (st.peek() == -a) st.pop();                // both explode
        alive = false;                                // new one explodes
    }
    if (alive) st.push(a);
}
```

```python
st = []
for a in asteroids:
    alive = True
    while alive and a < 0 and st and st[-1] > 0:
        if st[-1] < -a:
            st.pop()                                  # top explodes, keep checking
            continue
        if st[-1] == -a:
            st.pop()                                  # both explode
        alive = False                                 # new one explodes
    if alive:
        st.append(a)
```

```cpp
vector<int> st;                       // a vector used as a stack
for (int a : asteroids) {
    bool alive = true;
    while (alive && a < 0 && !st.empty() && st.back() > 0) {
        if (st.back() < -a) { st.pop_back(); continue; }   // top explodes, keep checking
        if (st.back() == -a) st.pop_back();                // both explode
        alive = false;                                     // new one explodes
    }
    if (alive) st.push_back(a);
}
```

> Remember: the inner `while` can pop many items, but each item is pushed once and popped once, so the whole thing is still O(n).

> **In real projects:** Merging overlapping events in a timeline, collapsing consecutive log lines, and resolving "last writer wins" conflicts in order all use the "survivors so far" stack.

Practise with: *Asteroid Collision*, *Car Fleet*.

## Pattern 5 — Monotonic stack: next greater / smaller
Keep a stack whose values are **always decreasing** from bottom to top. When a new value `x` arrives, pop every value smaller than `x`. For each popped element, `x` is its **next greater element**. Then push `x`. Store **indexes**, not values, so you can compute distances.

```csharp
var res = new int[n];                     // 0 = no warmer day
var st = new Stack<int>();                // indexes; temps decreasing
for (int i = 0; i < n; i++)
{
    while (st.Count > 0 && temps[st.Peek()] < temps[i])
    {
        int j = st.Pop();
        res[j] = i - j;                   // i is j's next greater
    }
    st.Push(i);
}
```

```java
int[] res = new int[n];                   // 0 = no warmer day
Deque<Integer> st = new ArrayDeque<>();   // indexes; temps decreasing
for (int i = 0; i < n; i++) {
    while (!st.isEmpty() && temps[st.peek()] < temps[i]) {
        int j = st.pop();
        res[j] = i - j;                   // i is j's next greater
    }
    st.push(i);
}
```

```python
res = [0] * n                             # 0 = no warmer day
st = []                                   # indexes; temps decreasing
for i, t in enumerate(temps):
    while st and temps[st[-1]] < t:
        j = st.pop()
        res[j] = i - j                    # i is j's next greater
    st.append(i)
```

```cpp
vector<int> res(n, 0);                // 0 = no warmer day
stack<int> st;                        // indexes; temps decreasing
for (int i = 0; i < n; i++) {
    while (!st.empty() && temps[st.top()] < temps[i]) {
        int j = st.top(); st.pop();
        res[j] = i - j;               // i is j's next greater
    }
    st.push(i);
}
```

Why O(n)? Every index is pushed once and popped at most once, so the inner `while` runs at most n times **in total**.

| Want | Stack order (bottom → top) | Pop while |
|---|---|---|
| Next **greater** | decreasing | `top < x` |
| Next **smaller** | increasing | `top > x` |
| Previous greater/smaller | same stack; after popping, the **top** is the previous one | |

A greedy variant builds the smallest number by deleting digits: while the top digit is bigger than the new digit and you still have deletions left, pop it.

> Remember: the elements still on the stack are the ones **waiting** for their answer. Popping = "found it".

> **In real projects:** "Days until the price goes above today's", "time until the next spike" and building stock-span indicators are all next-greater queries over a time series.

Practise with: *Next Greater Element I*, *Daily Temperatures*, *Online Stock Span*, *Remove K Digits*.

## Pattern 6 — Monotonic stack: how far each element reaches
For each element, find how far it extends left and right while it stays the minimum (or the maximum). One increasing stack gives both boundaries: when `i` pops `j`, then `i` is the **next smaller** of `j`, and the new top is the **previous smaller** of `j`.

In *Largest Rectangle in Histogram*, the bar `j` spans from `left + 1` to `i − 1`, so its rectangle is `h[j] × (i − left − 1)`. In *Sum of Subarray Minimums*, `arr[j]` is the minimum of `(j − left) × (i − j)` subarrays.

```csharp
var st = new Stack<int>();                // indexes; heights increasing
int best = 0;
for (int i = 0; i <= h.Length; i++)
{
    int cur = i == h.Length ? 0 : h[i];   // sentinel 0 flushes the stack
    while (st.Count > 0 && h[st.Peek()] >= cur)
    {
        int height = h[st.Pop()];
        int left = st.Count == 0 ? -1 : st.Peek();
        best = Math.Max(best, height * (i - left - 1));
    }
    st.Push(i);
}
```

```java
Deque<Integer> st = new ArrayDeque<>();   // indexes; heights increasing
int best = 0;
for (int i = 0; i <= h.length; i++) {
    int cur = i == h.length ? 0 : h[i];   // sentinel 0 flushes the stack
    while (!st.isEmpty() && h[st.peek()] >= cur) {
        int height = h[st.pop()];
        int left = st.isEmpty() ? -1 : st.peek();
        best = Math.max(best, height * (i - left - 1));
    }
    st.push(i);
}
```

```python
st, best = [], 0                          # indexes; heights increasing
for i in range(len(h) + 1):
    cur = 0 if i == len(h) else h[i]      # sentinel 0 flushes the stack
    while st and h[st[-1]] >= cur:
        height = h[st.pop()]
        left = st[-1] if st else -1
        best = max(best, height * (i - left - 1))
    st.append(i)
```

```cpp
stack<int> st;                        // indexes; heights increasing
int best = 0;
for (int i = 0; i <= (int)h.size(); i++) {
    int cur = i == (int)h.size() ? 0 : h[i];   // sentinel 0 flushes the stack
    while (!st.empty() && h[st.top()] >= cur) {
        int height = h[st.top()]; st.pop();
        int left = st.empty() ? -1 : st.top();
        best = max(best, height * (i - left - 1));
    }
    st.push(i);
}
```

> Remember: add a **sentinel** (a 0 at the end) so every bar gets popped and measured. With duplicates, use `>=` on one side and `>` on the other so equal values aren't counted twice.

> **In real projects:** Finding the largest free rectangle in a layout grid or an occupancy map uses this, and so do "maximal rectangle of 1s" queries in image processing.

Practise with: *Largest Rectangle in Histogram*, *Sum of Subarray Minimums*.

## Complexity at a glance
| Operation / pattern | Time | Space |
|---|---|---|
| push / pop / peek | O(1) (amortised for array-backed) | — |
| Matching pairs, RPN, simulation | O(n) | O(n) |
| Monotonic stack (any variant) | O(n) — each index pushed and popped once | O(n) |
| Queue from two stacks | O(1) amortised per operation | O(n) |
| Min stack | O(1) for every operation | O(n) |

## Common mistakes
- **Popping an empty stack.** Check `Count > 0` / `isEmpty()` / `if st` before every `Pop`/`peek`.
- **Forgetting the end check** in matching problems: leftover openers mean the input is invalid.
- **Swapping operands** for `-` and `/` in RPN: the first pop is the **right** operand.
- **Python division:** `//` floors toward −∞; use `int(a / b)` to truncate like C# and Java.
- **Storing values instead of indexes** in a monotonic stack, then being unable to compute distances or widths.
- **Wrong comparison (`<` vs `<=`)** with duplicates, which double-counts or misses equal elements.
- **No sentinel** in histogram-style problems, so bars left on the stack at the end are never measured.
- **Using `java.util.Stack`.** It works, but `ArrayDeque` is the modern, faster choice.

## Stack vs queue vs deque vs recursion
| Structure | Order | Typical use |
|---|---|---|
| Stack | LIFO — newest first | Nesting, undo, next-greater, DFS |
| Queue | FIFO — oldest first | BFS, scheduling, buffering |
| Deque | Both ends | Sliding-window max/min (monotonic deque), palindromes |
| Recursion | Uses the call stack implicitly | Same problems as an explicit stack, shorter code, but limited depth |

A monotonic **stack** answers "next/previous greater" for every element. A monotonic **deque** (Sliding window lesson) answers "max of the current window"; it's the same idea with expiry from the front.

## How to practise this lesson
Work through the problems in order. The easy ones drill the four basic moves (match, cancel, two-stack queue, next greater). The middle group adds state and simulation. Then come the boundary problems (*Sum of Subarray Minimums*, *Largest Rectangle*), which are the same stack with more careful counting. For every monotonic-stack problem, write down **what is waiting on the stack** and **what popping means** before you code.

## Interview answers
**When is a stack the right data structure?**
When the most recent unfinished item has to be handled first: nested structures (brackets, tags, function calls), undo, evaluating expressions, iterative DFS, and "nearest previous/next element that is bigger/smaller" queries. If you'd be scanning backwards from each element to find something, a stack usually removes that inner loop.

**What is a monotonic stack and why is it O(n)?**
A stack kept in sorted order (increasing or decreasing) by popping anything that would break the order before pushing. Elements still on the stack are waiting for their "next greater/smaller"; the element that pops them is that answer. It's O(n) because each element is pushed once and popped at most once, so the inner while-loop does at most n pops across the whole run.

**How do you build a queue from two stacks, and what does each operation cost?**
Push onto an `in` stack. To pop or peek, if the `out` stack is empty, move every element from `in` to `out` (reversing them so the oldest is on top), then pop from `out`. A single pop can cost O(n), but each element moves from `in` to `out` only once, so every operation is O(1) amortised.

**Which stack type should you use in C#, Java, Python and C++?**
C#: `Stack<T>` (array-backed, O(1) amortised push, `TryPeek`/`TryPop` for safe access). Java: `ArrayDeque` through the `Deque` interface; avoid the legacy synchronized `java.util.Stack`. Python: a plain `list` with `append`/`pop`/`[-1]`; `collections.deque` also works but isn't needed for a stack. C++: `std::stack` (an adapter over `deque`) or a plain `vector` with `push_back`/`back`/`pop_back`; remember `pop()` returns nothing, so read `top()` first.
