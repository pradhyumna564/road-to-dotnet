## Lambda expressions

**In plain words:** A **lambda** is a short, unnamed function you can pass around like a value: `(parameters) -> expression`. Before Java 8, passing "a bit of behaviour" (like how to compare two names) meant writing a whole anonymous class. A lambda says the same thing in one line.

> **Real life:** Instead of hiring a full-time employee (a named class) to do one small job, you write the job on a sticky note and hand it over. That sticky note is the lambda.

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("Meera", "Ravi", "Kiran", "Asha"));

        // Before Java 8: an anonymous class just to say "compare by length"
        Collections.sort(names, new Comparator<String>() {
            @Override
            public int compare(String a, String b) { return a.length() - b.length(); }
        });
        System.out.println("anonymous class: " + names);

        // Java 8: the same idea as a lambda, (parameters) -> expression
        names.sort((a, b) -> b.length() - a.length());
        System.out.println("lambda:          " + names);

        Runnable greet = () -> System.out.println("lambda with no parameters ran");
        greet.run();

        int bonus = 5;                                       // effectively final: never reassigned
        names.forEach(n -> System.out.println("  " + n + " -> " + (n.length() + bonus)));
        // bonus = 6;                                        // would break the lambda above
    }
}
```

**Output**

```text
anonymous class: [Ravi, Asha, Meera, Kiran]
lambda:          [Meera, Kiran, Ravi, Asha]
lambda with no parameters ran
  Meera -> 10
  Kiran -> 10
  Ravi -> 9
  Asha -> 9
```

Lambda syntax forms:

| Form | Example |
|---|---|
| no parameters | `() -> System.out.println("hi")` |
| one parameter | `n -> n * 2` (brackets optional) |
| several parameters | `(a, b) -> a + b` |
| with a block | `(a, b) -> { int s = a + b; return s; }` |
| with types | `(String a, String b) -> a.compareTo(b)` |

> **Watch out:** A lambda can read local variables only if they're **effectively final** (never reassigned). That's a compile-time rule, so the lambda can safely keep a copy even after the method returns.

> Remember: Lambda = (params) -> body; it's an implementation of a functional interface; captured locals must be effectively final.

> **In real projects:** Lambdas are everywhere: sorting (`list.sort(...)`), event handlers, `CompletableFuture` callbacks, Spring configuration, and every stream pipeline.

## Functional interfaces

**In plain words:** A **functional interface** has exactly **one abstract method**. Any lambda can be used wherever one is expected, and the lambda *becomes* the implementation of that single method. Java 8 ships ready-made ones in `java.util.function`, so you rarely need to write your own.

| Interface | Method | Shape | Example use |
|---|---|---|---|
| `Predicate<T>` | `test(T)` | T → boolean | filtering |
| `Function<T, R>` | `apply(T)` | T → R | transforming |
| `Consumer<T>` | `accept(T)` | T → nothing | printing, saving |
| `Supplier<T>` | `get()` | nothing → T | creating, lazy values |
| `BiFunction<T, U, R>` | `apply(T, U)` | (T, U) → R | combining two values |
| `UnaryOperator<T>` | `apply(T)` | T → T | modifying a value |

```java
import java.util.function.*;

@FunctionalInterface
interface DiscountRule {                         // exactly ONE abstract method: usable with lambdas
    double apply(double price);
}

public class Main {
    public static void main(String[] args) {
        Predicate<Integer> passed = marks -> marks >= 40;
        Predicate<Integer> distinction = marks -> marks >= 75;
        Function<Integer, String> grade = marks -> marks >= 90 ? "O" : marks >= 75 ? "A" : "B";
        Consumer<String> printer = s -> System.out.println("  > " + s);
        Supplier<String> today = () -> "2026-12-14";
        BiFunction<Integer, Integer, Integer> percent = (got, total) -> got * 100 / total;
        UnaryOperator<String> shout = s -> s.toUpperCase() + "!";

        System.out.println("passed(35)=" + passed.test(35) + ", passed AND distinction (80)=" + passed.and(distinction).test(80) + ", negate(35)=" + passed.negate().test(35));
        System.out.println("grade(92)=" + grade.apply(92) + ", grade then length=" + grade.andThen(String::length).apply(92));
        printer.accept("results published on " + today.get());
        System.out.println("percent(43, 50)=" + percent.apply(43, 50) + ", shout=" + shout.apply("placed"));

        DiscountRule festive = price -> price * 0.8;
        DiscountRule flat100 = price -> Math.max(0, price - 100);
        System.out.println("festive(500)=" + festive.apply(500) + ", flat100(500)=" + flat100.apply(500));
    }
}
```

**Output**

```text
passed(35)=false, passed AND distinction (80)=true, negate(35)=true
grade(92)=O, grade then length=1
  > results published on 2026-12-14
