## The 8 primitive types

**In plain words:** A **primitive** is a plain value stored directly, not an object. Java has exactly eight of them, and their sizes are fixed on every machine (unlike C, where `int` can vary).

| Type | Size | Range / values | Default (as a field) | Use it for |
|---|---|---|---|---|
| `byte` | 1 byte | -128 to 127 | 0 | raw file/network data |
| `short` | 2 bytes | -32,768 to 32,767 | 0 | rarely used |
| `int` | 4 bytes | about ±2.1 billion | 0 | **the default for whole numbers** |
| `long` | 8 bytes | about ±9.2 × 10¹⁸ | 0L | ids, timestamps, big counts |
| `float` | 4 bytes | ~7 decimal digits | 0.0f | rarely used (graphics) |
| `double` | 8 bytes | ~15 decimal digits | 0.0 | **the default for decimals** |
| `char` | 2 bytes | one Unicode character (0 to 65,535) | '\u0000' | a single letter |
| `boolean` | JVM-defined | `true` / `false` | false | conditions, flags |

Everything else (`String`, arrays, `Scanner`, your own classes) is a **reference type**: the variable holds a reference (an address) to an object on the heap.

```java
public class Main {
    public static void main(String[] args) {
        byte b = 127;                        // 1 byte
        short s = 32_000;                    // 2 bytes (underscores just help you read)
        int marks = 95;                      // 4 bytes
        long population = 1_400_000_000L;    // 8 bytes: note the L
        float price = 99.5f;                 // 4 bytes: note the f
        double pi = 3.14159;                 // 8 bytes
        char grade = 'A';                    // 2 bytes, single quotes
        boolean passed = true;

        System.out.println("byte " + b + ", short " + s + ", int " + marks + ", long " + population);
        System.out.println("float " + price + ", double " + pi + ", char " + grade + ", boolean " + passed);
        System.out.println("int range: " + Integer.MIN_VALUE + " to " + Integer.MAX_VALUE);
        System.out.println("char + 1 = " + (grade + 1) + ", as a char: " + (char) (grade + 1));
    }
}
```

**Output**

```text
byte 127, short 32000, int 95, long 1400000000
float 99.5, double 3.14159, char A, boolean true
int range: -2147483648 to 2147483647
char + 1 = 66, as a char: B
```

> **Watch out:** `long big = 3000000000;` doesn't compile: a number without `L` is an `int`, and 3 billion doesn't fit. Write `3_000_000_000L`. Same for `float f = 9.5;` (needs `9.5f`).

> Remember: 8 primitives: byte, short, int, long, float, double, char, boolean. int and double are the defaults; char is 2 bytes (Unicode).

> **In real projects:** Use `int` for counts, `long` for ids and epoch milliseconds, and **never `double` for money**: use `BigDecimal` (or store paise as a `long`).

## Arithmetic surprises: overflow, integer division and decimals

**In plain words:** Three things trip up almost every beginner. An `int` that goes past its max silently wraps to a negative number. Dividing two `int`s throws away the decimal part. And `double` can't store most decimals exactly.

```java
public class Main {
    public static void main(String[] args) {
        int max = Integer.MAX_VALUE;
        System.out.println("max + 1 = " + (max + 1));         // wraps around, no error!
        System.out.println("7 / 2 = " + (7 / 2));             // int / int drops the .5
        System.out.println("7 / 2.0 = " + (7 / 2.0));         // one double makes it a double division
        System.out.println("7 % 2 = " + (7 % 2));             // remainder
        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2));     // binary can't store 0.1 exactly
        System.out.println("10 / 0.0 = " + (10 / 0.0));       // double: Infinity, no crash
        try {
            System.out.println(10 / 0);                       // int: crash
        } catch (ArithmeticException e) {
            System.out.println("10 / 0 -> " + e.getMessage());
        }
    }
}
```

**Output**

```text
max + 1 = -2147483648
7 / 2 = 3
7 / 2.0 = 3.5
7 % 2 = 1
0.1 + 0.2 = 0.30000000000000004
10 / 0.0 = Infinity
10 / 0 -> / by zero
```

> **Watch out:** `double avg = total / count;` with two `int`s still does integer division and *then* converts. Write `(double) total / count`.

> Remember: int overflow wraps silently; int / int truncates; double is approximate; int / 0 throws but double / 0 gives Infinity.

> **In real projects:** Use `Math.addExact(a, b)` when overflow must not go unnoticed (it throws), and `BigDecimal` for prices, GST and interest.

## Variables: local, instance and static

**In plain words:** Where you declare a variable decides how long it lives and who shares it.

