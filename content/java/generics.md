## Why generics exist

**In plain words:** Generics let you write a class or method once and use it with **any type**, while the compiler still checks that you use types correctly. Before Java 5, a `List` could hold anything, so you had to cast every item you took out, and a wrong item crashed the program at run time. With generics (`List<String>`), the mistake is caught **at compile time** and casts disappear.

> **Real life:** A labelled storage box. A box marked "Books only" (a `List<Book>`) means the librarian (the compiler) stops anyone putting a shoe in it, so whoever opens it later never gets a surprise.

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List raw = new ArrayList();                   // before Java 5: a list of "anything"
        raw.add("Asha");
        raw.add(42);                                  // the compiler can't stop this
        try {
            for (Object o : raw) {
                String name = (String) o;             // manual casts everywhere
                System.out.println("name length " + name.length());
            }
        } catch (ClassCastException e) {
            System.out.println("raw list: ClassCastException at RUN time");
        }

        List<String> names = new ArrayList<>();       // generic: a list of String only
        names.add("Asha");
        // names.add(42);                             // compile error: caught BEFORE the program runs
        String first = names.get(0);                  // no cast needed
        System.out.println("generic list: " + first.toUpperCase());
    }
}
```

**Output**

```text
name length 4
raw list: ClassCastException at RUN time
generic list: ASHA
```

> Remember: Generics = type safety at compile time + no casts + one piece of code for many types.

> **In real projects:** Every collection, `Optional<T>`, `CompletableFuture<T>`, `ResponseEntity<T>` and repository (`JpaRepository<User, Long>`) is generic. You use generics constantly even if you rarely write your own.

## Generic classes

**In plain words:** Put a **type parameter** in angle brackets after the class name (`<T>`). Inside the class, `T` stands for "whatever type the user chooses". When someone writes `Box<String>`, every `T` becomes `String` for that object. By convention: `T` = type, `E` = element, `K`/`V` = key/value, `R` = result.

```java
class Box<T> {                                    // T is filled in by whoever uses Box
    private T item;
    void put(T item) { this.item = item; }
    T get() { return item; }
    boolean isEmpty() { return item == null; }
}

class Pair<K, V> {                                // two type parameters
    private final K key;
    private final V value;

    Pair(K key, V value) { this.key = key; this.value = value; }
    K getKey() { return key; }
    V getValue() { return value; }

    @Override
    public String toString() { return key + "=" + value; }
}

public class Main {
    public static void main(String[] args) {
        Box<String> nameBox = new Box<>();        // diamond <>: type inferred from the left side
        nameBox.put("Asha");
        String name = nameBox.get();              // no cast

        Box<Integer> marksBox = new Box<>();
        marksBox.put(91);
        int marks = marksBox.get() + 5;           // unboxed automatically

        Pair<String, Double> cgpa = new Pair<>("Asha", 8.7);
        System.out.println(name + " " + marks + " " + cgpa + " key=" + cgpa.getKey() + " empty? " + new Box<Double>().isEmpty());
    }
}
```

**Output**

```text
Asha 96 Asha=8.7 key=Asha empty? true
```

> **Watch out:** Type arguments must be reference types: `Box<int>` doesn't compile; use `Box<Integer>`.

> Remember: class Name<T> declares a type parameter; Name<String> fills it in; the diamond <> lets Java infer it.

> **In real projects:** API wrappers like `ApiResponse<T> { T data; String error; }` and `Page<T>` for paginated results are the generic classes you'll most often write yourself.

## Generic methods

**In plain words:** A single method can be generic even when its class isn't. Put `<T>` **before the return type**. Java usually works out `T` from the arguments you pass (type inference).

```java
import java.util.*;

public class Main {
    static <T> void printAll(T[] items) {                     // <T> before the return type
        StringBuilder sb = new StringBuilder();
        for (T item : items) sb.append(item).append(' ');
        System.out.println(sb.toString().trim());
    }

    static <T> T firstOrDefault(List<T> list, T fallback) {
        return list.isEmpty() ? fallback : list.get(0);
    }

    static <K, V> Map<V, K> invert(Map<K, V> map) {
        Map<V, K> result = new TreeMap<>();
        for (Map.Entry<K, V> e : map.entrySet()) result.put(e.getValue(), e.getKey());
        return result;
    }