percent(43, 50)=86, shout=PLACED!
festive(500)=400.0, flat100(500)=400.0
```

`@FunctionalInterface` is optional, but it makes the compiler complain if someone adds a second abstract method. Older interfaces like `Runnable`, `Callable` and `Comparator` are functional interfaces too.

> Remember: One abstract method = functional interface = can be a lambda. Predicate tests, Function transforms, Consumer uses, Supplier creates.

> **In real projects:** Passing behaviour as a parameter: retry policies (`Supplier<T>`), validation rules (`Predicate<Order>`), mapping functions (`Function<Entity, Dto>`), and callbacks (`Consumer<Result>`).

## Method references

**In plain words:** When a lambda only calls one existing method, you can name that method directly with `::`. `s -> s.toUpperCase()` becomes `String::toUpperCase`. It's shorter, and it reads like a sentence.

```java
import java.util.*;
import java.util.function.*;

public class Main {
    static boolean isTopper(int marks) { return marks >= 90; }

    public static void main(String[] args) {
        List<String> names = List.of("asha", "ravi", "meera");

        names.forEach(System.out::println);                       // 1. method of a particular object
        Predicate<Integer> topper = Main::isTopper;               // 2. static method
        Function<String, String> upper = String::toUpperCase;     // 3. instance method of any object of a type
        Supplier<List<String>> newList = ArrayList::new;          // 4. constructor
        Function<String, Integer> parse = Integer::parseInt;

        List<String> result = newList.get();
        for (String n : names) result.add(upper.apply(n));
        System.out.println(result + " topper(95)=" + topper.test(95) + " parse(\"42\")+1=" + (parse.apply("42") + 1));
    }
}
```

**Output**

```text
asha
ravi
meera
[ASHA, RAVI, MEERA] topper(95)=true parse("42")+1=43
```

| Kind | Syntax | Lambda it replaces |
|---|---|---|
| Static method | `Main::isTopper` | `m -> Main.isTopper(m)` |
| Method of a specific object | `System.out::println` | `x -> System.out.println(x)` |
| Instance method of a type | `String::toUpperCase` | `s -> s.toUpperCase()` |
| Constructor | `ArrayList::new` | `() -> new ArrayList<>()` |

> Remember: ClassName::method or object::method replaces a lambda that just calls that method; four kinds: static, bound object, any object of a type, constructor.

> **In real projects:** Stream code is full of them: `.map(Order::getTotal)`, `.filter(Objects::nonNull)`, `.forEach(repository::save)`, `.collect(Collectors.groupingBy(Order::getStatus))`.

## The Stream API: filter, map, sorted, limit

**In plain words:** A **stream** is a pipeline that items flow through: you describe *what* you want (keep these, change them like this, sort, take 3) instead of writing loops and temporary lists. Streams don't change the original collection; they produce a new result.

```text
list.stream()  ──▶  filter(m >= 40)  ──▶  map(m -> label)  ──▶  collect(toList())
   source           intermediate          intermediate          terminal (runs it all)
