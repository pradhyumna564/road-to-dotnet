## Creating strings and the String pool

**In plain words:** A `String` is an object holding a sequence of characters. Java keeps a special area called the **String pool** (inside the heap) where string **literals** are stored once and reused. `String a = "java"` uses the pool; `new String("java")` always makes a brand-new object outside it.

```text
Heap
┌───────────────────────────────────────────────┐
│  String pool                                  │
│   ┌────────┐                                  │
│   │ "java" │ ◀── a, b, d (d = c.intern())     │
│   └────────┘                                  │
│                                               │
│   ┌────────┐                                  │
│   │ "java" │ ◀── c  (new String("java"))      │
│   └────────┘                                  │
└───────────────────────────────────────────────┘
```

```java
public class Main {
    public static void main(String[] args) {
        String a = "java";                    // literal: stored in the String pool
        String b = "java";                    // same literal: reuses the pooled object
        String c = new String("java");        // new: always a fresh object
        String d = c.intern();                // intern(): returns the pooled copy

        System.out.println("a == b: " + (a == b));
        System.out.println("a == c: " + (a == c));
        System.out.println("a.equals(c): " + a.equals(c));
        System.out.println("a == d: " + (a == d));

        String e = "ja" + "va";               // two literals: joined at COMPILE time -> pooled
        String part = "ja";
        String f = part + "va";               // a variable is involved: joined at RUN time -> new object
        System.out.println("a == e: " + (a == e) + ", a == f: " + (a == f));
    }
}
```

**Output**

```text
a == b: true
a == c: false
a.equals(c): true
a == d: true
a == e: true, a == f: false
```

> **Real life:** The pool is like a college library's single copy of a reference book that everyone shares, instead of buying a new copy for each student. That only works because nobody is allowed to write in it (immutability).

> Remember: Literals live in the String pool and are shared; new String(...) always creates a separate object. Compare contents with equals().

> **In real projects:** You almost never write `new String(...)`. The pool is an automatic memory saver for the thousands of repeated literals (keys, column names, messages) in a big app.

## Why String is immutable

**In plain words:** Once a `String` object is created, its characters can never change. Methods like `toUpperCase()`, `replace()` and `concat()` **return a new String**; the original stays exactly as it was.

```java
public class Main {
    public static void main(String[] args) {
        String name = "asha";
        name.toUpperCase();                           // creates "ASHA" and throws it away
        System.out.println("after toUpperCase(): " + name);
        name = name.toUpperCase();                    // keep the new String
        System.out.println("after name = name.toUpperCase(): " + name);

        String s1 = "hello";
        String s2 = s1;                               // both point to "hello"
        s1 = s1 + " world";                           // s1 now points to a NEW String
        System.out.println("s1 = " + s1 + ", s2 = " + s2);

        String key = "user:42";
        int before = key.hashCode();
        String other = key.replace("42", "43");       // also returns a new String
        System.out.println("key unchanged: " + key + ", hash stable: " + (before == key.hashCode()) + ", new: " + other);
    }
}
```

**Output**

```text
after toUpperCase(): asha
after name = name.toUpperCase(): ASHA
s1 = hello world, s2 = hello
key unchanged: user:42, hash stable: true, new: user:43
```

Why Java's designers made it immutable:
1. **The String pool works.** Sharing one `"java"` object is only safe if nobody can change it.
2. **Security.** File paths, URLs, usernames and class names are Strings; nobody can modify one after it has been checked.
3. **Thread safety.** Immutable objects can be shared between threads with no locks.
4. **Fast hashing.** The hash code is computed once and cached, which makes Strings great `HashMap` keys.

> **Watch out:** `s.toUpperCase();` on its own line does nothing useful. Always use the returned value.

> Remember: Strings never change; every "modifying" method returns a new String. That's what makes the pool, hashing and thread-safety work.

> **In real projects:** Because Strings are immutable, passwords are often kept in a `char[]` (which can be wiped after use) instead of a `String` that may linger in memory until GC.

## Comparing strings: ==, equals, equalsIgnoreCase and compareTo

**In plain words:** `==` checks whether two variables point to the **same object**. `equals()` checks whether the **characters are the same**, which is almost always what you want. `compareTo()` gives alphabetical (dictionary) order: negative if this string comes first, 0 if equal, positive if it comes after.