    public static void main(String[] args) {
        printAll(new String[]{"DSA", "OS", "DBMS"});
        printAll(new Integer[]{1, 2, 3});
        System.out.println(firstOrDefault(List.of(), "none") + " " + firstOrDefault(List.of(7, 8), 0));
        Map<String, Integer> roll = new TreeMap<>(Map.of("Asha", 3, "Ravi", 1));
        System.out.println(roll + " inverted -> " + invert(roll));
        System.out.println(Main.<String>firstOrDefault(new ArrayList<>(), "explicit type argument"));
    }
}
```

**Output**

```text
DSA OS DBMS
1 2 3
none 7
{Asha=3, Ravi=1} inverted -> {1=Ravi, 3=Asha}
explicit type argument
```

> Remember: static <T> T method(...) is a generic method; Java infers T from the arguments (or you can write Main.<String>method(...)).

> **In real projects:** Library helpers are generic methods: `Collections.max`, `List.of`, `Optional.of`, `Arrays.asList`, and utilities like `Objects.requireNonNullElse(value, fallback)`.

## Bounded type parameters

**In plain words:** Sometimes "any type" is too broad: to call `doubleValue()` you need a number. `<T extends Number>` means T must be `Number` or a subclass (Integer, Double...). Now you can call `Number`'s methods on T. The bound can be a class or an interface (`<T extends Comparable<T>>`), and it's always written with `extends`.

```java
import java.util.List;

public class Main {
    static <T extends Number> double sum(List<T> numbers) {      // T must be a Number
        double total = 0;
        for (T n : numbers) total += n.doubleValue();            // allowed: every Number has doubleValue()
        return total;
    }

    static <T extends Comparable<T>> T max(List<T> items) {       // T must be comparable to itself
        T best = items.get(0);
        for (T item : items) if (item.compareTo(best) > 0) best = item;
        return best;
    }

    public static void main(String[] args) {
        System.out.println("sum ints = " + sum(List.of(1, 2, 3)) + ", sum doubles = " + sum(List.of(1.5, 2.5)));
        // sum(List.of("a", "b"));                                // compile error: String is not a Number
        System.out.println("max marks = " + max(List.of(72, 91, 64)) + ", max name = " + max(List.of("Asha", "Ravi", "Meera")));
    }
}
```

**Output**

```text
sum ints = 6.0, sum doubles = 4.0
max marks = 91, max name = Ravi
```

> Remember: <T extends X> restricts T to X or its subtypes, and lets you call X's methods on T. Multiple bounds: <T extends Number & Comparable<T>>.

> **In real projects:** Sorting and searching utilities bound by `Comparable`; repository base classes bound by an entity type (`<E extends BaseEntity>`) so they can call `getId()`.

## Wildcards: ?, ? extends and ? super

**In plain words:** A surprise first: `List<Integer>` is **not** a `List<Number>`, even though Integer is a Number. If it were, someone could add a `Double` to your list of Integers. Wildcards are how you write methods that accept "a list of some related type":
- `List<? extends Number>`: a list of Number *or any subtype*. You can **read** Numbers from it but can't add (except `null`).
- `List<? super Integer>`: a list of Integer *or any supertype* (Number, Object). You can **add** Integers but only read back `Object`.
- `List<?>`: a list of anything; you can only do things that don't depend on the element type (`size()`, `clear()`).

The rule of thumb is **PECS: Producer Extends, Consumer Super.**

```java
import java.util.*;

public class Main {
    static double total(List<? extends Number> nums) {       // PRODUCER: we only READ from it
        double t = 0;
        for (Number n : nums) t += n.doubleValue();
        // nums.add(5);                                       // compile error: the exact type is unknown
        return t;
    }

    static void addDefaults(List<? super Integer> sink) {     // CONSUMER: we only WRITE Integers into it
        sink.add(0);
        sink.add(100);
    }

    static int countAll(List<?> anything) { return anything.size(); }   // unbounded

    public static void main(String[] args) {
        List<Integer> ints = new ArrayList<>(List.of(1, 2));
        List<Double> doubles = List.of(0.5, 0.25);
        System.out.println("total(ints) = " + total(ints) + ", total(doubles) = " + total(doubles));

        List<Number> numbers = new ArrayList<>();
        List<Object> objects = new ArrayList<>();
        addDefaults(ints);                                    // List<Integer>: fine
        addDefaults(numbers);                                 // List<Number>: fine (Number is a super of Integer)
        addDefaults(objects);                                 // List<Object>: fine
        System.out.println("ints " + ints + ", numbers " + numbers + ", objects " + objects + ", countAll = " + countAll(objects));

        // List<Number> bad = ints;                           // compile error: List<Integer> is NOT a List<Number>
    }
}
```

**Output**

```text
total(ints) = 3.0, total(doubles) = 0.75
ints [1, 2, 0, 100], numbers [0, 100], objects [0, 100], countAll = 2
```

> Remember: PECS: read from ? extends T (producer), write into ? super T (consumer); List<Integer> is not a List<Number>.

> **In real projects:** You'll see PECS in the JDK itself: `Collections.copy(List<? super T> dest, List<? extends T> src)` and `addAll(Collection<? extends E>)`. In your own code, wildcards mostly appear in method parameters of shared utilities.

## Type erasure

**In plain words:** Generics exist only at **compile time**. After checking your types, the compiler **erases** them: `List<String>` and `List<Integer>` both become plain `List` in the bytecode, and it inserts the casts for you. That's how Java added generics in Java 5 without breaking old code, but it means the JVM can't tell a `List<String>` from a `List<Integer>` at run time.

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> strings = new ArrayList<>();
        List<Integer> integers = new ArrayList<>();
        System.out.println("Same class at run time? " + (strings.getClass() == integers.getClass()) + " -> " + strings.getClass().getName());

        // if (strings instanceof List<String>) {}     // compile error: can't check a type argument at run time
        System.out.println("instanceof List<?>: " + (strings instanceof List<?>));

        List raw = integers;                            // sneaking past the compiler with a raw type
        raw.add("not a number");                        // "heap pollution": allowed at run time!
        try {
            Integer first = integers.get(0);            // the hidden cast fails HERE, far from the bug
        } catch (ClassCastException e) {
            System.out.println("ClassCastException when reading: erasure means no type check at add()");
        }
    }
}
```