```

```java
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> marks = List.of(72, 45, 91, 38, 88, 91, 64, 29);

        List<Integer> passedLoop = new ArrayList<>();             // old style: loop + if + temp list
        for (int m : marks) if (m >= 40) passedLoop.add(m);
        System.out.println("loop:   " + passedLoop);

        List<Integer> passed = marks.stream()                      // stream style: say WHAT you want
                .filter(m -> m >= 40)
                .collect(Collectors.toList());
        System.out.println("stream: " + passed);

        List<Integer> top3 = marks.stream()
                .distinct()                                        // drop the duplicate 91
                .sorted(Comparator.reverseOrder())
                .limit(3)
                .collect(Collectors.toList());
        System.out.println("top 3 distinct: " + top3);

        List<String> labels = marks.stream()
                .filter(m -> m >= 40)
                .map(m -> m >= 75 ? m + ":A" : m + ":B")           // transform each element
                .collect(Collectors.toList());
        System.out.println("labels: " + labels);
        System.out.println("original list untouched: " + marks);
    }
}
```

**Output**

```text
loop:   [72, 45, 91, 88, 91, 64]
stream: [72, 45, 91, 88, 91, 64]
top 3 distinct: [91, 88, 72]
labels: [72:B, 45:B, 91:A, 88:A, 91:A, 64:B]
original list untouched: [72, 45, 91, 38, 88, 91, 64, 29]
```

Common intermediate operations: `filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit`, `skip`, `peek`.

> **Watch out:** Streams aren't always better. A simple loop with a `break`, or code that updates several variables at once, is often clearer as a loop. Don't modify outside variables or the source list from inside a lambda.

> Remember: source.stream() → intermediate ops (filter, map, sorted...) → one terminal op (collect, count...). The source is never modified.

> **In real projects:** Converting entities to DTOs (`.map(UserDto::from)`), filtering active records, and picking the top N items are classic stream jobs in service code.

## Terminal operations: collect, reduce, count and friends

**In plain words:** A **terminal operation** ends the pipeline and produces a result: a collection, a number, a boolean, an `Optional`, or a side effect like printing. Nothing in the pipeline runs until a terminal operation is called.

```java
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> prices = List.of(250, 120, 499, 80, 320);

        long count = prices.stream().filter(p -> p > 100).count();
        int total = prices.stream().reduce(0, Integer::sum);                  // fold everything into one value
        int totalAgain = prices.stream().mapToInt(Integer::intValue).sum();   // IntStream: sum/average/max built in
        OptionalDouble avg = prices.stream().mapToInt(p -> p).average();
        Optional<Integer> cheapest = prices.stream().min(Integer::compare);
        boolean anyFree = prices.stream().anyMatch(p -> p == 0);
        boolean allUnder500 = prices.stream().allMatch(p -> p < 500);
        Optional<Integer> firstOver300 = prices.stream().filter(p -> p > 300).findFirst();

        System.out.println("count>100=" + count + ", total=" + total + ", sum=" + totalAgain + ", avg=" + avg.getAsDouble());
        System.out.println("cheapest=" + cheapest.get() + ", anyFree=" + anyFree + ", allUnder500=" + allUnder500 + ", firstOver300=" + firstOver300.get());
        System.out.println("IntStream.rangeClosed(1, 5) sum of squares = " + IntStream.rangeClosed(1, 5).map(i -> i * i).sum());
    }
}
```

**Output**

```text
count>100=4, total=1269, sum=1269, avg=253.8
cheapest=80, anyFree=false, allUnder500=true, firstOver300=499
IntStream.rangeClosed(1, 5) sum of squares = 55
```

| Terminal op | Returns |
|---|---|
| `collect(...)` | a List, Set, Map or String |
| `count()` | `long` |
| `reduce(identity, op)` | one combined value |
| `min` / `max` / `findFirst` / `findAny` | `Optional<T>` |
| `anyMatch` / `allMatch` / `noneMatch` | `boolean` (short-circuits) |
| `forEach` | nothing (side effects) |

> **Watch out:** `Stream<Integer>` boxes every number. For sums and averages over big data, use `mapToInt` / `IntStream` to work with plain `int`s.

> Remember: Terminal ops trigger the pipeline and give a result; use IntStream (mapToInt) for number crunching; min/max/findFirst return Optional.

> **In real projects:** Totals for a cart (`mapToDouble(Item::price).sum()`), checks like `anyMatch(Order::isOverdue)`, and reports built with `collect` are typical.

## Collectors: groupingBy, partitioningBy, joining, toMap

**In plain words:** `Collectors` turns a stream into a structured result. The star is `groupingBy`, which works like SQL's GROUP BY: it buckets items by a key and then counts, averages or lists each bucket.

```java
import java.util.*;
import java.util.stream.*;

class Student {
    final String name, branch;
    final int marks;

    Student(String name, String branch, int marks) { this.name = name; this.branch = branch; this.marks = marks; }
    String getName() { return name; }
    String getBranch() { return branch; }
    int getMarks() { return marks; }
}

