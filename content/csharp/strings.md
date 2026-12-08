## String immutability
A `string` can never change. Every "change" makes a new string.

```csharp
string s = "abc";
s += "d";       // creates a new string "abcd"; the old one is garbage
```

## StringBuilder
Use it when building a string in a loop.

```csharp
var sb = new StringBuilder();
for (int i = 0; i < 1000; i++) sb.Append(i).Append(',');
string result = sb.ToString();
```

## Interpolation and formatting
```csharp
decimal price = 1999.5m;
Console.WriteLine($"Price: {price:C}");           // currency
Console.WriteLine($"{DateTime.Now:yyyy-MM-dd}");
Console.WriteLine($"{"Name",-10}|{42,5}");        // alignment
```

## String comparison and culture
```csharp
string.Equals("abc", "ABC", StringComparison.OrdinalIgnoreCase); // true
```
Use `Ordinal` for keys, codes and identifiers; culture-aware comparison only for text shown to users.

## Span-based parsing
`ReadOnlySpan<char>` lets you slice a string without allocating new strings.

```csharp
ReadOnlySpan<char> line = "42,Asha".AsSpan();
int comma = line.IndexOf(',');
int id = int.Parse(line[..comma]);    // no substring allocation
```

## Interview answers
- **Why are strings immutable?** Thread safety, safe use as dictionary keys, and string interning (identical literals share one instance).
- **When StringBuilder?** When concatenating in a loop or many times — each `+` would allocate a new string, giving O(n²) work.
