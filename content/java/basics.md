## What Java is and why it's everywhere

**In plain words:** Java is a programming language you write once and can run on Windows, Linux, macOS, phones and servers without changing the code. It's strongly typed (every variable has a fixed type), object-oriented (programs are built from classes and objects), and it manages memory for you (no `free()` like in C).

> **Real life:** Think of a Java program like a movie file. Any device with a "player" (the JVM) can play it; you don't make a separate movie for every TV brand.

Where you'll meet it:
- **College and placements:** most B.Tech syllabi teach OOP in Java, and many campus coding tests accept or expect Java.
- **Backend jobs:** Spring Boot services at banks, e-commerce and product companies.
- **Android:** apps were written in Java for years (Kotlin now, which runs on the same JVM).
- **Big data tools:** Kafka, Hadoop, Spark and Elasticsearch are all JVM programs.

Every idea in this track (classes, interfaces, generics, collections, threads, garbage collection) has a near-identical twin in C#. Learn it once here and the C# track gets much easier.

> Remember: Java = a strongly typed, object-oriented language that runs on the JVM, so the same compiled program runs on any operating system.

> **In real projects:** Payment systems, order services and Android apps are written in Java; companies like Flipkart, Amazon and Netflix run a lot of their backend on the JVM.

## JDK, JRE and JVM

**In plain words:** These three nest inside each other like boxes.

| Name | Full form | What it is | Who needs it |
|---|---|---|---|
| **JVM** | Java Virtual Machine | The program that actually runs your compiled code (bytecode) | Built into the JRE |
| **JRE** | Java Runtime Environment | JVM + the standard library (`String`, `ArrayList`, ...) | Anyone who only *runs* Java programs |
| **JDK** | Java Development Kit | JRE + developer tools: `javac` (compiler), `jar`, `javadoc`, debugger | You, the developer |

```text
┌──────────────────── JDK ────────────────────┐
│  javac, jar, javadoc, jshell, debugger      │
│  ┌─────────────── JRE ───────────────────┐  │
│  │  Standard library (java.lang, util…)  │  │
│  │  ┌──────────── JVM ────────────────┐  │  │
│  │  │ class loader · memory · JIT · GC│  │  │
│  │  └─────────────────────────────────┘  │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

> **Real life:** The JVM is the car engine, the JRE is the whole car (engine + seats + wheels) that lets you drive, and the JDK is the car plus the garage tools you need to build or repair one.

> **Watch out:** Since Java 11, Oracle no longer ships a separate JRE download. You simply install a JDK (for example Temurin or Oracle JDK 21) and it has everything.

> Remember: JDK ⊃ JRE ⊃ JVM. You install the JDK to write code; the JVM is the part that runs it.

> **In real projects:** Servers run a JDK or a slim runtime image inside a Docker container; the version (17 or 21 today) is pinned in the build file (`pom.xml` or `build.gradle`).

## From .java file to running program

**In plain words:** You write source code in a `.java` file. The compiler `javac` turns it into **bytecode** in a `.class` file. Bytecode isn't Windows or Linux machine code: it's instructions for the JVM. When you run `java Main`, the JVM loads the class, checks it, and executes it, compiling the busiest parts into real machine code on the fly (**JIT**, just-in-time compilation).

```text
Main.java  ──javac──▶  Main.class (bytecode)  ──java──▶  JVM  ──▶  machine code for THIS computer
 (you)                 (same file on every OS)            (one per OS)
```

Your first program. Save it as `Main.java` (the file name must match the `public class` name):

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
        System.out.println("2 + 3 = " + (2 + 3));
    }
}
```

**Output**

```text
Hello, Java!
2 + 3 = 5
```

Compile and run it from a terminal:

```bash
javac Main.java      # creates Main.class
java Main            # runs it (no .class at the end)
java Main.java       # Java 11+: compile + run in one step, handy for practice
```

**Why Java is platform independent:** the `.class` file is the same everywhere; only the JVM is different for each operating system. Note: the *JVM itself* is platform dependent, which is exactly what lets your code not be.

> **Watch out:** `public class Main` must live in `Main.java`. Name the file `main.java` or `Program.java` and you get "class Main is public, should be declared in a file named Main.java".

> Remember: .java → javac → .class (bytecode) → JVM → machine code. "Write once, run anywhere" works because each OS has its own JVM.

> **In real projects:** Nobody runs `javac` by hand. Maven or Gradle compiles everything, runs the tests and packages a `.jar` file that the server runs with `java -jar app.jar`.