public class Main {
    public static void main(String[] args) {
        List<Student> students = List.of(
                new Student("Asha", "CSE", 91), new Student("Ravi", "ECE", 72),
                new Student("Meera", "CSE", 64), new Student("Kiran", "ME", 38), new Student("Dev", "ECE", 85));

        Map<String, List<String>> namesByBranch = students.stream().collect(
                Collectors.groupingBy(Student::getBranch, TreeMap::new, Collectors.mapping(Student::getName, Collectors.toList())));
        System.out.println("by branch:    " + namesByBranch);

        Map<String, Long> countByBranch = students.stream().collect(
                Collectors.groupingBy(Student::getBranch, TreeMap::new, Collectors.counting()));
        System.out.println("count:        " + countByBranch);

        Map<String, Double> avgByBranch = students.stream().collect(
                Collectors.groupingBy(Student::getBranch, TreeMap::new, Collectors.averagingInt(Student::getMarks)));
        System.out.println("average:      " + avgByBranch);

        Map<Boolean, List<String>> passFail = students.stream().collect(
                Collectors.partitioningBy(s -> s.getMarks() >= 40, Collectors.mapping(Student::getName, Collectors.toList())));
        System.out.println("pass / fail:  " + passFail);

        String roll = students.stream().map(Student::getName).sorted().collect(Collectors.joining(", ", "[", "]"));
        System.out.println("joined:       " + roll);

        Map<String, Integer> marksByName = students.stream().collect(Collectors.toMap(Student::getName, Student::getMarks));
        System.out.println("Asha's marks: " + marksByName.get("Asha"));
    }
}
```

**Output**

```text
by branch:    {CSE=[Asha, Meera], ECE=[Ravi, Dev], ME=[Kiran]}
count:        {CSE=2, ECE=2, ME=1}
average:      {CSE=77.5, ECE=78.5, ME=38.0}
pass / fail:  {false=[Kiran], true=[Asha, Ravi, Meera, Dev]}
joined:       [Asha, Dev, Kiran, Meera, Ravi]
Asha's marks: 91
```

> **Watch out:** `toMap` throws `IllegalStateException` on a duplicate key. Pass a merge function to decide what happens: `toMap(k, v, (a, b) -> a)`.

> Remember: groupingBy = SQL GROUP BY (add counting/averaging/mapping downstream); partitioningBy = split into true/false; joining builds strings.

> **In real projects:** Dashboards and reports: orders per status, revenue per city, average rating per restaurant. These are often computed with groupingBy when the data is already in memory.

## Lazy evaluation: how a stream actually runs

**In plain words:** Intermediate operations are **lazy**: building the pipeline does nothing. When the terminal operation runs, items go through the *whole* pipeline **one at a time**, and processing stops as soon as the answer is known (short-circuiting). A stream can be used **only once**.

```java
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<String> names = List.of("Asha", "Ravi", "Meera", "Kiran", "Dev");

        Stream<String> pipeline = names.stream()
                .filter(n -> { System.out.println("  filter " + n); return n.length() > 4; })
                .map(n -> { System.out.println("  map    " + n); return n.toUpperCase(); });
        System.out.println("pipeline built, nothing printed yet (no terminal operation)");

        Optional<String> first = pipeline.findFirst();       // terminal: NOW items flow, one at a time
        System.out.println("findFirst = " + first.get() + " (Kiran and Dev were never touched)");

        try {
            pipeline.count();                                 // a stream can be consumed only once
        } catch (IllegalStateException e) {
            System.out.println("reusing a stream -> IllegalStateException");
        }
    }
}
```

**Output**

```text
pipeline built, nothing printed yet (no terminal operation)
  filter Asha
  filter Ravi
  filter Meera
  map    Meera