```java
public class Main {
    public static void main(String[] args) {
        String input = new String("Admin");                   // e.g. typed by a user
        System.out.println("== \"Admin\": " + (input == "Admin"));
        System.out.println("equals(\"Admin\"): " + input.equals("Admin"));
        System.out.println("equalsIgnoreCase(\"ADMIN\"): " + input.equalsIgnoreCase("ADMIN"));

        System.out.println("\"apple\".compareTo(\"banana\") = " + "apple".compareTo("banana"));
        System.out.println("\"cat\".compareTo(\"cat\") = " + "cat".compareTo("cat"));
        System.out.println("\"Zebra\".compareTo(\"apple\") = " + "Zebra".compareTo("apple") + " (uppercase sorts before lowercase)");

        String maybeNull = null;
        System.out.println("\"Admin\".equals(null-variable): " + "Admin".equals(maybeNull));   // literal first: null-safe
        try {
            maybeNull.equals("Admin");
        } catch (NullPointerException e) {
            System.out.println("maybeNull.equals(...) -> NullPointerException");
        }
    }
}
```

**Output**

```text
== "Admin": false
equals("Admin"): true
equalsIgnoreCase("ADMIN"): true
"apple".compareTo("banana") = -1
"cat".compareTo("cat") = 0
"Zebra".compareTo("apple") = -7 (uppercase sorts before lowercase)
"Admin".equals(null-variable): false
maybeNull.equals(...) -> NullPointerException
```

`compareTo` subtracts the first differing characters' codes: `'a' - 'b' = -1`, `'Z' (90) - 'a' (97) = -7`.

> **Watch out:** `==` on Strings sometimes "works" in small tests (both are pooled literals) and then fails with real input from a user, file or database. Never use `==` to compare String contents.

> Remember: == compares references, equals() compares characters, compareTo() gives sort order. Put the literal first ("x".equals(s)) to avoid NPEs.

> **In real projects:** `Objects.equals(a, b)` is the null-safe way to compare two variables. Sorting names uses `compareTo` or `Comparator.comparing(...)`, and case-insensitive sorts use `String.CASE_INSENSITIVE_ORDER`.

## Everyday String methods

