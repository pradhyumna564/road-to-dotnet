## What an exception is

**In plain words:** An **exception** is an object Java creates when something goes wrong while the program runs: dividing by zero, a null reference, a missing file. If nobody **handles** it, the program stops and prints a stack trace. Handling it lets the program recover, retry, or show a friendly message.

> **Real life:** A food delivery app when the restaurant cancels. The app doesn't crash; it catches the problem, refunds you and suggests another restaurant.

All exceptions are objects in one family tree:

```text
                    Throwable
                 ┌──────┴───────────┐
               Error             Exception
       (JVM problems: don't    ┌─────┴──────────────────┐
        catch these)        IOException,          RuntimeException
     OutOfMemoryError,      SQLException ...      (UNCHECKED)
     StackOverflowError     (CHECKED)             NullPointerException,
                                                  ArithmeticException,
                                                  IllegalArgumentException,
                                                  IndexOutOfBoundsException ...
```

```java
public class Main {
    static void cause(int which) {
        switch (which) {
            case 1 -> System.out.println(10 / 0);
            case 2 -> { int[] a = new int[2]; a[5] = 1; }
            case 3 -> { String s = null; s.length(); }
            case 4 -> Integer.parseInt("12a");
            case 5 -> { Object o = "text"; Integer i = (Integer) o; }
        }
    }

    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            try {
                cause(i);
            } catch (RuntimeException e) {
                System.out.println(e.getClass().getSimpleName() + " (parent: " + e.getClass().getSuperclass().getSimpleName() + ")");
            }
        }
        System.out.println("Program still running: exceptions were handled");
    }
}
```

**Output**

```text
ArithmeticException (parent: RuntimeException)
ArrayIndexOutOfBoundsException (parent: IndexOutOfBoundsException)
NullPointerException (parent: RuntimeException)
NumberFormatException (parent: IllegalArgumentException)
ClassCastException (parent: RuntimeException)
Program still running: exceptions were handled
```

| | Error | Exception |
|---|---|---|
| Meaning | Serious JVM/system problem | A problem your program can reasonably handle |
| Examples | `OutOfMemoryError`, `StackOverflowError` | `IOException`, `NullPointerException` |
| Catch it? | Almost never | Yes, where you can do something useful |

