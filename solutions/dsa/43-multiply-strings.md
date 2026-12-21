# 43. Multiply Strings
note: Grade-school multiplication: digit i × digit j lands at positions i + j and i + j + 1 of the result array.

## Problem
Multiply two non-negative integers given as strings and return the product as a string, without converting the whole inputs to numbers.

## Hint 1
Do it the way you'd multiply on paper, one digit pair at a time.

## Hint 2
The product of num1[i] and num2[j] contributes to result positions i + j (carry) and i + j + 1 (units) in an array of length m + n.

## Hint 3
Loop from the right, add each product to pos[i + j + 1], then push the tens into pos[i + j]. Finally skip leading zeros.

## Starter
```csharp
public class Solution {
    public string Multiply(string num1, string num2) {
        
    }
}
```

```java
class Solution {
    public String multiply(String num1, String num2) {
        
    }
}
```

```python
class Solution:
    def multiply(self, num1: str, num2: str) -> str:
        pass
```

```cpp
class Solution {
public:
    string multiply(string num1, string num2) {

    }
};
```

## Solution
```csharp
public class Solution {
    public string Multiply(string num1, string num2) {
        int m = num1.Length, n = num2.Length;
        var pos = new int[m + n];
        for (int i = m - 1; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                int sum = (num1[i] - '0') * (num2[j] - '0') + pos[i + j + 1];
                pos[i + j + 1] = sum % 10;
                pos[i + j] += sum / 10;
            }
        var sb = new StringBuilder();
        foreach (var d in pos) if (sb.Length > 0 || d != 0) sb.Append(d);
        return sb.Length == 0 ? "0" : sb.ToString();
    }
}
```

```java
class Solution {
    public String multiply(String num1, String num2) {
        int m = num1.length(), n = num2.length();
        int[] pos = new int[m + n];
        for (int i = m - 1; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                int sum = (num1.charAt(i) - '0') * (num2.charAt(j) - '0') + pos[i + j + 1];
                pos[i + j + 1] = sum % 10;
                pos[i + j] += sum / 10;
            }
        StringBuilder sb = new StringBuilder();
        for (int d : pos) if (sb.length() > 0 || d != 0) sb.append(d);
        return sb.length() == 0 ? "0" : sb.toString();
    }
}
```

```python
class Solution:
    def multiply(self, num1: str, num2: str) -> str:
        m, n = len(num1), len(num2)
        pos = [0] * (m + n)
        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                total = int(num1[i]) * int(num2[j]) + pos[i + j + 1]
                pos[i + j + 1] = total % 10
                pos[i + j] += total // 10
        out = "".join(map(str, pos)).lstrip("0")
        return out or "0"
```

```cpp
class Solution {
public:
    string multiply(string num1, string num2) {
        int m = num1.size(), n = num2.size();
        vector<int> pos(m + n, 0);                 // digit i*j lands in pos[i+j+1]
        for (int i = m - 1; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                int sum = (num1[i] - '0') * (num2[j] - '0') + pos[i + j + 1];
                pos[i + j + 1] = sum % 10;
                pos[i + j] += sum / 10;
            }
        string out;
        for (int d : pos) if (!out.empty() || d != 0) out += (char)('0' + d);   // skip leading zeros
        return out.empty() ? "0" : out;
    }
};
```

## Explain
**Time** O(m · n), **space** O(m + n).
