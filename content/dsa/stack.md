## Stack<T> in C#
```csharp
var st = new Stack<int>();
st.Push(1); st.Push(2);
int top = st.Peek(); int popped = st.Pop();
```

```java
Deque<Integer> st = new ArrayDeque<>();   // preferred over the legacy Stack class
st.push(1); st.push(2);
int top = st.peek(); int popped = st.pop();
```

```python
st = []                                  # a list is a stack
st.append(1); st.append(2)
top = st[-1]; popped = st.pop()
```

> **In real projects:** Undo/redo in editors and the browser back button.

## Matching brackets
```csharp
bool IsValid(string s)
{
    var st = new Stack<char>();
    var pairs = new Dictionary<char, char> { [')'] = '(', [']'] = '[', ['}'] = '{' };
    foreach (var c in s)
    {
        if (!pairs.ContainsKey(c)) st.Push(c);
        else if (st.Count == 0 || st.Pop() != pairs[c]) return false;
    }
    return st.Count == 0;
}
```

```java
boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');
    for (char c : s.toCharArray()) {
        if (!pairs.containsKey(c)) st.push(c);
        else if (st.isEmpty() || st.pop() != pairs.get(c)) return false;
    }
    return st.isEmpty();
}
```

```python
def is_valid(s):
    st, pairs = [], {")": "(", "]": "[", "}": "{"}
    for c in s:
        if c not in pairs:
            st.append(c)
        elif not st or st.pop() != pairs[c]:
            return False
    return not st
```

> **In real projects:** Code editors highlight matching braces and validate JSON/HTML nesting.

## Monotonic stack
Keep the stack increasing or decreasing to find the "next greater/smaller element" in O(n).

```csharp
int[] DailyTemperatures(int[] t)
{
    var res = new int[t.Length]; var st = new Stack<int>();   // indexes, temps decreasing
    for (int i = 0; i < t.Length; i++)
    {
        while (st.Count > 0 && t[st.Peek()] < t[i]) { int j = st.Pop(); res[j] = i - j; }
        st.Push(i);
    }
    return res;
}
```

```java
int[] dailyTemperatures(int[] t) {
    int[] res = new int[t.length]; Deque<Integer> st = new ArrayDeque<>();   // indexes, temps decreasing
    for (int i = 0; i < t.length; i++) {
        while (!st.isEmpty() && t[st.peek()] < t[i]) { int j = st.pop(); res[j] = i - j; }
        st.push(i);
    }
    return res;
}
```

```python
def daily_temperatures(t):
    res, st = [0] * len(t), []         # st: indexes, temps decreasing
    for i, temp in enumerate(t):
        while st and t[st[-1]] < temp:
            j = st.pop()
            res[j] = i - j
        st.append(i)
    return res
```

> **In real projects:** Stock-span problems: "how many days until a warmer temperature / higher price".

## Expression evaluation
Reverse Polish Notation: push numbers; on an operator, pop two, compute, push the result.

> Pattern hint: brackets, "next greater", undo/history, nested structures → stack.

> **In real projects:** Calculators, formula engines in spreadsheets and rule engines evaluate expressions with stacks.
