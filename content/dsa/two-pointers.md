## Opposite-end pointers
Start at both ends and move inward. Works on sorted arrays and palindromes.

```csharp
bool IsPalindrome(string s)
{
    int l = 0, r = s.Length - 1;
    while (l < r)
    {
        if (!char.IsLetterOrDigit(s[l])) { l++; continue; }
        if (!char.IsLetterOrDigit(s[r])) { r--; continue; }
        if (char.ToLower(s[l]) != char.ToLower(s[r])) return false;
        l++; r--;
    }
    return true;
}
```

## Fast and slow pointers
One pointer moves 2 steps, the other 1. Detects cycles and finds the middle of a linked list.

## Sorted input tricks
On a sorted array: if the sum is too small, move left up; too big, move right down. 3Sum = sort, then fix one number and two-pointer the rest — O(n²).

> Pattern hint: sorted array + pair/triplet → two pointers. Also "in-place" removal.