findFirst = MEERA (Kiran and Dev were never touched)
reusing a stream -> IllegalStateException
```

| | Collection | Stream |
|---|---|---|
| Stores data? | Yes | No, it's a view over a source |
| Evaluated | Eagerly | Lazily, when a terminal op runs |
| Reusable? | Yes | No, use once |
| Can be infinite? | No | Yes (`Stream.iterate`, `generate` + `limit`) |
| Iteration | External (you write the loop) | Internal (the stream loops) |

> **Watch out:** `parallelStream()` isn't a free speed-up. It uses the shared ForkJoin pool, adds overhead for small lists, and breaks code with side effects. Measure before using it.

> Remember: Intermediate ops are lazy; elements flow one by one; short-circuit ops stop early; one stream = one use.

> **In real projects:** Laziness is why `Files.lines(path).filter(...).findFirst()` can search a 10 GB log file without loading it all, stopping at the first match.

## map vs flatMap

**In plain words:** `map` turns **each item into exactly one** new item. `flatMap` turns each item into **a stream of items** and then flattens all those streams into one. Use it when each element contains a list you want to "unpack".

```java
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<List<String>> subjectsPerSemester = List.of(
                List.of("Maths", "Physics"),
                List.of("DSA", "OS"),
                List.of("DBMS", "DSA"));

        List<Integer> sizes = subjectsPerSemester.stream().map(List::size).collect(Collectors.toList());
        System.out.println("map(size):       " + sizes);                  // one result per element

        List<String> all = subjectsPerSemester.stream()
                .flatMap(List::stream)                                    // each inner list -> stream, merged into one
                .distinct()
                .collect(Collectors.toList());
        System.out.println("flatMap(stream): " + all);

        List<String> sentences = List.of("java is fun", "streams are lazy");
        List<String> words = sentences.stream().flatMap(s -> Arrays.stream(s.split(" "))).collect(Collectors.toList());
        System.out.println("words: " + words + " (" + words.size() + ")");
    }
}
```

**Output**

```text
map(size):       [2, 2, 2]
flatMap(stream): [Maths, Physics, DSA, OS, DBMS]
words: [java, is, fun, streams, are, lazy] (6)
```

> Remember: map: 1 → 1. flatMap: 1 → many, flattened into one stream (lists of lists, sentences into words, orders into items).

> **In real projects:** `orders.stream().flatMap(o -> o.getItems().stream())` to get every item across all orders, or merging tags from many posts.

## Optional

**In plain words:** `Optional<T>` is a box that either holds a value or is empty. A method that might not find something returns `Optional` instead of `null`, which **forces the caller to think about the missing case**, and gives helpers (`orElse`, `map`, `ifPresent`, `orElseThrow`) instead of `if (x != null)` checks.

```java
import java.util.*;

public class Main {
    static final Map<Integer, String> USERS = Map.of(1, "asha@college.edu", 2, "ravi@college.edu");

    static Optional<String> findEmail(int userId) {                  // "may be missing" is part of the type
        return Optional.ofNullable(USERS.get(userId));
    }

