# 901. Online Stock Span
note: Stack of (price, span) with decreasing prices; a new price absorbs every top with price ≤ it, adding their spans to its own.
tags: Stack, Design, Monotonic Stack, Data Stream

## Problem
Design `StockSpanner`. Each call `next(price)` gives today's price and returns today's **span**: the number of consecutive days, ending today and going backwards, on which the price was **less than or equal to** today's price. Today counts.

## Examples
**Example 1**
```text
Input:  next(7), next(3), next(4), next(4), next(9), next(2)
Output: 1, 1, 2, 3, 5, 1
```
On the second 4, the span covers 4, 4 and 3 (three days); the 7 before them is higher, so it stops there. On 9, all five days so far are ≤ 9, so the span is 5. On 2, only today counts.

**Example 2**
```text
Input:  next(10), next(10), next(10)
Output: 1, 2, 3
```
Equal prices extend the span.

## Constraints
- 1 ≤ price ≤ 10^5
- At most 10^4 calls to `next`.

## Hint 1
Scanning back over every previous day is O(n) per call. Once a day has been "covered" by a higher or equal later price, will any future query need to look at it on its own?

## Hint 2
No: any future price that reaches past the covering day also covers everything it covered. So merge covered days into the day that covered them.

## Hint 3
Keep a stack of `(price, span)` with decreasing prices. For a new price, pop while `top.price ≤ price`, adding each popped span to today's span (which starts at 1). Push `(price, span)`.

## Starter
```csharp
public class StockSpanner {

    public StockSpanner() {
        
    }

    public int Next(int price) {
        
    }
}
```

```java
class StockSpanner {

    public StockSpanner() {
        
    }

    public int next(int price) {
        
    }
}
```

```python
class StockSpanner:
    def __init__(self):
        pass

    def next(self, price: int) -> int:
        pass
```

```cpp
class StockSpanner {
public:
    int next(int price) {

    }
};
```

## Tests
- `(lambda s: [s.next(p) for p in [7, 3, 4, 4, 9, 2]])(StockSpanner())` => `[1, 1, 2, 3, 5, 1]`
- `(lambda s: [s.next(p) for p in [10, 10, 10]])(StockSpanner())` => `[1, 2, 3]`
- `(lambda s: [s.next(p) for p in [100, 80, 60, 70, 60, 75, 85]])(StockSpanner())` => `[1, 1, 1, 2, 1, 4, 6]`

## Understanding
The span is "distance back to the previous **strictly greater** price", a previous-greater query. The stream is online (answers are needed immediately), which suits a stack, because it only ever looks backwards. Note the `≤`: equal prices are absorbed.

## Approach 1: Store every price, scan back
```csharp
public class StockSpanner {
    private readonly List<int> prices = new();
    public int Next(int price) {
        prices.Add(price);
        int span = 0;
        for (int i = prices.Count - 1; i >= 0 && prices[i] <= price; i--) span++;
        return span;
    }
}
```

```java
class StockSpanner {
    private final List<Integer> prices = new ArrayList<>();
    public int next(int price) {
        prices.add(price);
        int span = 0;
        for (int i = prices.size() - 1; i >= 0 && prices.get(i) <= price; i--) span++;
        return span;
    }
}
```

```python
class StockSpanner:
    def __init__(self):
        self.prices = []

    def next(self, price: int) -> int:
        self.prices.append(price)
        span = 0
        for p in reversed(self.prices):
            if p > price:
                break
            span += 1
        return span
```

```cpp
class StockSpanner {
    vector<int> prices;
public:
    int next(int price) {
        prices.push_back(price);
        int span = 0;
        for (int i = (int)prices.size() - 1; i >= 0 && prices[i] <= price; i--) span++;
        return span;
    }
};
```

### Complexity
- **Time:** O(n) per call, O(n²) in total for a rising market.
- **Space:** O(n)

## Approach 2: Monotonic stack of (price, span)
### Algorithm
1. `span = 1`.
2. While the stack is non-empty and `top.price ≤ price`: `span += top.span`, pop.
3. Push `(price, span)` and return `span`.

```csharp
public class StockSpanner {
    private readonly Stack<(int price, int span)> st = new();
    public int Next(int price) {
        int span = 1;
        while (st.Count > 0 && st.Peek().price <= price) span += st.Pop().span;
        st.Push((price, span));
        return span;
    }
}
```

```java
class StockSpanner {
    private final Deque<int[]> st = new ArrayDeque<>();     // {price, span}
    public int next(int price) {
        int span = 1;
        while (!st.isEmpty() && st.peek()[0] <= price) span += st.pop()[1];
        st.push(new int[]{price, span});
        return span;
    }
}
```

```python
class StockSpanner:
    def __init__(self):
        self.st = []                      # (price, span), prices decreasing

    def next(self, price: int) -> int:
        span = 1
        while self.st and self.st[-1][0] <= price:
            span += self.st.pop()[1]
        self.st.append((price, span))
        return span
```

```cpp
class StockSpanner {
    stack<pair<int, int>> st;                      // {price, span it already covers}
public:
    int next(int price) {
        int span = 1;
        while (!st.empty() && st.top().first <= price) { span += st.top().second; st.pop(); }
        st.push({price, span});
        return span;
    }
};
```

### Dry run — 7, 3, 4, 4, 9, 2
| price | popped (price, span) | span | stack after |
|-------|----------------------|------|-------------|
| 7 | | 1 | (7,1) |
| 3 | | 1 | (7,1) (3,1) |
| 4 | (3,1) | 2 | (7,1) (4,2) |
| 4 | (4,2) | 3 | (7,1) (4,3) |
| 9 | (4,3), (7,1) | 5 | (9,5) |
| 2 | | 1 | (9,5) (2,1) |

### Complexity
- **Time:** O(1) amortised per call — each price is pushed once and popped at most once.
- **Space:** O(n)

## Explain
Give Approach 2. The span stored with each entry is what makes it work: a popped entry carries the days it had already absorbed, so nothing is counted twice and nothing is revisited. In an interview, say "previous greater element, online" and you've named the pattern.
