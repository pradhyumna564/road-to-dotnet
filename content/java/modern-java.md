## Java's release train

**In plain words:** Since Java 9 (2017), a new version comes out **every six months**, and every two years one of them is an **LTS** (Long-Term Support) release that companies standardise on: **Java 11, 17, 21 and 25**. Most new projects use 17 or 21. This lesson covers the features you'll see in modern codebases and interviews.

| Version | Year | Headline features |
|---|---|---|
| 8 (LTS) | 2014 | lambdas, streams, Optional, java.time |
| 10 | 2018 | `var` |
| 11 (LTS) | 2018 | `String.isBlank/strip/repeat/lines`, `HttpClient`, `java File.java` |
| 14 | 2020 | switch expressions |
| 15 | 2020 | text blocks |
| 16 | 2021 | records, pattern matching for `instanceof` |
| 17 (LTS) | 2021 | sealed classes |
| 21 (LTS) | 2023 | virtual threads, pattern matching for `switch`, record patterns, sequenced collections |

> Remember: LTS versions are 8, 11, 17, 21 (and 25). Target the newest LTS your company supports.

> **In real projects:** Spring Boot 3 requires Java 17+, which pushed most companies off Java 8/11. Many teams are now on 21 for virtual threads.

## var: local variable type inference (Java 10)

**In plain words:** `var` lets the compiler work out a **local variable's** type from the value you assign. The variable is still **strongly typed**: its type is fixed at compile time, so Java does not become a dynamic language. It just saves you from repeating long type names.

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        var name = "Asha";                                     // inferred: String
        var marks = 91;                                        // int
        var subjects = new ArrayList<String>();                // ArrayList<String>
        subjects.add("DSA");
        var byBranch = new HashMap<String, List<String>>();    // saves typing long generic types
        byBranch.put("CSE", List.of(name));

        for (var entry : byBranch.entrySet())                  // var in loops
            System.out.println(entry.getKey() + " -> " + entry.getValue());

        // name = 42;                                          // compile error: name is a String forever
        // var nothing;                                        // compile error: needs an initializer
        // var x = null;                                       // compile error: can't infer from null
        System.out.println(name + " " + (marks + 1) + " " + subjects + " " + ((Object) marks).getClass().getSimpleName());
    }
}
```

**Output**

```text
CSE -> [Asha]
Asha 92 [DSA] Integer
```

`var` works only for **local variables** (including loop variables and try-with-resources), not for fields, method parameters or return types.

> **Watch out:** Don't hide useful information: `var result = service.process();` tells the reader nothing. Use `var` when the type is obvious from the right-hand side (`new`, a literal, a well-named factory).

> Remember: var = compiler infers the local variable's type; still static typing; locals only; must be initialised.

> **In real projects:** Common in tests and in code with long generic types (`var grouped = orders.stream().collect(groupingBy(...))`); many teams have a style rule about when to use it.

## Switch expressions (Java 14)

**In plain words:** The arrow-form `switch` can now **return a value**. There's no fall-through and no `break`, several labels can share a case (`case 4, 6, 9, 11 ->`), and for block cases you return the value with **`yield`**. When you switch over an enum and cover every value, no `default` is needed, and the compiler tells you when someone adds a new enum value.

```java
public class Main {
    enum Plan { FREE, STUDENT, PRO }

    static double monthlyFee(Plan plan) {
        return switch (plan) {                          // an expression: produces a value
            case FREE -> 0;
            case STUDENT -> 99;
            case PRO -> {
                double base = 499;
                yield base - 50;                        // yield: the value of a block case
            }
        };                                              // no default: every enum value is covered
    }