**In plain words:** These cover 90% of string work in exercises and interviews. Positions start at 0, and `substring(begin, end)` includes `begin` but **excludes** `end`.

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        String s = "  Core Java, Placement Prep  ";
        String t = s.trim();
        System.out.println("[" + t + "] length " + t.length());
        System.out.println("charAt(0) = " + t.charAt(0) + ", indexOf(\"Java\") = " + t.indexOf("Java") + ", lastIndexOf('e') = " + t.lastIndexOf('e'));
        System.out.println("substring(5, 9) = " + t.substring(5, 9) + ", substring(11) = " + t.substring(11));
        System.out.println("contains(\"Prep\") = " + t.contains("Prep") + ", startsWith(\"Core\") = " + t.startsWith("Core") + ", endsWith(\"!\") = " + t.endsWith("!"));
        System.out.println("toUpperCase = " + t.toUpperCase() + ", replace = " + t.replace("Java", "C#"));
        System.out.println("split = " + Arrays.toString(t.split(", ")));
        System.out.println("toCharArray length = " + t.toCharArray().length + ", isEmpty(\"\") = " + "".isEmpty() + ", isBlank(\"  \") = " + "  ".isBlank());
        System.out.println("String.valueOf(3.5) + 1 = " + String.valueOf(3.5) + 1);
    }
}
```

**Output**

```text
[Core Java, Placement Prep] length 25
charAt(0) = C, indexOf("Java") = 5, lastIndexOf('e') = 23
substring(5, 9) = Java, substring(11) = Placement Prep
contains("Prep") = true, startsWith("Core") = true, endsWith("!") = false
toUpperCase = CORE JAVA, PLACEMENT PREP, replace = Core C#, Placement Prep
split = [Core Java, Placement Prep]
toCharArray length = 25, isEmpty("") = true, isBlank("  ") = true
String.valueOf(3.5) + 1 = 3.51
```

| Method | Returns |
|---|---|
| `length()` | number of characters |
| `charAt(i)` | the char at index i |
| `indexOf(x)` / `lastIndexOf(x)` | first / last position, or -1 |
| `substring(b, e)` | characters b to e-1 |
| `split(regex)` | `String[]` of pieces |
| `trim()` / `strip()` | without leading/trailing spaces |
| `replace(a, b)` | every a replaced by b |
| `toCharArray()` | a `char[]` copy you can modify |

> **Watch out:** `split` takes a **regular expression**: `"a.b".split(".")` returns an empty array, because `.` means "any character". Use `split("\\.")`. Also, `charAt` on an index ≥ `length()` throws `StringIndexOutOfBoundsException`.

> Remember: Indexes start at 0, substring's end is exclusive, split uses regex, and every method returns a new String.

> **In real projects:** Parsing CSV lines, cleaning user input (`trim`, `toLowerCase`), building keys (`"order:" + id`) and checking prefixes (`startsWith("/api")`) are daily tasks.

## StringBuilder and StringBuffer

**In plain words:** Because Strings are immutable, building one piece by piece with `+=` inside a loop creates a new String on every step. **`StringBuilder`** is a growable, *mutable* buffer: `append`, `insert`, `reverse` and `delete` change it in place, and `toString()` gives the final String. **`StringBuffer`** is the old thread-safe (synchronized) version, slower and rarely needed.

```java
public class Main {
    public static void main(String[] args) {
        String slow = "";
        for (int i = 1; i <= 5; i++) slow += i;          // 5 throwaway String objects

        StringBuilder sb = new StringBuilder();          // one buffer, changed in place
        for (int i = 1; i <= 5; i++) sb.append(i);
        System.out.println("slow = " + slow + ", sb = " + sb);

        sb.insert(0, "[").append("]");                   // methods return the builder: chainable
        System.out.println("insert/append: " + sb);
        sb.reverse();
        System.out.println("reverse: " + sb);

        sb.setLength(0);                                  // clear it
        sb.append("racecar");
        System.out.println("palindrome check: " + sb.toString().equals(new StringBuilder("racecar").reverse().toString()));
        sb.deleteCharAt(0).replace(0, 2, "AC");
        System.out.println("deleteCharAt + replace: " + sb + ", length " + sb.length());

        StringBuffer buffer = new StringBuffer("thread-safe");   // same methods, synchronized
        buffer.append("!");
        System.out.println(buffer);
    }
}
```

**Output**

```text
slow = 12345, sb = 12345
insert/append: [12345]
reverse: ]54321[
palindrome check: true
deleteCharAt + replace: ACecar, length 6
thread-safe!
```

| | String | StringBuilder | StringBuffer |
|---|---|---|---|
| Mutable? | No | Yes | Yes |
| Thread-safe? | Yes (immutable) | No | Yes (synchronized) |
| Speed for many changes | Slow | **Fast** | Slower than StringBuilder |
| Use for | Most values | Building strings in loops | Legacy code shared across threads |

> **Watch out:** `+` on a single line (`"Hi " + name + "!"`) is fine: the compiler optimises it. The problem is `+=` *inside loops*, which is O(n²) for long outputs.

> Remember: Building a string in a loop means StringBuilder. StringBuffer is the synchronized, slower twin.

> **In real projects:** StringBuilder is used for building CSV/report lines, SQL fragments and log messages; in DSA, it's how you build answers like reversed strings or paths efficiently.

## Formatting, joining and text blocks

**In plain words:** `String.format` fills a template, `String.join` glues a list with a separator, `repeat` (Java 11) repeats text, and **text blocks** (Java 15, `"""`) let you write multi-line strings like JSON or SQL without `\n` and escaped quotes.

```java
import java.util.List;

public class Main {
    public static void main(String[] args) {
        String name = "Asha";
        double cgpa = 8.4567;
        int rank = 7;
        System.out.println(String.format("%s | CGPA %.2f | rank %03d | %5.1f%%", name, cgpa, rank, 92.5));
        System.out.println(String.join(" -> ", List.of("Apply", "Test", "Interview", "Offer")));
        System.out.println("=".repeat(20));                         // Java 11
        System.out.println("[" + "  padded  ".strip() + "]");       // Java 11: Unicode-aware trim

        String json = """
            {
              "name": "Asha",
              "branch": "CSE"
            }""";                                                   // text block (Java 15)
        System.out.println(json);
    }
}
```

**Output**

```text
Asha | CGPA 8.46 | rank 007 |  92.5%
Apply -> Test -> Interview -> Offer
====================
[padded]
{
  "name": "Asha",
  "branch": "CSE"
}
```

Common format codes: `%s` text, `%d` integer, `%f` decimal (`%.2f` = 2 places), `%5d` width 5, `%-5s` left-aligned, `%03d` zero-padded, `%n` newline, `%%` a literal %.

> Remember: format for templates, join for lists, text blocks for multi-line JSON/SQL/HTML.

> **In real projects:** Text blocks keep SQL queries and JSON test data readable; `String.format` and `formatted()` build messages; loggers use `{}` placeholders instead (`log.info("Order {} placed", id)`).

## Classic string interview programs

**In plain words:** These five come up again and again in campus tests and first-round interviews. Each uses only the methods above.

```java
import java.util.Arrays;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    static boolean isPalindrome(String s) {
        String clean = s.toLowerCase().replaceAll("[^a-z0-9]", "");   // keep letters and digits
        int i = 0, j = clean.length() - 1;
        while (i < j) if (clean.charAt(i++) != clean.charAt(j--)) return false;
        return true;
    }

    static int countVowels(String s) {
        int count = 0;
        for (char ch : s.toLowerCase().toCharArray()) if ("aeiou".indexOf(ch) >= 0) count++;
        return count;
    }

    static boolean isAnagram(String a, String b) {
        char[] x = a.replace(" ", "").toLowerCase().toCharArray();
        char[] y = b.replace(" ", "").toLowerCase().toCharArray();
        Arrays.sort(x);
        Arrays.sort(y);
        return Arrays.equals(x, y);
    }

    static Map<Character, Integer> frequency(String s) {
        Map<Character, Integer> freq = new TreeMap<>();               // sorted keys for neat printing
        for (char ch : s.toCharArray()) freq.merge(ch, 1, Integer::sum);
        return freq;
    }

    static String reverseWords(String s) {
        String[] words = s.trim().split("\\s+");                      // one or more spaces
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) sb.append(words[i]).append(i > 0 ? " " : "");
        return sb.toString();
    }

    public static void main(String[] args) {
        System.out.println("palindrome(\"A man, a plan, a canal: Panama\") = " + isPalindrome("A man, a plan, a canal: Panama"));
        System.out.println("vowels in \"Placement Season\" = " + countVowels("Placement Season"));
        System.out.println("anagram(\"Listen\", \"Silent\") = " + isAnagram("Listen", "Silent"));
        System.out.println("frequency(\"banana\") = " + frequency("banana"));
        System.out.println("reverseWords(\"  java is   fun \") = \"" + reverseWords("  java is   fun ") + "\"");
    }
}
```

**Output**

```text
palindrome("A man, a plan, a canal: Panama") = true
vowels in "Placement Season" = 6
anagram("Listen", "Silent") = true
frequency("banana") = {a=3, b=1, n=2}
reverseWords("  java is   fun ") = "fun is java"
```

> Remember: Two pointers for palindromes, sort or count for anagrams, a Map for frequencies, split + StringBuilder for word reversal.

> **In real projects:** The same ideas power search normalisation (lower-case, strip punctuation), duplicate detection and simple text analytics. They're also LeetCode 125, 242 and 151 in the DSA track.

## Interview answers

**Why is String immutable in Java?**
For safety and efficiency. Immutability makes the String pool possible (shared literals can't be changed by one user), keeps security-sensitive values like file paths and URLs from changing after validation, makes Strings automatically thread-safe, and lets the hash code be cached, which makes them fast `HashMap` keys.

**What is the String pool?**
A special area in the heap where the JVM stores one copy of each string literal. When code uses a literal that already exists in the pool, it gets a reference to the existing object instead of a new one. `new String("x")` bypasses the pool; `intern()` returns the pooled copy.

**Difference between == and equals() for strings?**
`==` checks whether two references point to the same object in memory. `equals()` compares the actual characters. Two Strings with the same text can be different objects (`new String("a") == "a"` is false), so always use `equals()` (or `equalsIgnoreCase()`) for content.

**String vs StringBuilder vs StringBuffer?**
`String` is immutable, so every change creates a new object; it's fine for fixed values. `StringBuilder` is mutable and fast, ideal for building strings in loops, but not thread-safe. `StringBuffer` is mutable and thread-safe because its methods are synchronized, which makes it slower; it's mostly legacy now.

**How many objects does new String("hello") create?**
Up to two: the literal `"hello"` in the String pool (only if it isn't already there, created when the class loads) and one new `String` object on the heap created by `new`. If "hello" was already pooled, only one new object is created.