| Kind | Declared | Lives | Default value? |
|---|---|---|---|
| **Local** | inside a method | until the method returns | **No**: you must assign it before use |
| **Instance** | in the class, no `static` | as long as its object | Yes (0, false, null) |
| **Static** | in the class, with `static` | as long as the program (one copy for the class) | Yes |

```java
public class Main {
    static int studentCount = 0;        // static: one copy shared by the whole class
    String name;                        // instance: each object gets its own

    Main(String name) {
        this.name = name;
        studentCount++;
    }

    public static void main(String[] args) {
        Main a = new Main("Asha");
        Main b = new Main("Ravi");
        int total = 2;                  // local: exists only inside main
        System.out.println(a.name + ", " + b.name);
        System.out.println("studentCount = " + studentCount + ", total = " + total);
        // int x; System.out.println(x);   // compile error: variable x might not have been initialized
        Defaults d = new Defaults();
        System.out.println("Unset String field: " + d.text + ", unset int field: " + d.number);
    }
}

class Defaults {
    String text;     // fields get default values
    int number;
}
```

**Output**

```text
Asha, Ravi
studentCount = 2, total = 2
Unset String field: null, unset int field: 0
```

> Remember: local variables have no default (compile error if unassigned); fields default to 0 / false / null; static = one shared copy.

> **In real projects:** Shared mutable `static` variables are avoided in web apps: many requests run at once on different threads and would fight over them. Constants (`static final`) are fine.

## Operators

**In plain words:** Operators do maths (`+ - * / %`), compare (`== != < > <= >=`), combine conditions (`&& || !`), work on bits (`& | ^ ~ << >>`), and assign (`= += -=` ...). Two classic interview topics hide here: `i++` vs `++i`, and short-circuiting.

```java
public class Main {
    public static void main(String[] args) {
        int i = 5;
        int a = i++;      // post-increment: use 5, THEN i becomes 6
        int b = ++i;      // pre-increment: i becomes 7, THEN use 7
        System.out.println("a=" + a + " b=" + b + " i=" + i);

        int marks = 72;
        boolean pass = marks >= 40 && marks <= 100;
        System.out.println("pass=" + pass + ", grade=" + (marks >= 75 ? "Distinction" : "First class"));

        String s = null;
        if (s != null && s.length() > 0) System.out.println("not empty");
        else System.out.println("short-circuit saved us from a NullPointerException");

        byte small = 10;
        small += 5;               // OK: compound assignment casts for you
        // small = small + 5;     // compile error: small + 5 is an int
        System.out.println("small=" + small);

        System.out.println("6 & 3 = " + (6 & 3) + ", 6 | 3 = " + (6 | 3) + ", 6 ^ 3 = " + (6 ^ 3) + ", 1 << 4 = " + (1 << 4));
    }
}
```

**Output**

```text
a=5 b=7 i=7
pass=true, grade=First class
short-circuit saved us from a NullPointerException
small=15
6 & 3 = 2, 6 | 3 = 7, 6 ^ 3 = 5, 1 << 4 = 16
```

`&&` and `||` are **short-circuit**: if the left side already decides the answer, the right side is never evaluated. `&` and `|` on booleans evaluate both sides.

> **Watch out:** `i = i++;` leaves `i` unchanged (the old value is saved, `i` is incremented, then the old value is assigned back). It's a trick question, never real code.

> Remember: i++ uses then increments, ++i increments then uses; && and || skip the right side when they can; += hides a cast.

> **In real projects:** Short-circuiting is used constantly for null-safety: `if (user != null && user.isActive())`. Bit operators show up in flags, hashing (HashMap uses `h ^ (h >>> 16)`) and DSA bit-manipulation problems.

## Type casting: widening and narrowing

**In plain words:** **Widening** means putting a smaller type into a bigger one (`int` → `long` → `double`). It's automatic and safe. **Narrowing** means going the other way. You must write the cast yourself, and you may lose data: decimals are cut off and big numbers wrap.

```text
byte → short → int → long → float → double      (widening, automatic)
           char ↗
```

```java
public class Main {
    public static void main(String[] args) {
        int marks = 95;
        double d = marks;                           // widening: automatic
        System.out.println("int -> double: " + d);

        double avg = 87.9;
        int whole = (int) avg;                      // narrowing: cast required, decimals CUT (not rounded)
        System.out.println("(int) 87.9 = " + whole + ", Math.round(87.9) = " + Math.round(avg));

        int big = 300;
        byte squeezed = (byte) big;                 // 300 doesn't fit in -128..127: the extra bits are dropped
        System.out.println("(byte) 300 = " + squeezed);

        char c = 'a';
        int code = c;                               // char -> int: its Unicode number
        System.out.println("'a' as int = " + code + ", (char) 98 = " + (char) 98);

        String text = "42";
        int parsed = Integer.parseInt(text);        // String -> int
        String back = String.valueOf(parsed + 1);   // int -> String
        System.out.println("parsed + 1 = " + back);
    }
}
```

