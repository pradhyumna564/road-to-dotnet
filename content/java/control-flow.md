## if, else if, else and the ternary operator

**In plain words:** `if` runs a block only when a condition is true; `else if` checks the next condition; `else` catches everything left. The **ternary** `condition ? a : b` is a one-line if/else that *gives back a value*.

> **Real life:** A result portal checks your marks from the top: 90+ is O, else 75+ is A, and so on. The first matching rule wins and the rest are skipped.

```java
public class Main {
    static String grade(int marks) {
        if (marks >= 90) return "O";
        else if (marks >= 75) return "A";
        else if (marks >= 60) return "B";
        else if (marks >= 40) return "C";
        else return "F";
    }

    public static void main(String[] args) {
        int[] all = {95, 78, 61, 40, 12};
        for (int m : all) {
            String result = m >= 40 ? "pass" : "fail";          // ternary
            System.out.println(m + " -> " + grade(m) + " (" + result + ")");
        }
    }
}
```

**Output**

```text
95 -> O (pass)
78 -> A (pass)
61 -> B (pass)
40 -> C (pass)
12 -> F (fail)
```

> **Watch out:** `if (marks = 90)` doesn't compile in Java (unlike C), because the condition must be a `boolean`. And without braces, only the *next single statement* belongs to the `if`; always use `{ }` for anything longer.

> Remember: Conditions are checked top to bottom and the first true one wins; use the ternary only for short "pick one of two values".

> **In real projects:** Long if/else chains on a "type" field are a code smell; they're usually replaced by a `switch`, a `Map` lookup or polymorphism (the Strategy pattern).

## switch: classic and arrow form

**In plain words:** `switch` picks a branch by matching one value against fixed cases. It works on `int`, `char`, `String` and enums. The **classic** form needs `break`, or execution "falls through" into the next case. The **arrow** form (Java 14+) never falls through and can return a value.

```java
public class Main {
    public static void main(String[] args) {
        int day = 3;
        // Classic switch: forget a break and it falls through to the next case
        switch (day) {
            case 1: System.out.println("Monday"); break;
            case 2: System.out.println("Tuesday"); break;
            case 3: System.out.println("Wednesday");            // no break here...
            case 4: System.out.println("Thursday (fell through!)"); break;
            default: System.out.println("Weekend or invalid");
        }

        // Arrow switch (Java 14+): no fall-through, and it's an expression
        String type = switch (day) {
            case 6, 7 -> "Weekend";
            case 1, 2, 3, 4, 5 -> "Weekday";
            default -> "Invalid day";
        };
        System.out.println("Day " + day + " is a " + type);

        String branch = "CSE";
        switch (branch) {                                       // works on String too
            case "CSE", "IT" -> System.out.println("Placement slot: Monday");
            case "ECE" -> System.out.println("Placement slot: Tuesday");
            default -> System.out.println("Placement slot: Friday");
        }
    }
}
```

**Output**

```text
Wednesday
Thursday (fell through!)
Day 3 is a Weekday
Placement slot: Monday
```

> **Watch out:** `switch` on a `null` String throws `NullPointerException`. And `case` labels must be constants: you can't write `case marks > 90`.

> Remember: Classic switch needs break (or falls through); arrow switch (->) doesn't and can return a value.

> **In real projects:** New code uses the arrow form, often over enums: `double rate = switch (plan) { case FREE -> 0; case PRO -> 0.1; };`. The compiler complains if you forget an enum value.

## Loops: for, while, do-while and for-each

**In plain words:** Loops repeat code. Use **for** when you know how many times; **while** when you repeat until something changes; **do-while** when the body must run at least once; **for-each** to visit every item in an array or collection. `continue` skips to the next round; `break` leaves the loop.

```java
public class Main {
    public static void main(String[] args) {
        StringBuilder out = new StringBuilder();
        for (int i = 1; i <= 5; i++) out.append(i).append(' ');
        System.out.println("for:      " + out.toString().trim());

        int n = 1234, sum = 0;
        while (n > 0) {                     // add the digits of 1234
            sum += n % 10;                  // last digit
            n /= 10;                        // drop the last digit
        }
        System.out.println("while:    digit sum of 1234 = " + sum);

        int tries = 0;
        do { tries++; } while (tries < 0);  // condition is false, but the body ran once
        System.out.println("do-while: ran " + tries + " time even though the condition was false");

        String[] subjects = {"DSA", "OS", "DBMS"};
        out.setLength(0);
        for (String s : subjects) out.append(s).append(' ');
        System.out.println("for-each: " + out.toString().trim());

        out.setLength(0);
        for (int i = 1; i <= 10; i++) {
            if (i % 2 == 0) continue;       // skip even numbers
            if (i > 7) break;               // stop the loop completely
            out.append(i).append(' ');
        }
        System.out.println("break/continue: " + out.toString().trim());

        outer:
        for (int r = 1; r <= 3; r++) {
            for (int c = 1; c <= 3; c++) {
                if (r * c == 4) {
                    System.out.println("labelled break at r=" + r + ", c=" + c);
                    break outer;            // leaves BOTH loops
                }
            }
        }
    }
}
```