## The main method, word by word

**In plain words:** `main` is the front door. When you run `java Main`, the JVM looks for exactly this method and calls it. Every other method runs only because `main` (directly or indirectly) called it.

| Word | Meaning | Why it's needed |
|---|---|---|
| `public` | Anyone can call it | The JVM is outside your class, so it must be visible |
| `static` | Belongs to the class, not to an object | The JVM calls it before any object exists |
| `void` | Returns nothing | The program's exit code is set differently (`System.exit`) |
| `main` | The fixed name | The JVM searches for this exact name |
| `String[] args` | Command-line arguments | `java Main hello 42` gives `args = ["hello", "42"]` |

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Number of arguments: " + args.length);
        for (String a : args) System.out.println("arg: " + a);
        greet("Asha");                       // main calls other methods
    }

    static void greet(String name) {
        System.out.println("Hi " + name + ", main() called me");
    }
}
```

**Output**

```text
Number of arguments: 0
Hi Asha, main() called me
```

Run it as `java Main.java DSA OS` and you'd also see `arg: DSA` and `arg: OS`.

> **Watch out:** `public static void main(String args[])` and `static public void main(String... args)` also work. But `public void main(String[] args)` (no `static`) compiles and then fails at run time with "main method is not static".

> Remember: public (JVM can see it), static (no object needed), void (returns nothing), String[] args (command-line input).

> **In real projects:** A Spring Boot app's `main` is one line, `SpringApplication.run(App.class, args)`, which starts the web server; `args` is how you pass settings like `--server.port=9090`.

## Packages and imports

**In plain words:** A **package** is a folder for related classes, so names don't clash (your `Date` vs Java's `java.util.Date`). `import` lets you use a class by its short name instead of the full `java.util.ArrayList`. Everything in `java.lang` (like `String`, `Math`, `System`) is imported automatically.

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        int[] marks = {72, 95, 60, 88};
        Arrays.sort(marks);                                       // from java.util
        System.out.println("Sorted marks: " + Arrays.toString(marks));

        List<String> subjects = new ArrayList<>();                // from java.util
        subjects.add("DSA");
        subjects.add("DBMS");
        System.out.println("Subjects: " + subjects);

        System.out.println("Max: " + Math.max(72, 95));           // java.lang.Math: no import needed

        java.time.LocalDate exam = java.time.LocalDate.of(2026, 12, 20);   // full name instead of an import
        System.out.println("Exam day: " + exam.getDayOfWeek());
    }
}
```

**Output**

```text
Sorted marks: [60, 72, 88, 95]
Subjects: [DSA, DBMS]
Max: 95
Exam day: SUNDAY
```

In a real project, the first line of each file declares its package, and the folders match it:

```java
// file: src/main/java/com/college/library/Book.java
package com.college.library;

public class Book { /* ... */ }
```

> **Watch out:** `import java.util.*;` imports every class in that package but **not** sub-packages (`java.util.function` still needs its own import). It doesn't make your program slower; it only affects name lookup at compile time.

> Remember: package = folder/namespace for classes, import = use a short name. java.lang is always imported.

> **In real projects:** Package names use the company's reversed domain, like `com.flipkart.orders.service`, and folders mirror them. It's the same idea as C# namespaces.

## Printing output

**In plain words:** `System.out.println` prints and moves to a new line, `print` stays on the same line, and `printf` / `String.format` fill a template with values (`%d` whole number, `%.2f` decimal with 2 places, `%s` text, `%n` new line).

```java
public class Main {
    public static void main(String[] args) {
        String name = "Asha";
        int roll = 21;
        double cgpa = 8.456;

        System.out.print("No newline after this. ");
        System.out.println("This ends the line.");
        System.out.println("Name: " + name + ", Roll: " + roll);
        System.out.printf("CGPA: %.2f%n", cgpa);
        System.out.println(String.format("%-6s|%5d|", name, roll));      // left-align in 6, right-align in 5
        System.out.println("Line one\nLine two, and a quote: \"Java\"");
        System.out.println(1 + 2 + "3" + 4 + 5);                         // left to right: 3, then "33", "334", "3345"
    }
}
```

**Output**

```text
No newline after this. This ends the line.
Name: Asha, Roll: 21
CGPA: 8.46
Asha  |   21|
Line one
Line two, and a quote: "Java"
3345
```