**Output**

```text
int -> double: 95.0
(int) 87.9 = 87, Math.round(87.9) = 88
(byte) 300 = 44
'a' as int = 97, (char) 98 = b
parsed + 1 = 43
```

> **Watch out:** You can't cast between `String` and numbers with `(int)`. Use `Integer.parseInt("42")` (throws `NumberFormatException` for "4x2") and `String.valueOf(42)` or `"" + 42`.

> Remember: small → big is automatic (widening); big → small needs (type) and can lose data (narrowing); parse/valueOf for Strings.

> **In real projects:** Parsing user input or query-string values (`Integer.parseInt(request.getParameter("page"))`) is where `NumberFormatException` shows up; validate input before parsing.

## Wrapper classes, autoboxing and unboxing

**In plain words:** Each primitive has a **wrapper class** that wraps it in an object: `int` → `Integer`, `double` → `Double`, `char` → `Character`, `boolean` → `Boolean`, and so on. Collections like `ArrayList` can only hold objects, so Java converts automatically. Turning an `int` into an `Integer` is **autoboxing**; turning it back is **unboxing**.

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> marks = new ArrayList<>();       // List<int> is not allowed
        marks.add(90);                                 // autoboxing: Integer.valueOf(90)
        int first = marks.get(0);                      // unboxing: .intValue()
        System.out.println("first = " + first);

        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println("127 == 127: " + (a == b));          // same cached object
        System.out.println("128 == 128: " + (c == d));          // two different objects!
        System.out.println("128 equals 128: " + c.equals(d));   // compares values

        Integer missing = null;
        try {
            int x = missing;                           // unboxing null
            System.out.println(x);
        } catch (NullPointerException e) {
            System.out.println("Unboxing null -> NullPointerException");
        }
        System.out.println("Integer.MAX_VALUE = " + Integer.MAX_VALUE + ", Character.isDigit('7') = " + Character.isDigit('7'));
    }
}
```

**Output**

```text
first = 90
127 == 127: true
128 == 128: false
128 equals 128: true
Unboxing null -> NullPointerException
Integer.MAX_VALUE = 2147483647, Character.isDigit('7') = true
```

**Why 127 vs 128?** `Integer.valueOf` keeps a cache of `Integer` objects for -128 to 127. Inside that range, autoboxing hands out the *same* object, so `==` (which compares references) is true. Outside it, you get new objects and `==` is false.

> **Watch out:** Always compare wrapper objects with `.equals()`, never `==`. A `Map<String, Integer>` lookup that returns `null` and is unboxed into an `int` is a very common `NullPointerException`.

> Remember: wrappers turn primitives into objects; Java boxes/unboxes automatically; Integer caches -128..127, so use equals() not ==.

> **In real projects:** Entity fields often use `Integer`/`Long` instead of `int`/`long` so they can be `null` (a column with no value yet), which is exactly where unboxing NPEs come from.

## Interview answers

**What are the primitive data types in Java?**
Eight: `byte` (1 byte), `short` (2), `int` (4), `long` (8), `float` (4), `double` (8), `char` (2, Unicode) and `boolean`. Their sizes are the same on every platform. Everything else is a reference type.

**What is the difference between i++ and ++i?**
Both add 1 to `i`. `i++` (post-increment) gives back the old value and then increments; `++i` (pre-increment) increments first and gives back the new value. With `i = 5`: `a = i++` makes a = 5, i = 6; `b = ++i` makes i = 7, b = 7. On a line by itself (`i++;`) there's no difference.

**What is type casting? Widening vs narrowing?**
Converting a value from one type to another. Widening goes from a smaller to a larger type (`int` → `double`), is automatic and loses nothing. Narrowing goes from larger to smaller (`double` → `int`), needs an explicit cast like `(int) 9.7`, and may lose data: decimals are truncated, and values out of range wrap around.

**What are wrapper classes and autoboxing?**
Wrapper classes (`Integer`, `Double`, `Character`, `Boolean`, ...) wrap a primitive in an object so it can be used where objects are required, like collections and generics, or to allow `null`. Autoboxing is the compiler automatically converting `int` → `Integer`; unboxing converts back. Unboxing a `null` throws `NullPointerException`.

**Why does Integer a = 127, b = 127 give a == b true but 128 gives false?**
Autoboxing calls `Integer.valueOf`, which returns cached objects for values from -128 to 127. So both 127s are the same object and `==` (reference comparison) is true. 128 is outside the cache, so two separate objects are created and `==` is false. Use `equals()` to compare values.