**Output**

```text
for:      1 2 3 4 5
while:    digit sum of 1234 = 10
do-while: ran 1 time even though the condition was false
for-each: DSA OS DBMS
break/continue: 1 3 5 7
labelled break at r=2, c=2
```

> **Watch out:** You can't add or remove items from a list inside a for-each loop over that same list (you get `ConcurrentModificationException`); see the Collections lesson. And an off-by-one `i <= arr.length` crashes with `ArrayIndexOutOfBoundsException`.

> Remember: for = known count, while = until a condition changes, do-while = at least once, for-each = every item. A plain break leaves only the innermost loop.

> **In real projects:** Plain loops over collections are often replaced with streams (`list.stream().filter(...).map(...)`), covered in the Java 8 lesson; but loops are still the clearest choice for DSA problems.

## Arrays: 1D and 2D

**In plain words:** An array is a fixed-size row of boxes of the same type, numbered from 0. Its size can't change after creation. A 2D array is an "array of arrays", like a seating chart with rows and columns.

```text
int[] marks = {78, 92, 65, 88};

index:   0    1    2    3
       ┌────┬────┬────┬────┐
marks  │ 78 │ 92 │ 65 │ 88 │      marks.length = 4
       └────┴────┴────┴────┘
```

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] marks = new int[4];                 // 4 slots, all start at 0
        marks[0] = 78; marks[1] = 92; marks[2] = 65; marks[3] = 88;
        int total = 0;
        for (int m : marks) total += m;
        System.out.println("marks = " + Arrays.toString(marks) + ", length = " + marks.length);
        System.out.println("average = " + total / (double) marks.length);

        int[] copy = marks;                       // NOT a copy: two names, same array
        copy[0] = 0;
        System.out.println("after copy[0] = 0, marks[0] = " + marks[0]);
        int[] realCopy = Arrays.copyOf(marks, marks.length);
        realCopy[1] = 0;
        System.out.println("after realCopy[1] = 0, marks[1] = " + marks[1]);

        int[][] seats = { {1, 0, 1}, {0, 0, 1} };  // 2 rows x 3 columns, 0 = free
        int free = 0;
        for (int r = 0; r < seats.length; r++)
            for (int c = 0; c < seats[r].length; c++)
                if (seats[r][c] == 0) free++;
        System.out.println("free seats = " + free + ", grid = " + Arrays.deepToString(seats));

        try {
            System.out.println(marks[4]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("marks[4] -> " + e.getMessage());
        }
    }
}
```

**Output**

```text
marks = [78, 92, 65, 88], length = 4
average = 80.75
after copy[0] = 0, marks[0] = 0
after realCopy[1] = 0, marks[1] = 92
free seats = 3, grid = [[1, 0, 1], [0, 0, 1]]
marks[4] -> Index 4 out of bounds for length 4
```

An array is an object on the heap; the variable only holds a reference to it. That's why `copy = marks` shares the same boxes.

> **Watch out:** `System.out.println(marks)` prints something like `[I@1b6d3586` (type + hash), not the values. Use `Arrays.toString` or `Arrays.deepToString`. Also, `length` is a field for arrays (`arr.length`) but a method for Strings (`s.length()`).

> Remember: Arrays are fixed-size, 0-indexed objects; assignment copies the reference, Arrays.copyOf copies the values.

> **In real projects:** Application code mostly uses `ArrayList` (it grows). Arrays appear in performance-sensitive code, byte buffers (`byte[]` for files and network data), and nearly every DSA problem.

## Methods, overloading and pass-by-value

**In plain words:** A method is a named, reusable block of code with inputs (parameters) and an optional output (return value). **Overloading** means several methods with the same name but different parameter lists; the compiler picks one by the arguments you pass. Java is **always pass-by-value**: a method gets a *copy* of each argument. For objects and arrays, the copy is a copy of the *reference*, so the method can change the object but can't make your variable point somewhere else.

```java
public class Main {
    static int add(int a, int b) { return a + b; }
    static double add(double a, double b) { return a + b; }       // overload: different types
    static int add(int a, int b, int c) { return a + b + c; }     // overload: different count

    static void tryToChange(int x) { x = 100; }                   // changes only the local copy
    static void changeArray(int[] arr) { arr[0] = 100; }          // copy of the reference -> same array
    static void replaceArray(int[] arr) { arr = new int[]{-1}; }  // re-points only the local copy

    public static void main(String[] args) {
        System.out.println(add(2, 3) + " " + add(2.5, 3.5) + " " + add(1, 2, 3));

        int n = 5;
        tryToChange(n);
        System.out.println("n after tryToChange: " + n);

        int[] data = {1, 2, 3};
        changeArray(data);
        System.out.println("data[0] after changeArray: " + data[0]);
        replaceArray(data);
        System.out.println("data[0] after replaceArray: " + data[0]);
    }
}
```

**Output**

```text
5 6.0 6
n after tryToChange: 5
data[0] after changeArray: 100
data[0] after replaceArray: 100
```

```text
main:          data ──────┐
                          ▼
                     [100, 2, 3]   (one array on the heap)
                          ▲
changeArray:     arr ─────┘        same array → the change is visible
replaceArray:    arr ───▶ [-1]     only the copy moved → main's data is untouched
```

> **Watch out:** Overloading by return type alone is not allowed: `int f()` and `double f()` won't compile together, because a call `f();` couldn't choose.

> Remember: Java passes a copy of everything. For objects, that copy is a reference: you can modify the object but not reassign the caller's variable.

> **In real projects:** Overloads are everywhere in libraries (`println(int)`, `println(String)`, ...). The pass-by-value rule explains why a service method can update an entity you pass in, and why `list = new ArrayList<>()` inside a method doesn't affect the caller.

## Recursion

**In plain words:** A recursive method calls itself on a smaller version of the same problem. It needs a **base case** that stops the calls; without one, it keeps calling until the call stack runs out of space and Java throws `StackOverflowError`.

> **Real life:** Russian nesting dolls. To find the smallest one, open a doll; if there's another inside, repeat; when a doll doesn't open (the base case), you're done.

```java
public class Main {
    static long factorial(int n) {
        if (n <= 1) return 1;                 // base case
        return n * factorial(n - 1);          // smaller problem
    }

    static int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }

    static String reverse(String s) {
        return s.isEmpty() ? "" : reverse(s.substring(1)) + s.charAt(0);
    }

    static void noBaseCase() { noBaseCase(); }

    public static void main(String[] args) {
        System.out.println("5! = " + factorial(5) + ", 20! = " + factorial(20));
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 10; i++) sb.append(fib(i)).append(i < 9 ? ", " : "");
        System.out.println("fib: " + sb);
        System.out.println("reverse(\"java\") = " + reverse("java"));
        try {
            noBaseCase();
        } catch (StackOverflowError e) {
            System.out.println("No base case -> StackOverflowError");
        }
    }
}
```

**Output**

```text
5! = 120, 20! = 2432902008176640000
fib: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34
reverse("java") = avaj
No base case -> StackOverflowError
```

How `factorial(4)` unfolds on the call stack:

```text
factorial(4) = 4 * factorial(3)
                   factorial(3) = 3 * factorial(2)
                                      factorial(2) = 2 * factorial(1)
                                                         factorial(1) = 1   ← base case
                                  = 2 * 1 = 2
                 = 3 * 2 = 6
             = 4 * 6 = 24
