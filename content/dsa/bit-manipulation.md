## Bitwise operators in C#
`&` AND, `|` OR, `^` XOR, `~` NOT, `<<` left shift (×2), `>>` right shift (÷2).

```csharp
bool isOdd = (n & 1) == 1;
bool isPowerOfTwo = n > 0 && (n & (n - 1)) == 0;
```

## XOR tricks
`a ^ a = 0` and `a ^ 0 = a`, so XOR-ing everything cancels out pairs.

```csharp
int SingleNumber(int[] nums) => nums.Aggregate(0, (acc, x) => acc ^ x);
```

## Counting set bits
```csharp
int HammingWeight(uint n) { int c = 0; while (n != 0) { n &= n - 1; c++; } return c; }  // drops the lowest set bit
int builtIn = System.Numerics.BitOperations.PopCount(13u);   // 3
```

## Masks
Use an int as a set of up to 32 flags: set bit `i` with `mask |= 1 << i`, test with `(mask >> i & 1) == 1`. Bitmask DP and subset enumeration use this.
