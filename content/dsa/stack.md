## Stack<T> in C#
```csharp
var st = new Stack<int>();
st.Push(1); st.Push(2);
int top = st.Peek(); int popped = st.Pop();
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

> **In real projects:** Stock-span problems: "how many days until a warmer temperature / higher price".

## Expression evaluation
Reverse Polish Notation: push numbers; on an operator, pop two, compute, push the result.

> Pattern hint: brackets, "next greater", undo/history, nested structures → stack.

> **In real projects:** Calculators, formula engines in spreadsheets and rule engines evaluate expressions with stacks.