```

> **Watch out:** Plain recursive `fib(n)` recomputes the same values again and again (exponential time); `fib(45)` takes seconds. Memoization or a loop fixes it, which is the starting point of dynamic programming.

> Remember: Every recursive method needs a base case and must move toward it; each call uses stack space.

> **In real projects:** Recursion is natural for trees: folder structures, JSON documents, category menus, org charts. Very deep inputs are converted to loops to avoid stack overflows.

## Interview answers

**Difference between while and do-while?**
`while` checks the condition first, so the body may run zero times. `do-while` runs the body once and then checks, so it always runs at least once (useful for "show the menu, then ask whether to continue").

**Is Java pass by value or pass by reference?**
Always pass by value. For primitives, the value itself is copied. For objects and arrays, the *reference* is copied, so the method can change the object's contents (both references point to it) but can't make the caller's variable point to a different object.

**What is method overloading?**
Defining several methods with the same name in the same class but with different parameter lists (number, types or order). The compiler chooses the right one at compile time from the arguments, which is why it's called compile-time polymorphism. The return type alone can't distinguish overloads.

**How are arrays stored in Java?**
An array is an object on the heap holding a fixed number of elements of one type in a contiguous block, plus a `length` field. The variable holds a reference to it. Elements get default values (0, false, null), and every access is bounds-checked, so a bad index throws `ArrayIndexOutOfBoundsException` instead of reading random memory like in C.

**What is recursion and what is a base case?**
Recursion is a method solving a problem by calling itself on a smaller input. The base case is the input small enough to answer directly (like `factorial(1) = 1`), which stops the chain of calls. Without a reachable base case, the calls never end and the program fails with `StackOverflowError`.
