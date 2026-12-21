## Matrix rotation and spiral order
Rotate 90° clockwise in place = **transpose**, then **reverse each row**.

```csharp
void Rotate(int[][] m)
{
    int n = m.Length;
    for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) (m[i][j], m[j][i]) = (m[j][i], m[i][j]);
    foreach (var row in m) Array.Reverse(row);
}
```

```java
void rotate(int[][] m) {
    int n = m.length;
    for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) { int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t; }
    for (int[] row : m) for (int l = 0, r = n - 1; l < r; l++, r--) { int t = row[l]; row[l] = row[r]; row[r] = t; }
}
```

```python
def rotate(m):
    n = len(m)
    for i in range(n):
        for j in range(i + 1, n):
            m[i][j], m[j][i] = m[j][i], m[i][j]
    for row in m:
        row.reverse()
```

```cpp
void rotate(vector<vector<int>>& m) {
    int n = m.size();
    for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) swap(m[i][j], m[j][i]);   // transpose
    for (auto& row : m) reverse(row.begin(), row.end());                                   // mirror each row
}
```
Spiral: keep four boundaries (top, bottom, left, right) and shrink them after each side.

> **In real projects:** Image rotation in photo apps, and rotating game boards.

## Modulo and overflow
`int` max is ~2.1 billion. Use `long` for products, and `% 1_000_000_007` when a problem says "return the answer modulo 10⁹+7". `checked { }` throws on overflow instead of wrapping silently.

> **In real projects:** Hash table bucket indexes, round-robin selection and avoiding int overflow in totals.

## Fast power
x^n in O(log n): square the base and halve the exponent.

```csharp
double MyPow(double x, long n)
{
    if (n < 0) { x = 1 / x; n = -n; }
    double res = 1;
    while (n > 0) { if ((n & 1) == 1) res *= x; x *= x; n >>= 1; }
    return res;
}
```

```java
double myPow(double x, long n) {
    if (n < 0) { x = 1 / x; n = -n; }
    double res = 1;
    while (n > 0) { if ((n & 1) == 1) res *= x; x *= x; n >>= 1; }
    return res;
}
```

```python
def my_pow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    res = 1.0
    while n:
        if n & 1:
            res *= x
        x *= x
        n >>= 1
    return res
```

```cpp
double myPow(double x, long long n) {             // long long: -(-2^31) overflows int
    if (n < 0) { x = 1 / x; n = -n; }
    double res = 1;
    while (n > 0) { if (n & 1) res *= x; x *= x; n >>= 1; }
    return res;
}
```

> **In real projects:** Modular exponentiation is at the heart of RSA encryption used by HTTPS.
