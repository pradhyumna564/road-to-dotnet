## What is recursion?
A function is **recursive** when it calls itself on a **smaller** version of the same problem. Every recursive function has two parts:
- a **base case**: an input small enough to answer directly (an empty list, `n == 0`, a single character);
- a **recursive case**: shrink the input, call yourself, and build the answer from what comes back.

The key mental move is the **leap of faith**. When you write `Sum(list)`, *assume* `Sum(rest)` already works, and only decide how to combine it with the first element. Don't trace every call in your head.

```csharp
int Sum(int[] a, int i) => i == a.Length ? 0 : a[i] + Sum(a, i + 1);   // base: past the end
```

```java
int sum(int[] a, int i) { return i == a.length ? 0 : a[i] + sum(a, i + 1); }   // base: past the end
```

```python
def total(a, i=0):
    return 0 if i == len(a) else a[i] + total(a, i + 1)   # base: past the end
```

```cpp
int sum(const vector<int>& a, int i) { return i == (int)a.size() ? 0 : a[i] + sum(a, i + 1); }   // base: past the end
```

> Remember: base case first, then make sure every recursive call moves **toward** it. A call that doesn't shrink the input never stops.

> **In real projects:** Walking a folder tree to total its size, rendering nested comments or menus, evaluating JSON/XML documents, and traversing an expression tree in a compiler are all naturally recursive.

## When should you think "recursion"?
| Signal in the problem | Shape |
|---|---|
| The input is defined in terms of itself (trees, nested brackets, linked lists) | Structural recursion |
| "f(n) depends on f(n − 1)" | Reduce by one |
| You can cut the input in half and combine | Divide and conquer |
| A grammar or nested expression to evaluate | Recursive descent parsing |
| The same sub-call repeats many times | Recursion + memoization (→ DP) |
| "All combinations / all ways" | Backtracking (its own lesson) |

## The call stack
Each call gets a **stack frame** holding its parameters and local variables. A frame stays on the stack until its call returns, so the stack depth equals the deepest chain of unfinished calls. The **space** cost of recursion is that depth.

The stack is small (about 1 MB per thread in .NET, by default). Recursing about 10,000–100,000 levels deep throws a `StackOverflowException`, which **cannot be caught** in .NET and kills the process. Java throws `StackOverflowError`, and Python stops at a recursion limit of about 1,000 by default.

```text
Sum([4, 7, 1], 0)
 └─ 4 + Sum(.., 1)
         └─ 7 + Sum(.., 2)
                 └─ 1 + Sum(.., 3)  → 0      (base case)
                 ← 1
         ← 8
 ← 12
```

> Remember: recursion depth = extra space. A recursion that goes n levels deep uses O(n) memory even if it allocates nothing.

> **In real projects:** Parsing untrusted, deeply nested input (JSON bombs) recursively can crash a server; that's why `System.Text.Json` has a `MaxDepth` setting (64 by default).

## Pattern 1 — Reduce by one
Handle one element, recurse on the rest. This covers linked lists (head + rest), strings (first char + rest) and counting down `n → n − 1`. Two-ended versions shrink from both sides at once, as in reversing a string in place.

```csharp
void Reverse(char[] s, int l, int r)
{
    if (l >= r) return;                       // base: 0 or 1 chars left
    (s[l], s[r]) = (s[r], s[l]);
    Reverse(s, l + 1, r - 1);                 // smaller problem
}
```

```java
void reverse(char[] s, int l, int r) {
    if (l >= r) return;                       // base: 0 or 1 chars left
    char t = s[l]; s[l] = s[r]; s[r] = t;
    reverse(s, l + 1, r - 1);                 // smaller problem
}
```

```python
def reverse(s, l, r):
    if l >= r:                                # base: 0 or 1 chars left
        return
    s[l], s[r] = s[r], s[l]
    reverse(s, l + 1, r - 1)                  # smaller problem
```

```cpp
void reverse(string& s, int l, int r) {
    if (l >= r) return;                       // base: 0 or 1 chars left
    swap(s[l], s[r]);
    reverse(s, l + 1, r - 1);                 // smaller problem
}
```

On a linked list, "the rest" is `head.next`: solve it recursively, then fix up the first node or two. *Swap Nodes in Pairs* swaps the first two nodes and attaches `SwapPairs(third)`.

> Remember: reduce-by-one recursion is O(n) deep. Fine for n = 1,000, dangerous for n = 1,000,000.