    public static void main(String[] args) {
        for (Plan p : Plan.values()) System.out.println(p + " -> " + monthlyFee(p));

        int month = 2;
        int days = switch (month) {
            case 4, 6, 9, 11 -> 30;
            case 2 -> 28;
            default -> 31;
        };
        System.out.println("month " + month + " has " + days + " days");
    }
}
```

**Output**

```text
FREE -> 0.0
STUDENT -> 99.0
PRO -> 449.0
month 2 has 28 days
```

| | Switch statement (old) | Switch expression (new) |
|---|---|---|
| Returns a value | No | Yes |
| Fall-through | Yes (needs `break`) | No |
| Multiple labels | `case 1: case 2:` | `case 1, 2 ->` |
| Must cover all cases | No | Yes (exhaustive) |

> Remember: switch can be an expression (->, no break, yield for blocks) and must be exhaustive.

> **In real projects:** Mapping statuses to labels, plans to prices and event types to handlers, all with a compiler check that no case was forgotten.

## Text blocks (Java 15)

**In plain words:** A **text block** is a multi-line string between `"""` marks. You write JSON, SQL or HTML exactly as it looks: no `\n`, no `+` between lines, no escaped quotes. The common indentation is stripped automatically, and `formatted()` fills in values.

```java
public class Main {
    public static void main(String[] args) {
        String sql = """
            SELECT name, marks
            FROM students
            WHERE branch = 'CSE'
              AND marks >= %d
            ORDER BY marks DESC
            """.formatted(75);                   // formatted(): String.format as a method
        System.out.print(sql);

        String oneLine = """
            Hello \
            Java""";                             // a backslash at the end of a line joins it with the next
        System.out.println(oneLine + " | lines in sql: " + sql.lines().count());
    }
}
```

**Output**

```text
SELECT name, marks
FROM students
WHERE branch = 'CSE'
  AND marks >= 75
ORDER BY marks DESC
Hello Java | lines in sql: 5
```

> **Watch out:** Never build SQL by pasting **user input** into a text block or `formatted()`. That's SQL injection. Use `PreparedStatement` parameters (`?`) for values; text blocks are for the query's *shape*.

> Remember: """ ... """ = multi-line string; indentation is stripped; formatted() fills placeholders.

> **In real projects:** Native SQL in `@Query` annotations, JSON bodies in API tests, and HTML email templates.

## Records (Java 16)

**In plain words:** A **record** is a short way to declare an **immutable data class**. From one line, `record Student(String name, String branch, int marks)`, Java generates:
- the `private final` fields,
- a constructor,
- accessor methods (`name()`, not `getName()`),
- and `equals`, `hashCode` and `toString`.

You can still add validation (in a *compact constructor*), methods and static factories.

```java
import java.util.*;

record Student(String name, String branch, int marks) {
    Student {                                                   // compact constructor: validation
        if (marks < 0 || marks > 100) throw new IllegalArgumentException("marks out of range: " + marks);
        name = name.trim();                                     // can normalise parameters
    }

    boolean passed() { return marks >= 40; }                    // records can have methods

    static Student topper(String name) { return new Student(name, "CSE", 100); }   // and static factories
}

public class Main {
    public static void main(String[] args) {
        Student a = new Student("  Asha ", "CSE", 91);
        Student b = new Student("Asha", "CSE", 91);
        System.out.println(a);                                                  // toString generated
        System.out.println("name() = [" + a.name() + "], marks() = " + a.marks() + ", passed = " + a.passed());
        System.out.println("equals: " + a.equals(b) + ", same hashCode: " + (a.hashCode() == b.hashCode()));
        System.out.println("as a HashSet key: " + new HashSet<>(List.of(a, b)).size() + " element");
        System.out.println(Student.topper("Meera"));
        try {
            new Student("Ravi", "ECE", 120);
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
        Student updated = new Student(a.name(), a.branch(), a.marks() + 2);    // immutable: build a new one to "change" it
        System.out.println("updated copy: " + updated + ", original: " + a.marks());
    }
}
```

**Output**

```text
Student[name=Asha, branch=CSE, marks=91]
name() = [Asha], marks() = 91, passed = true
equals: true, same hashCode: true
as a HashSet key: 1 element
Student[name=Meera, branch=CSE, marks=100]
rejected: marks out of range: 120
updated copy: Student[name=Asha, branch=CSE, marks=93], original: 91
```

| Record | Normal class |
|---|---|
| fields are always `final` | your choice |
| can't extend another class (implicitly extends `Record`) | can extend |
| can implement interfaces | can implement |
| `equals`/`hashCode`/`toString` generated from all fields | write them or generate them |
| ideal for DTOs, API requests/responses, map keys, value objects | entities with changing state |

> **Watch out:** Records are *shallowly* immutable. A record holding a `List` still lets someone add to that list; copy it in the compact constructor (`items = List.copyOf(items);`). JPA entities can't be records (JPA needs mutable fields and a no-arg constructor).

> Remember: record = immutable data carrier with constructor, accessors, equals, hashCode and toString generated; validate in the compact constructor.

> **In real projects:** Request/response DTOs in Spring controllers (Jackson supports records), query projections, event payloads and composite map keys are now usually records.

## Pattern matching for instanceof (Java 16)

**In plain words:** The old pattern was check, then cast, then use: `if (o instanceof String) { String s = (String) o; ... }`. Now the check **declares a variable** that's already cast: `if (o instanceof String s)`. You can even use it in the same condition.

```java
public class Main {
    static String describe(Object o) {
        if (o instanceof String s && !s.isEmpty()) return "text of length " + s.length();   // s is ready to use
        if (o instanceof Integer i) return "number, doubled = " + (i * 2);
        if (o instanceof int[] arr) return "array of " + arr.length;
        return "something else: " + o;
    }

    public static void main(String[] args) {
        Object[] things = {"Java", 21, new int[]{1, 2, 3}, 4.5, null};
        for (Object o : things) System.out.println(describe(o));
    }
}
```

**Output**

```text
text of length 4
number, doubled = 42
array of 3
something else: 4.5
something else: null
```

> Remember: o instanceof Type name checks and casts in one step; name is only in scope where the check is known to be true.

> **In real projects:** It's used in `equals` implementations (`if (!(o instanceof Book b)) return false;`) and in handling mixed event or message types.

## Sealed classes (Java 17)

**In plain words:** A **sealed** class or interface lists exactly **which classes may extend it**, with `permits`. Nobody else can add a subtype. That gives you a closed set of types, like an enum but where each case can carry different data, and the compiler can check that a `switch` handles every case.

```java
// Requires Java 21 to run this whole program (sealed types + pattern matching for switch + record patterns)
sealed interface Payment permits Upi, Card, Wallet {}             // ONLY these three may implement it
record Upi(String vpa, double amount) implements Payment {}
record Card(String last4, double amount, boolean international) implements Payment {}
record Wallet(String provider, double amount) implements Payment {}

public class Main {
    static double fee(Payment p) {
        return switch (p) {                                          // no default: the compiler knows every case
            case Upi u -> 0;
            case Card(String last4, double amount, boolean intl) when intl -> amount * 0.035;   // record pattern + guard
            case Card c -> c.amount() * 0.02;
            case Wallet(var provider, var amount) -> provider.equals("CampusPay") ? 0 : 5;
        };
    }

    public static void main(String[] args) {
        Payment[] payments = {
                new Upi("asha@upi", 500), new Card("4242", 1000, false),
                new Card("1881", 1000, true), new Wallet("CampusPay", 200) };
        for (Payment p : payments) System.out.printf("%-6s fee %.2f%n", p.getClass().getSimpleName(), fee(p));
    }
}
```

**Output**

```text
Upi    fee 0.00
Card   fee 20.00
Card   fee 35.00
Wallet fee 0.00
```

A permitted subclass must say how the hierarchy continues: `final` (no further subclasses; records are implicitly final), `sealed` (another closed set), or `non-sealed` (open again).

> Remember: sealed + permits = a closed list of subtypes; combined with records and switch, the compiler checks that every case is handled.

> **In real projects:** Modelling results and states: `sealed interface PaymentResult permits Success, Declined, Pending`, API error types, and domain events. If a new case is added later, every switch that doesn't handle it fails to compile.

## Pattern matching for switch and record patterns (Java 21)

**In plain words:** `switch` can now match on **types** (`case Upi u ->`), **take records apart** into their fields (`case Card(String last4, double amount, boolean intl) ->`), and add conditions with **`when`**. Together with sealed types, this replaces long if-instanceof-cast chains and the Visitor pattern. The `fee` method in the program above uses all three.

| Feature | Example |
|---|---|
| Type pattern | `case Upi u -> ...` |
| Record pattern (deconstruction) | `case Card(var last4, var amount, var intl) -> ...` |
| Guard | `case Card c when c.amount() > 10_000 -> ...` |
| null handling | `case null -> ...` (otherwise a null throws NPE) |
| Exhaustiveness | no `default` needed over a sealed type |

> **Watch out:** Order matters: a more specific case (`Card ... when intl`) must come before a general one (`Card c`), or the compiler reports it as unreachable ("dominated").

> Remember: switch (obj) { case Type t -> ...; case Rec(var a, var b) when cond -> ... }. Type patterns, record deconstruction, guards, exhaustive over sealed types.

> **In real projects:** Handling commands, events and parsed messages: `switch (event) { case OrderPlaced e -> ...; case OrderCancelled e -> ...; }`, with the compiler guarding against a forgotten event type.

## Sequenced collections (Java 21)

**In plain words:** Collections with a defined order (`List`, `Deque`, `LinkedHashSet`, `LinkedHashMap`, `TreeMap`...) now share one interface with simple, consistent methods: `getFirst()`, `getLast()`, `addFirst()`, `addLast()`, `removeFirst()`, `removeLast()` and `reversed()`. Maps get `firstEntry()`, `lastEntry()` and `pollFirstEntry()`.

```java
// Requires Java 21: SequencedCollection / SequencedMap
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> queue = new ArrayList<>(List.of("Asha", "Ravi", "Meera"));
        System.out.println(queue.getFirst() + " ... " + queue.getLast());        // instead of get(0) / get(size() - 1)
        queue.addFirst("Dev");
        System.out.println(queue + " reversed " + queue.reversed());

        LinkedHashMap<String, Integer> ranks = new LinkedHashMap<>();
        ranks.put("Asha", 1);
        ranks.put("Ravi", 2);
        ranks.put("Meera", 3);
        System.out.println("first " + ranks.firstEntry() + ", last " + ranks.lastEntry());
        ranks.pollFirstEntry();
        System.out.println("after pollFirstEntry: " + ranks);
    }
}
```

**Output**

```text
Asha ... Meera
[Dev, Asha, Ravi, Meera] reversed [Meera, Ravi, Asha, Dev]
first Asha=1, last Meera=3
after pollFirstEntry: {Ravi=2, Meera=3}
```

> Remember: Ordered collections now share getFirst/getLast/addFirst/addLast/removeFirst/removeLast/reversed().

> **In real projects:** Cleaner code for "latest item" / "oldest item" logic and LRU-style maps; `reversed()` returns a view, not a copy, so it's cheap.

## Virtual threads (Java 21)

**In plain words:** A normal (**platform**) thread is a real OS thread: each costs about 1 MB of stack, so a server can only afford a few thousand. A **virtual thread** is a lightweight thread managed by the JVM, costing a few KB, so you can have **millions**. When a virtual thread blocks (waiting on a database, an HTTP call or `sleep`), the JVM parks it and frees the underlying OS thread (the **carrier**) to run another virtual thread. You keep writing simple blocking code and still get huge concurrency.

```java
// Requires Java 21: virtual threads
import java.util.concurrent.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) throws Exception {
        long start = System.currentTimeMillis();
        try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {   // one virtual thread per task
            var futures = IntStream.range(0, 10_000)
                    .mapToObj(i -> executor.submit(() -> {
                        Thread.sleep(1000);              // blocking is fine: the carrier thread is freed meanwhile
                        return i;
                    }))
                    .toList();
            long sum = 0;
            for (var f : futures) sum += f.get();
            System.out.println("10,000 tasks that each sleep 1 s, sum = " + sum);
        }                                                // ExecutorService is AutoCloseable since Java 19
        System.out.println("finished in under 5 s? " + (System.currentTimeMillis() - start < 5000));

        Thread vt = Thread.ofVirtual().start(() -> System.out.println("am I virtual? " + Thread.currentThread().isVirtual()));
        vt.join();
    }
}
```

**Output**

```text
10,000 tasks that each sleep 1 s, sum = 49995000
finished in under 5 s? true
am I virtual? true
```

With a fixed pool of 200 platform threads, the same 10,000 one-second tasks would take about 50 seconds.

| | Platform thread | Virtual thread |
|---|---|---|
| Backed by | one OS thread, for its whole life | JVM-scheduled, mounted on a carrier OS thread when running |
| Memory | ~1 MB stack | a few KB, grows as needed |
| How many | thousands | millions |
| Best for | CPU-heavy work | I/O-heavy work (HTTP, DB, files) |
| Pool them? | yes | **no**: create one per task |

> **Watch out:** Virtual threads don't make CPU-bound code faster. Don't pool them, and use `ReentrantLock` instead of long `synchronized` blocks around blocking I/O (in Java 21, that **pins** the virtual thread to its carrier; Java 24 fixed this).

> Remember: Virtual threads = cheap JVM-managed threads for blocking I/O; one per task, no pooling; same Thread API, massive concurrency.

> **In real projects:** Spring Boot 3.2+ can run every request on a virtual thread (`spring.threads.virtual.enabled=true`), giving reactive-level throughput with simple blocking code.

## Interview answers

**What is a record and when would you use one?**
A record is a concise, immutable data class: `record Point(int x, int y)` generates private final fields, a canonical constructor, accessors (`x()`), and `equals`, `hashCode` and `toString`. Use records for DTOs, API request/response objects, value objects, map keys and query results. Avoid them for JPA entities or anything with mutable state or inheritance.

**What are sealed classes for?**
They restrict which classes can extend or implement a type (`sealed interface Shape permits Circle, Square`). That gives you a closed, known set of subtypes, so the compiler can check that a `switch` over them is exhaustive, and it documents and enforces your domain model (for example, a payment result can only be Success, Declined or Pending).

**What are virtual threads and how are they different from platform threads?**
Virtual threads (Java 21) are lightweight threads scheduled by the JVM rather than the OS. A platform thread is tied one-to-one to an expensive OS thread, so you can have only a few thousand. Virtual threads cost a few KB, are mounted on a small pool of carrier threads, and unmount when they block, so you can run millions of concurrent blocking tasks with plain synchronous code. They help I/O-bound workloads, not CPU-bound ones, and shouldn't be pooled.

**What does var do? Is Java now dynamically typed?**
`var` (Java 10) lets the compiler infer a local variable's type from its initializer. Java is still statically typed: the type is fixed at compile time and can't change, and `var` works only for local variables with an initializer (not fields, parameters or return types).

**Switch statement vs switch expression?**
A switch statement executes branches and, in the classic colon form, falls through unless you `break`. A switch expression (`->` form) produces a value, never falls through, allows multiple comma-separated labels, uses `yield` to return from block cases, and must be exhaustive (cover every possible value, or have a `default`).