    public static void main(String[] args) {
        System.out.println("user 1: " + findEmail(1).orElse("no email"));
        System.out.println("user 9: " + findEmail(9).orElse("no email"));

        String domain = findEmail(2)
                .map(e -> e.substring(e.indexOf('@') + 1))           // transform only if present
                .filter(d -> d.endsWith(".edu"))
                .orElse("unknown");
        System.out.println("user 2 domain: " + domain);

        findEmail(1).ifPresent(e -> System.out.println("sending results to " + e));
        System.out.println("user 9 present? " + findEmail(9).isPresent() + ", isEmpty? " + findEmail(9).isEmpty());

        try {
            findEmail(9).orElseThrow(() -> new IllegalArgumentException("user 9 not found"));
        } catch (IllegalArgumentException e) {
            System.out.println("orElseThrow: " + e.getMessage());
        }
    }
}
```

**Output**

```text
user 1: asha@college.edu
user 9: no email
user 2 domain: college.edu
sending results to asha@college.edu
user 9 present? false, isEmpty? true
orElseThrow: user 9 not found
```

> **Watch out:** Calling `optional.get()` without checking defeats the purpose (it throws `NoSuchElementException`). Use Optional for **return types**, not for fields or method parameters. `orElse(expensiveCall())` always runs the call; `orElseGet(() -> expensiveCall())` runs it only when empty.

> Remember: Return Optional instead of null; unwrap with orElse / orElseGet / orElseThrow / ifPresent; chain with map and filter.

> **In real projects:** Spring Data's `repository.findById(id)` returns `Optional<User>`; the usual line is `.orElseThrow(() -> new UserNotFoundException(id))`.

## The Date/Time API (java.time)

**In plain words:** Java 8 replaced the confusing old `Date`/`Calendar` classes with `java.time`. Its classes are **immutable** and clearly named: `LocalDate` (a date), `LocalTime`, `LocalDateTime`, `ZonedDateTime` (with a time zone), `Instant` (a moment in UTC), plus `Period` (days, months, years) and `Duration` (hours, minutes, seconds).

```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        LocalDate joining = LocalDate.of(2023, 8, 1);                 // a date: no time, no zone
        LocalDate exam = LocalDate.of(2026, 12, 14);
        System.out.println("exam day: " + exam.getDayOfWeek() + ", leap year? " + exam.isLeapYear());
        System.out.println("results in 45 days: " + exam.plusDays(45));      // returns a NEW date

        Period studied = Period.between(joining, exam);
        System.out.println("studied for " + studied.getYears() + " years " + studied.getMonths() + " months " + studied.getDays() + " days");
        System.out.println("days until placement drive: " + ChronoUnit.DAYS.between(exam, LocalDate.of(2027, 1, 20)));

        LocalDateTime slot = LocalDateTime.of(2026, 12, 14, 9, 30);
        System.out.println("interview slot: " + slot.format(DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a", Locale.ENGLISH)));
        Duration interview = Duration.ofMinutes(95);
        System.out.println("ends at " + slot.plus(interview).toLocalTime() + " (" + interview.toHours() + "h " + interview.toMinutesPart() + "m)");

        LocalDate parsed = LocalDate.parse("2026-12-25");
        System.out.println("parsed " + parsed + " is after exam? " + parsed.isAfter(exam));
    }
}
```

**Output**

```text
exam day: MONDAY, leap year? false
results in 45 days: 2027-01-28
studied for 3 years 4 months 13 days
days until placement drive: 37
interview slot: 14 Dec 2026, 09:30 AM
ends at 11:05 (1h 35m)
parsed 2026-12-25 is after exam? true
```

> **Watch out:** Months are 1–12 here (`Month.DECEMBER` = 12), unlike the old Calendar's 0–11. And `exam.plusDays(45);` on its own does nothing, because dates are immutable; keep the returned value.

> Remember: LocalDate/LocalDateTime for calendar values, Instant for timestamps, ZonedDateTime for time zones, Period for dates, Duration for times; all immutable.

> **In real projects:** Store timestamps as `Instant` (UTC) in the database and convert to the user's zone only for display; `LocalDate` for birthdays and due dates; JSON libraries map these types automatically.

## Interview answers

**What is a functional interface?**
An interface with exactly one abstract method (it can still have default and static methods), such as `Runnable`, `Comparator`, `Predicate` or `Function`. Lambdas and method references can be used wherever one is expected; the lambda becomes the implementation of that single method. `@FunctionalInterface` makes the compiler enforce the rule.

**What is a lambda expression?**
A concise way to write an implementation of a functional interface: `(parameters) -> body`. It lets you pass behaviour as data, replacing bulky anonymous classes. Lambdas can capture effectively final local variables, and `this` inside a lambda refers to the enclosing object (unlike in an anonymous class).

**map vs flatMap?**
`map` applies a function that turns each element into exactly one new element (`Stream<T>` → `Stream<R>`). `flatMap` applies a function that turns each element into a *stream* of elements and flattens them all into one stream, for example a list of lists into one list, or sentences into words.

**Intermediate vs terminal operations?**
Intermediate operations (`filter`, `map`, `sorted`, `distinct`, `limit`) return a new stream and are lazy: they don't run until needed. Terminal operations (`collect`, `count`, `forEach`, `reduce`, `findFirst`) produce a result or side effect and trigger the whole pipeline. After a terminal operation, the stream can't be reused.

**What is Optional and why use it?**
A container that may or may not hold a value. Returning `Optional<T>` instead of null makes "might be missing" explicit in the method's type and pushes callers to handle it, using `orElse`, `orElseGet`, `orElseThrow`, `ifPresent`, `map` and `filter`, which reduces `NullPointerException`s. It's meant for return values, not fields or parameters.

**Collection vs Stream?**
A collection is an in-memory data structure that stores elements and can be traversed many times. A stream doesn't store data; it's a one-time, lazy pipeline of operations over a source (a collection, array, file or generator), can be infinite, iterates internally, and can run in parallel.