**Output**

```text
Same class at run time? true -> java.util.ArrayList
instanceof List<?>: true
ClassCastException when reading: erasure means no type check at add()
```

> **Watch out:** Never use raw types (`List` without `<...>`) in new code. They switch off all the checks, and the compiler only prints a quiet "unchecked" warning.

> Remember: Type parameters are erased after compilation (T becomes Object or its bound); the compiler adds the casts; the JVM doesn't know List<String> from List<Integer>.

> **In real projects:** Erasure is why JSON libraries need tricks like Jackson's `new TypeReference<List<User>>() {}` to know the element type when reading `List<User>` from JSON.

## What you can't do with generics

Because of erasure (and primitives), a few things are not allowed:

```java
class Container<T> {
    // T item = new T();               // ❌ can't create an instance of T (its type is erased)
    // T[] items = new T[10];          // ❌ can't create a generic array
    // static T shared;                // ❌ static fields can't use the class's T (shared by all Container<X>)
    // if (obj instanceof T) {}        // ❌ can't check instanceof T

    @SuppressWarnings("unchecked")
    T[] makeArray(int n) { return (T[]) new Object[n]; }   // the usual workaround (or use a List<T>)
}
// Container<int> c;                    // ❌ primitives aren't allowed: use Container<Integer>
// class MyEx<T> extends Exception {}   // ❌ generic classes can't extend Throwable
```

| Not allowed | Why | Instead |
|---|---|---|
| `new T()` | T is unknown at run time | pass a `Supplier<T>` or `Class<T>` |
| `new T[n]` | arrays need their real element type | use `List<T>` |
| `List<int>` | type arguments must be objects | `List<Integer>` |
| `instanceof List<String>` | erased | `instanceof List<?>` |
| `static T field` | one static field for all parameterizations | make it non-static or a static generic method |

> Remember: No new T(), no new T[], no primitives as type arguments, no instanceof with type arguments; all because of erasure.

> **In real projects:** Frameworks pass `Class<T>` around to get past erasure: `objectMapper.readValue(json, User.class)` and `entityManager.find(User.class, id)`.

## Interview answers

**What are generics and why use them?**
Generics let classes, interfaces and methods take type parameters, like `List<String>` or `Box<T>`. They give compile-time type safety (wrong types are rejected before the program runs), remove the need for explicit casts, and let you write reusable algorithms and containers that work with any type.

**What is type erasure?**
The compiler uses type parameters to check your code and insert casts, then removes them from the bytecode: `T` becomes `Object` (or its bound) and `List<String>` becomes `List`. That's why generic type information isn't available at run time, and why you can't do `new T()`, create generic arrays or use `instanceof List<String>`.

**Difference between List<?>, List<? extends T> and List<? super T>?**
`List<?>` is a list of some unknown type: you can read elements as `Object` and can't add anything but null. `List<? extends T>` is a list of T or a subtype: you can safely read T but not add, so it's a producer. `List<? super T>` is a list of T or a supertype: you can add T values but only read `Object`, so it's a consumer. PECS: Producer Extends, Consumer Super.

**Can you create a generic array?**
Not directly: `new T[10]` and `new List<String>[10]` don't compile, because arrays check their element type at run time and the generic type is erased. Workarounds are using a `List<T>`, casting an `Object[]` (`(T[]) new Object[n]`, with an unchecked warning), or using `Array.newInstance(clazz, n)` with a `Class<T>`.

**What is a bounded type parameter?**
A type parameter restricted to a type and its subtypes with `extends`, such as `<T extends Number>` or `<T extends Comparable<T>>`. Inside the method you can then call the bound's methods (`doubleValue()`, `compareTo()`), and callers get a compile error if they pass an unsuitable type.