> **In real projects:** Recursive list processing is the default style in functional languages (F#, Haskell). In C# you'd usually write the loop, but the recursive version is often the clearest way to *design* the logic.

Practise with: *Reverse String*, *Power of Two*, *Swap Nodes in Pairs*, *Find the Winner of the Circular Game*.

## Pattern 2 — Halving (divide and conquer)
If the problem of size n can be answered from **one** problem of size n/2, the depth is only log n. Fast power is the classic case: `x^n = (x^(n/2))²`, times one extra `x` when n is odd.

```csharp
double Pow(double x, long n)
{
    if (n == 0) return 1;
    double half = Pow(x, n / 2);              // ONE recursive call, reused
    return n % 2 == 0 ? half * half : half * half * x;
}
```

```java
double pow(double x, long n) {
    if (n == 0) return 1;
    double half = pow(x, n / 2);              // ONE recursive call, reused
    return n % 2 == 0 ? half * half : half * half * x;
}
```

```python
def pow_(x, n):
    if n == 0:
        return 1.0
    half = pow_(x, n // 2)                    # ONE recursive call, reused
    return half * half if n % 2 == 0 else half * half * x
```

```cpp
double power(double x, long long n) {        // "pow" is taken by <cmath>
    if (n == 0) return 1;
    double half = power(x, n / 2);            // ONE recursive call, reused
    return n % 2 == 0 ? half * half : half * half * x;
}
```

Calling `Pow(x, n/2)` **twice** instead of storing `half` turns O(log n) back into O(n). With two halves that are genuinely different (merge sort, *Different Ways to Add Parentheses*), you split, solve both and combine.

> Remember: halving gives O(log n) depth. Make sure you don't recompute the same half twice.

> **In real projects:** Modular fast exponentiation is at the heart of RSA and Diffie–Hellman. Merge sort, quicksort and binary search are all divide and conquer.

Practise with: *Pow(x, n)*, *K-th Symbol in Grammar*, *Different Ways to Add Parentheses*.

## Pattern 3 — Recursion trees and memoization
When a function calls itself **more than once**, the calls form a tree. Naive Fibonacci calls `F(n−1)` and `F(n−2)`, so the tree has about 2ⁿ nodes, even though there are only n different inputs. **Memoization** stores each answer the first time it's computed, so every distinct input is solved once.

```csharp
var memo = new Dictionary<int, long>();
long Fib(int n)
{
    if (n < 2) return n;
    if (memo.TryGetValue(n, out var v)) return v;
    return memo[n] = Fib(n - 1) + Fib(n - 2);
}
```

```java
Map<Integer, Long> memo = new HashMap<>();
long fib(int n) {
    if (n < 2) return n;
    Long v = memo.get(n);
    if (v != null) return v;
    long r = fib(n - 1) + fib(n - 2);
    memo.put(n, r);
    return r;
}
```

```python
@functools.cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

```cpp
unordered_map<int, long long> memo;
long long fib(int n) {
    if (n < 2) return n;
    auto it = memo.find(n);
    if (it != memo.end()) return it->second;
    long long r = fib(n - 1) + fib(n - 2);
    memo[n] = r;
    return r;
}
```

Time with memoization = (number of distinct states) × (work per state). Here that's n × O(1) = O(n). This is exactly **top-down dynamic programming**; the DP lessons build on it.

> Remember: if you draw the recursion tree and see the **same arguments** in several places, add a memo.

> **In real projects:** Memoization is caching: `IMemoryCache` around an expensive lookup, React's `useMemo`, and query-plan caches in databases all use the same "compute once, reuse" idea.

Practise with: *Fibonacci Number*, *Different Ways to Add Parentheses*.

## Pattern 4 — Parsing nested structures
Nested input like `3[a2[c]]` or `&(t,|(f,t))` is defined recursively, so a recursive parser mirrors it directly. Keep a shared **index** into the string. Each call reads one piece; when it meets an opening bracket it calls itself to read the inside, and it returns when it reaches the matching closing bracket.

```csharp
int i = 0;
string Decode(string s)
{
    var sb = new StringBuilder();
    int k = 0;
    while (i < s.Length && s[i] != ']')
    {
        char c = s[i++];
        if (char.IsDigit(c)) k = k * 10 + (c - '0');
        else if (c == '[') { string inner = Decode(s); i++; sb.Append(string.Concat(Enumerable.Repeat(inner, k))); k = 0; }
        else sb.Append(c);
    }
    return sb.ToString();
}
```

```java
int i = 0;
String decode(String s) {
    StringBuilder sb = new StringBuilder();
    int k = 0;
    while (i < s.length() && s.charAt(i) != ']') {
        char c = s.charAt(i++);
        if (Character.isDigit(c)) k = k * 10 + (c - '0');
        else if (c == '[') { String inner = decode(s); i++; sb.append(inner.repeat(k)); k = 0; }
        else sb.append(c);
    }
    return sb.toString();
}
```

```python
def decode(s):
    i = 0
    def parse():
        nonlocal i
        out, k = [], 0
        while i < len(s) and s[i] != ']':
            c = s[i]; i += 1
            if c.isdigit():
                k = k * 10 + int(c)
            elif c == '[':
                inner = parse(); i += 1           # skip ']'
                out.append(inner * k); k = 0
            else:
                out.append(c)
        return ''.join(out)
    return parse()
```

```cpp
size_t i = 0;
string decode(const string& s) {
    string out;
    int k = 0;
    while (i < s.size() && s[i] != ']') {
        char c = s[i++];
        if (isdigit(c)) k = k * 10 + (c - '0');
        else if (c == '[') { string inner = decode(s); i++; while (k-- > 0) out += inner; k = 0; }
        else out += c;
    }
    return out;
}
```

> Remember: one function per kind of thing in the grammar, and a shared index that only ever moves forward. That's a **recursive descent parser**.

> **In real projects:** The C# compiler (Roslyn), most JSON parsers, template engines and SQL parsers are hand-written recursive descent parsers.

Practise with: *Decode String*, *Parsing A Boolean Expression*.

## Recursion vs iteration
Every recursion can be rewritten with a loop and an explicit stack. Tail-shaped recursion, where the recursive call is the last thing done, becomes a plain loop. Note that neither C# nor Java nor Python reliably optimises tail calls.

| | Recursion | Loop (+ explicit stack) |
|---|---|---|
| Clarity for trees and nested input | Usually clearer | More bookkeeping |
| Extra space | O(depth) on the call stack | O(depth) on the heap, or O(1) |
| Risk | Stack overflow on deep input | None from depth |
| Speed | Call overhead per level | Slightly faster |

Rule of thumb: recurse when the depth is bounded by something small (log n, a tree's height, the nesting depth of a string). Use a loop when the depth could be as large as n with n in the hundreds of thousands.

## Complexity at a glance
| Shape | Time | Space (stack) |
|---|---|---|
| Reduce by one, O(1) work per call | O(n) | O(n) |
| Halving, one call (fast power) | O(log n) | O(log n) |
| Two calls on n − 1 / n − 2, no memo | O(2ⁿ) | O(n) |
| Same, with memo | O(n) | O(n) |
| Split in halves + linear merge | O(n log n) | O(log n) |

## Common mistakes
- **Missing or wrong base case**, for example handling `n == 1` but not `n == 0`, or negative inputs.
- **Not shrinking the input**, so the recursion never reaches the base case.
- **Recomputing the same sub-call**, like `Pow(x, n/2) * Pow(x, n/2)`, or Fibonacci without a memo.
- **Overflow at the edges:** `-n` when `n = int.MinValue`. Use `long`.
- **Forgetting to use the return value:** calling `Solve(rest)` but not attaching the result.
- **Mutable shared state** (like a parser's index) that isn't advanced past a closing bracket.

## How to practise this lesson
For every problem, first write three lines in plain words: *base case*, *how the input shrinks*, *how to combine*. Only then write code. Draw the recursion tree for small inputs; it shows the complexity and any repeated sub-calls. Do the easy problems recursively even if a loop is shorter, because the point is the habit. Then the medium and hard ones add halving, memoization and parsing. Backtracking, trees and DP all build on this lesson.

## Interview answers
**What are the parts of a recursive function?**
A base case that's answered directly, and a recursive case that calls the function on a strictly smaller input and combines the result. You must also guarantee progress: every call moves closer to a base case. Then you can trust the recursive call (the "leap of faith") and focus only on one level.

**What happens on the call stack, and what causes a stack overflow?**
Each call pushes a frame with its arguments, locals and return address; the frame is popped when the call returns. Deep recursion (a missing base case, or a reduce-by-one recursion over a huge input) keeps pushing frames until the thread's stack, about 1 MB in .NET, runs out. In .NET a `StackOverflowException` can't be caught and terminates the process, so for large depths use a loop or an explicit `Stack<T>`.

**Why is naive recursive Fibonacci slow, and how does memoization fix it?**
`F(n)` calls `F(n−1)` and `F(n−2)`, and those overlap, so the call tree has about φⁿ ≈ 1.6ⁿ nodes while there are only n distinct inputs. Memoization stores each `F(k)` the first time it's computed and returns the stored value afterwards, which makes it O(n) time and O(n) space. An iterative version keeping just the last two values is O(1) space.

**When would you convert recursion into iteration?**
When the depth can be large (proportional to the input size in the hundreds of thousands), since that risks stack overflow. Also in hot paths where call overhead matters, or when it's tail recursion that's trivially a loop. Keep recursion for naturally nested data with bounded depth (trees, parsers, divide and conquer), where it's much clearer.
