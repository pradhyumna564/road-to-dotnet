## Bitwise operators in C#
`&` AND, `|` OR, `^` XOR, `~` NOT, `<<` left shift (×2), `>>` right shift (÷2).

```csharp
bool isOdd = (n & 1) == 1;
bool isPowerOfTwo = n > 0 && (n & (n - 1)) == 0;
```

> **In real projects:** `[Flags] enum Permissions { Read = 1, Write = 2, Delete = 4 }` stores many yes/no flags in one int.

## XOR tricks
`a ^ a = 0` and `a ^ 0 = a`, so XOR-ing everything cancels out pairs.

```csharp
int SingleNumber(int[] nums) => nums.Aggregate(0, (acc, x) => acc ^ x);
```

> **In real projects:** Checksums and simple parity checks in network protocols and RAID storage.

## Counting set bits
```csharp
int HammingWeight(uint n) { int c = 0; while (n != 0) { n &= n - 1; c++; } return c; }  // drops the lowest set bit
int builtIn = System.Numerics.BitOperations.PopCount(13u);   // 3
```

> **In real projects:** Counting how many permissions or feature flags a user has enabled.

## Masks
Use an int as a set of up to 32 flags: set bit `i` with `mask |= 1 << i`, test with `(mask >> i & 1) == 1`. Bitmask DP and subset enumeration use this.

> **In real projects:** IP subnet masks (192.168.1.0/24) decide whether two machines are on the same network.