> Remember: Throwable → Error (don't catch) and Exception; Exception → checked ones and RuntimeException (unchecked).

> **In real projects:** Web frameworks catch any exception that escapes a request and turn it into an HTTP 500 response (or 400/404 for known ones), so one bad request never brings down the server.

## try, catch and finally

**In plain words:** Put risky code in `try`. If an exception happens, Java jumps straight to the matching `catch` block, skipping the rest of the `try`. The `finally` block runs **no matter what**: success, exception, or even a `return`. It's used for clean-up.

```java
public class Main {
    static int divide(int a, int b) {
        try {
            System.out.println("  try: dividing " + a + " by " + b);
            int result = a / b;
            System.out.println("  try: done");
            return result;
        } catch (ArithmeticException e) {
            System.out.println("  catch: " + e.getMessage());
            return -1;
        } finally {
            System.out.println("  finally: always runs (even after return)");
        }
    }

    public static void main(String[] args) {
        System.out.println("divide(10, 2) = " + divide(10, 2));
        System.out.println("divide(10, 0) = " + divide(10, 0));
    }
}
```

**Output**

```text
  try: dividing 10 by 2
  try: done
  finally: always runs (even after return)
divide(10, 2) = 5
  try: dividing 10 by 0
  catch: / by zero
  finally: always runs (even after return)
divide(10, 0) = -1
```

**Does `finally` always run?** Almost always. It does *not* run if the JVM stops: `System.exit()` inside the try, the process being killed, a power cut, or the try block never ending (an infinite loop).

> **Watch out:** Don't `return` from `finally`. It silently overrides the try's return value and swallows any exception. And never write an empty `catch (Exception e) {}`: the error disappears and you'll spend hours debugging.

> Remember: try = risky code, catch = what to do if it fails, finally = clean-up that always runs.

> **In real projects:** `finally` (or try-with-resources, below) releases locks, closes connections and stops timers. Catch blocks log the error with context and either recover or rethrow.

## Multiple catch blocks and multi-catch

**In plain words:** One `try` can have several `catch` blocks for different problems. Java checks them **top to bottom** and runs the first match, so put specific exceptions before general ones. Since Java 7, one block can catch several unrelated types with `|`.

```java
public class Main {
    static void process(String input) {
        try {
            int qty = Integer.parseInt(input);
            int[] stock = {5, 3};
            System.out.println("  item 0 per unit: " + stock[0] / qty + ", item 9: " + stock[9]);
        } catch (NumberFormatException e) {                                      // most specific first
            System.out.println("  not a number: " + input);
        } catch (ArithmeticException | ArrayIndexOutOfBoundsException e) {        // multi-catch (Java 7)
            System.out.println("  calculation problem: " + e.getClass().getSimpleName());
        } catch (Exception e) {                                                   // most general last
            System.out.println("  something else: " + e);
        }
    }

    public static void main(String[] args) {
        for (String in : new String[]{"abc", "0", "2"}) {
            System.out.println("process(\"" + in + "\")");
            process(in);
        }
    }
}
```

**Output**

```text
process("abc")
  not a number: abc
process("0")
  calculation problem: ArithmeticException
process("2")
  calculation problem: ArrayIndexOutOfBoundsException
```

> **Watch out:** Putting `catch (Exception e)` *before* a more specific catch is a compile error ("exception has already been caught"), because the specific block could never run.

> Remember: Catch blocks are tried in order, so specific ones go first and general ones last; use | to share one handler.

> **In real projects:** A REST controller maps different exceptions to different responses: `NotFoundException` → 404, `ValidationException` → 400, anything else → 500 (Spring's `@ExceptionHandler` / `@ControllerAdvice`).

## Checked vs unchecked exceptions

**In plain words:** **Checked** exceptions (subclasses of `Exception` but not `RuntimeException`) are problems *outside* your control, like a missing file or a network failure. The compiler **forces** you to either catch them or declare them with `throws`. **Unchecked** exceptions (`RuntimeException` and its children) usually mean a bug or bad input; the compiler doesn't force you to handle them.

```java
import java.io.IOException;

public class Main {
    // Checked: the compiler FORCES callers to handle or declare it
    static String readMarksFile(String path) throws IOException {
        if (!path.endsWith(".csv")) throw new IOException("cannot open " + path);
        return "Asha,86";
    }

    // Unchecked: a bug in the caller's input; no 'throws' needed
    static int percentage(int marks, int total) {
        if (total <= 0) throw new IllegalArgumentException("total must be > 0");
        return marks * 100 / total;
    }

    public static void main(String[] args) {
        try {
            System.out.println(readMarksFile("marks.csv"));
            System.out.println(readMarksFile("marks.pdf"));
        } catch (IOException e) {                         // remove this catch and it won't compile
            System.out.println("IOException handled: " + e.getMessage());
        }

        System.out.println("percentage = " + percentage(43, 50));
        try {
            percentage(43, 0);
        } catch (IllegalArgumentException e) {            // optional to catch
            System.out.println("IllegalArgumentException: " + e.getMessage());
        }
    }
}
```

**Output**

```text
Asha,86
IOException handled: cannot open marks.pdf
percentage = 86
IllegalArgumentException: total must be > 0
```

| | Checked | Unchecked |
|---|---|---|
| Parent | `Exception` (not Runtime) | `RuntimeException` |
| Compiler forces handling? | Yes | No |
| Typical cause | Outside world: files, network, database | Programming bugs, invalid arguments |
| Examples | `IOException`, `SQLException`, `InterruptedException` | `NullPointerException`, `IllegalArgumentException`, `ArithmeticException` |

> Remember: Checked = compiler makes you handle it (external problems); unchecked = RuntimeException family (bugs and bad input).

> **In real projects:** Modern frameworks (Spring, Hibernate) mostly throw unchecked exceptions, and teams often wrap checked ones in custom runtime exceptions so business code isn't cluttered with `throws` clauses.

## throw, throws and custom exceptions

**In plain words:** `throw` **raises** an exception right now (`throw new X(...)`). `throws` in a method signature **warns** callers that the method might throw a checked exception. You can create your own exception types by extending `Exception` (checked) or `RuntimeException` (unchecked), which makes errors meaningful (`InsufficientBalanceException` instead of a vague `Exception`). When you catch one exception and throw another, pass the original as the **cause** so the full story is kept.

```java
class InsufficientBalanceException extends Exception {               // checked custom exception
    private final double shortBy;

    InsufficientBalanceException(String message, double shortBy) {
        super(message);
        this.shortBy = shortBy;
    }

    double getShortBy() { return shortBy; }
}

class PaymentFailedException extends RuntimeException {              // unchecked custom exception
    PaymentFailedException(String message, Throwable cause) { super(message, cause); }   // keep the cause
}

class Account {
    private double balance = 500;

    void withdraw(double amount) throws InsufficientBalanceException {          // throws: "this may happen"
        if (amount > balance)
            throw new InsufficientBalanceException("Need " + amount + " but have " + balance, amount - balance);   // throw: "it happened"
        balance -= amount;
        System.out.println("Withdrew " + amount + ", left " + balance);
    }
}

class CheckoutService {
    void pay(Account acc, double amount) {
        try {
            acc.withdraw(amount);
        } catch (InsufficientBalanceException e) {
            throw new PaymentFailedException("Payment of " + amount + " failed", e);   // wrap and rethrow
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Account acc = new Account();
        CheckoutService checkout = new CheckoutService();
        checkout.pay(acc, 200);
        try {
            checkout.pay(acc, 450);
        } catch (PaymentFailedException e) {
            System.out.println(e.getMessage());
            InsufficientBalanceException cause = (InsufficientBalanceException) e.getCause();
            System.out.println("  caused by: " + cause.getMessage() + " (short by " + cause.getShortBy() + ")");
        }
    }
}
```

**Output**

```text
Withdrew 200.0, left 300.0
Payment of 450.0 failed
  caused by: Need 450.0 but have 300.0 (short by 150.0)
```

| | `throw` | `throws` |
|---|---|---|
| What | A statement that raises one exception | Part of a method signature |
| Where | Inside a method body | After the parameter list |
| Followed by | An exception **object** (`new X()`) | Exception **class names** (can list several) |

> **Watch out:** Wrapping without passing the cause (`new PaymentFailedException("failed")`) throws away the original stack trace, which is exactly the information you'll need in production.

> Remember: throw raises, throws declares. Custom exceptions extend Exception (checked) or RuntimeException (unchecked); always chain the cause.

> **In real projects:** Business errors get their own types (`OrderNotFoundException`, `InsufficientStockException`), and a global handler turns each into the right HTTP status and error message.

## try-with-resources

**In plain words:** Files, database connections and network sockets must be **closed** after use, or the program leaks them. **try-with-resources** (Java 7) closes them for you automatically, even if an exception happens. It works with any class that implements `AutoCloseable`. Resources are closed in **reverse** order of opening.

```java
class DbConnection implements AutoCloseable {
    private final String name;

    DbConnection(String name) {
        this.name = name;
        System.out.println("open " + name);
    }

    void query(String sql) {
        if (sql.contains("DROP")) throw new IllegalStateException("query rejected");
        System.out.println("  " + name + " ran: " + sql);
    }

    @Override
    public void close() { System.out.println("close " + name); }
}

public class Main {
    public static void main(String[] args) {
        try (DbConnection a = new DbConnection("conn-A");
             DbConnection b = new DbConnection("conn-B")) {          // both closed automatically
            a.query("SELECT * FROM students");
            b.query("DROP TABLE students");
        } catch (IllegalStateException e) {
            System.out.println("caught: " + e.getMessage() + " (both connections were already closed)");
        }
    }
}
```

**Output**

```text
open conn-A
open conn-B
  conn-A ran: SELECT * FROM students
close conn-B
close conn-A
caught: query rejected (both connections were already closed)
```

> **Watch out:** If `close()` itself throws while another exception is already in flight, Java keeps the original and attaches the close error as a **suppressed** exception (`e.getSuppressed()`). The old manual `finally { x.close(); }` pattern lost the original instead.

> Remember: try (Resource r = ...) { } closes r automatically, in reverse order, even on exceptions. Use it for every file, stream and connection.

> **In real projects:** JDBC code uses try-with-resources for `Connection`, `PreparedStatement` and `ResultSet`; Spring's `JdbcTemplate` and JPA do the same for you behind the scenes.

## Reading and writing files

**In plain words:** The modern way to work with files is `java.nio.file`: a `Path` says *where* the file is, and the `Files` class has ready-made methods: `write`, `readAllLines`, and `newBufferedReader`/`newBufferedWriter` for big files. File operations throw the checked `IOException`.

```java
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.List;

public class Main {
    public static void main(String[] args) throws IOException {
        Path file = Files.createTempFile("marks", ".csv");            // a temporary file for this demo

        // 1. Write lines in one call
        Files.write(file, List.of("name,marks", "Asha,86", "Ravi,72", "Meera,91"));

        // 2. Read line by line (good for big files: one line in memory at a time)
        int total = 0, count = 0;
        try (BufferedReader reader = Files.newBufferedReader(file)) {
            reader.readLine();                                          // skip the header
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split(",");
                total += Integer.parseInt(parts[1]);
                count++;
            }
        }
        System.out.println("students " + count + ", average " + (double) total / count);

        // 3. Append one more line
        try (BufferedWriter writer = Files.newBufferedWriter(file, StandardOpenOption.APPEND)) {
            writer.write("Kiran,64");
            writer.newLine();
        }

        // 4. Read everything at once (fine for small files)
        List<String> lines = Files.readAllLines(file);
        System.out.println("lines now: " + lines.size() + ", last: " + lines.get(lines.size() - 1));

        Files.delete(file);
        try {
            Files.readAllLines(file);
        } catch (NoSuchFileException e) {
            System.out.println("NoSuchFileException after delete (a checked IOException)");
        }
    }
}
```

**Output**

```text
students 3, average 83.0
lines now: 5, last: Kiran,64
NoSuchFileException after delete (a checked IOException)
```

| Class | Use for |
|---|---|
| `Files.readAllLines` / `Files.readString` | Small files, all at once |
| `BufferedReader` / `BufferedWriter` | Big files, line by line |
| `FileInputStream` / `FileOutputStream` | Raw bytes (images, PDFs) |
| `ObjectOutputStream` (serialization) | Saving whole objects; legacy, prefer JSON |

> **Watch out:** `main(...) throws IOException` is fine for small programs, but in real code handle the exception where you can do something about it (show a message, retry, use a default).

> Remember: Path + Files for modern file I/O; buffered readers for big files; always close (try-with-resources); IOException is checked.

> **In real projects:** Apps read config files, import CSV uploads, write reports and export data. Large files are streamed line by line (or with `Files.lines(...)` as a stream) so memory stays small.

## Interview answers

**Checked vs unchecked exceptions?**
Checked exceptions extend `Exception` (but not `RuntimeException`) and must be caught or declared with `throws`; the compiler enforces it. They represent recoverable external problems like `IOException`. Unchecked exceptions extend `RuntimeException`, aren't enforced by the compiler, and usually indicate bugs or invalid input, like `NullPointerException` or `IllegalArgumentException`.

**throw vs throws?**
`throw` is a statement inside a method that actually raises one exception object: `throw new IllegalArgumentException("bad")`. `throws` appears in a method signature to declare which checked exceptions the method may pass on to its callers: `void read() throws IOException`.

**Does finally always run?**
It runs whether the try completes normally, throws, or returns, and even if the catch throws. It does not run if the JVM halts first: `System.exit()`, a killed process or crash, or a try block that never finishes.

**Error vs Exception?**
Both extend `Throwable`. `Error` signals serious problems with the JVM or environment, such as `OutOfMemoryError` or `StackOverflowError`, that applications shouldn't try to catch. `Exception` covers conditions a program can reasonably catch and handle.

**What is try-with-resources?**
A try statement that declares resources in parentheses: `try (var r = new BufferedReader(...)) { ... }`. Any resource implementing `AutoCloseable` is closed automatically when the block ends, in reverse order of creation, even if an exception occurs. Exceptions from `close()` are attached as suppressed exceptions instead of hiding the original.

**How do you create a custom exception?**
Extend `Exception` for a checked one or `RuntimeException` for an unchecked one, add constructors that call `super(message)` and `super(message, cause)`, and optionally add fields with extra details (like an amount or an id). Then `throw new MyException(...)` where the condition occurs.
