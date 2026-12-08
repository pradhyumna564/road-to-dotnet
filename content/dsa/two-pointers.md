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

```java
boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        if (!Character.isLetterOrDigit(s.charAt(l))) { l++; continue; }
        if (!Character.isLetterOrDigit(s.charAt(r))) { r--; continue; }
        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
        l++; r--;
    }
    return true;
}
```

```python
def is_palindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        if not s[l].isalnum():
            l += 1
        elif not s[r].isalnum():
            r -= 1
        elif s[l].lower() != s[r].lower():
            return False
        else:
            l, r = l + 1, r - 1
    return True
```

> **In real projects:** Checking palindromes, or pairing items from two ends of a sorted price list.

## Fast and slow pointers
One pointer moves 2 steps, the other 1. Detects cycles and finds the middle of a linked list.

> **In real projects:** Finding the middle of a list for pagination previews, or detecting cycles.

## Sorted input tricks
On a sorted array: if the sum is too small, move left up; too big, move right down. 3Sum = sort, then fix one number and two-pointer the rest — O(n²).

> Pattern hint: sorted array + pair/triplet → two pointers. Also "in-place" removal.

> **In real projects:** Merging two sorted lists of transactions from two banks in one pass.