> **Watch out:** `+` works left to right. Once a String is involved, everything after it is joined as text. `1 + 2 + "3"` is `"33"` but `"3" + 1 + 2` is `"312"`. This is a favourite MCQ.

> Remember: println = print + newline; printf("%.2f") for formatted numbers; once a String appears, + means "join".

> **In real projects:** Servers don't use `System.out`; they use a logging library (SLF4J with Logback) so messages get levels, timestamps and go to files or a log service.

## Reading input with Scanner

**In plain words:** `Scanner` reads text and converts it: `nextInt()` reads a whole number, `nextDouble()` a decimal, `next()` one word, `nextLine()` the rest of the line. In your own programs you create it with `new Scanner(System.in)` to read what the user types.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // In your own program use: new Scanner(System.in)  -> reads what you type.
        // Here the "typed" text is given as a String so the program runs anywhere.
        Scanner sc = new Scanner("Asha Rao\n21\n8.5\n");

        String name = sc.nextLine();       // the whole line, spaces included
        int age = sc.nextInt();            // the next whole number
        double cgpa = sc.nextDouble();     // the next decimal number
        sc.close();

        System.out.println("Name: " + name);
        System.out.println("Age next year: " + (age + 1));
        System.out.println("CGPA out of 100: " + cgpa * 10);
    }
}
```

**Output**

```text
Name: Asha Rao
Age next year: 22
CGPA out of 100: 85.0
```

The classic trap: `nextInt()` reads the number but leaves the Enter key (`\n`) behind, so the next `nextLine()` returns an empty string.

```java
int age = sc.nextInt();
sc.nextLine();                 // eat the leftover newline
String city = sc.nextLine();   // now this reads the real line
```

> **Watch out:** In competitive programming, `Scanner` is slow for huge inputs (10⁵+ numbers). Use `BufferedReader` with `StringTokenizer` there.

> Remember: Scanner(System.in) reads keyboard input; after nextInt(), call nextLine() once before reading a full line.

> **In real projects:** Backend programs rarely read the keyboard. Input arrives as HTTP requests (JSON), files, database rows or messages; Scanner is for exercises and coding tests.

## Comments and naming conventions

**In plain words:** Comments are notes for humans; the compiler ignores them. Naming conventions are not enforced by the compiler, but every Java team follows them, and interviewers notice.

```java
// single-line comment

/* multi-line
   comment */

/**
 * Javadoc comment: describes a class or method; tools turn it into HTML docs.
 * @param marks the student's marks out of 100
 * @return true if the student passed
 */
static boolean hasPassed(int marks) { return marks >= 40; }
```

| Kind | Convention | Example |
|---|---|---|
| Class, interface, record | PascalCase (noun) | `StudentRecord`, `Payable` |
| Method, variable | camelCase (method = verb) | `calculateTotal()`, `totalMarks` |
| Constant | UPPER_SNAKE_CASE | `MAX_STUDENTS` |
| Package | all lowercase, reversed domain | `com.college.exam` |

> Remember: Classes PascalCase, methods and variables camelCase, constants UPPER_SNAKE_CASE, packages lowercase.

> **In real projects:** Teams run formatters and linters (Checkstyle, Spotless, SonarLint) in the build, so badly named or formatted code fails the pipeline before review.

## Interview answers

**What is the difference between JDK, JRE and JVM?**
The JVM runs bytecode. The JRE is the JVM plus the standard class library, which is enough to run programs. The JDK is the JRE plus development tools like `javac`, `jar` and `javadoc`, which you need to write and compile programs. JDK ⊃ JRE ⊃ JVM.

**Why is Java platform independent?**
`javac` compiles source code to bytecode, not to machine code for one OS. Every OS has its own JVM that understands the same bytecode, so one `.class` or `.jar` file runs everywhere. The JVM is platform dependent, and that is what makes the program independent.

**Explain public static void main(String[] args).**
It's the entry point the JVM calls. It's `public` so the JVM can access it, `static` so it can be called without creating an object, `void` because it returns nothing, named `main` because the JVM looks for that exact name, and `String[] args` receives the command-line arguments.

**What is bytecode?**
The intermediate, platform-neutral instruction set in `.class` files that `javac` produces. The JVM verifies it, interprets it, and JIT-compiles frequently used parts to native machine code for speed.

**Is Java 100% object-oriented?**
No. It has 8 primitive types (`int`, `char`, `boolean` and so on) that aren't objects, and `static` members that belong to no object. Wrapper classes like `Integer` exist so primitives can be treated as objects when needed (for example in collections).
