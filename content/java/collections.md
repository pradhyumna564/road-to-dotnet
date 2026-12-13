## The collection hierarchy

**In plain words:** The Collections Framework is Java's set of ready-made data structures: they grow by themselves (unlike arrays) and come with sorting, searching and more. There are four main kinds:
- **List** keeps order and allows duplicates.
- **Set** has no duplicates.
- **Map** stores key → value pairs.
- **Queue** is a waiting line.

```text
                 Iterable
                    │
                Collection                          Map  (not a Collection)
        ┌───────────┼─────────────┐                  │
       List        Set          Queue           ┌────┼──────────┐
   ArrayList    HashSet        ArrayDeque     HashMap  LinkedHashMap  TreeMap
   LinkedList   LinkedHashSet  PriorityQueue
                TreeSet        (Deque: ArrayDeque, LinkedList)
```

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> canteenQueue = new ArrayList<>(List.of("Asha", "Ravi", "Asha"));   // order kept, duplicates OK
        Set<String> uniqueVisitors = new HashSet<>(canteenQueue);                        // no duplicates
        Map<String, Integer> marks = new HashMap<>();                                    // key -> value
        marks.put("Asha", 86);
        marks.put("Ravi", 72);
        marks.put("Asha", 90);                                                           // same key: value replaced
        Queue<String> printJobs = new ArrayDeque<>(List.of("report.pdf", "notes.pdf"));  // first in, first out

        System.out.println("List  " + canteenQueue + " size " + canteenQueue.size());
        System.out.println("Set   size " + uniqueVisitors.size() + ", contains Ravi? " + uniqueVisitors.contains("Ravi"));
        System.out.println("Map   Asha=" + marks.get("Asha") + ", Meera=" + marks.get("Meera") + ", getOrDefault=" + marks.getOrDefault("Meera", 0));
        System.out.println("Queue next job: " + printJobs.poll() + ", then: " + printJobs.peek());
    }
}
```

**Output**

```text
List  [Asha, Ravi, Asha] size 3
Set   size 2, contains Ravi? true
Map   Asha=90, Meera=null, getOrDefault=0
Queue next job: report.pdf, then: notes.pdf
```

**Which one should I use?**

| Need | Use |
|---|---|
| An ordered list you index into | `ArrayList` |
| Unique items, fast "contains?" | `HashSet` |
| Unique items in sorted order | `TreeSet` |
| Look up a value by key | `HashMap` |
| Keys in insertion order / sorted order | `LinkedHashMap` / `TreeMap` |
| FIFO queue or stack | `ArrayDeque` |
| Always take the smallest/largest next | `PriorityQueue` |

> Remember: List = ordered + duplicates, Set = unique, Map = key → value, Queue = waiting line. Declare with the interface (List, Map), create with the class.

> **In real projects:** Nearly every method in a backend touches collections: a `List<Order>` from the database, a `Map<Long, Customer>` for quick lookups, a `Set<String>` of permissions.

## ArrayList vs LinkedList

**In plain words:** `ArrayList` keeps items in a resizable **array**: jumping to any index is instant, but inserting at the front shifts everything along. `LinkedList` keeps items as **nodes linked to each other**: adding or removing at either end is instant, but reaching index 500 means walking 500 nodes.

```text
ArrayList:   [ 5 | 10 | 20 | 30 | 40 | 50 |    |    ]   one block of memory, spare capacity at the end
LinkedList:  null ◀─ search ⇄ home ⇄ oldest ─▶ null     separate nodes, each pointing to its neighbours
```

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> arrayList = new ArrayList<>(List.of(10, 20, 30, 40));
        arrayList.add(50);                         // at the end: fast (amortised O(1))
        arrayList.add(0, 5);                       // at the front: shifts every element (O(n))
        System.out.println("ArrayList " + arrayList + ", get(3) = " + arrayList.get(3) + " (O(1) jump)");

        arrayList.remove(1);                       // remove(int index): removes the element AT index 1
        arrayList.remove(Integer.valueOf(40));     // remove(Object): removes the VALUE 40
        System.out.println("after remove(1) and remove(Integer 40): " + arrayList);

        LinkedList<String> history = new LinkedList<>();
        history.addFirst("home");                  // O(1) at either end
        history.addFirst("search");
        history.addLast("oldest");
        System.out.println("LinkedList " + history);
        String first = history.removeFirst();
        System.out.println("removeFirst = " + first + ", now " + history);
    }
}
```

**Output**

```text
ArrayList [5, 10, 20, 30, 40, 50], get(3) = 30 (O(1) jump)
after remove(1) and remove(Integer 40): [5, 20, 30, 50]
LinkedList [search, home, oldest]
removeFirst = search, now [home, oldest]
```

| Operation | ArrayList | LinkedList |
|---|---|---|
| `get(i)` | **O(1)** | O(n) |
| add at end | O(1) amortised | O(1) |
| add/remove at front | O(n) | **O(1)** |
| add/remove in middle | O(n) shift | O(n) to walk there, then O(1) |
| Memory per item | small | bigger (two extra links per node) |

> **Watch out:** On a `List<Integer>`, `remove(1)` removes **index** 1, not the value 1. To remove the value, write `remove(Integer.valueOf(1))`.

> Remember: ArrayList for almost everything (fast indexing, cache-friendly); LinkedList only when you mostly add/remove at the ends, and even then ArrayDeque is usually better.

> **In real projects:** `ArrayList` is the default list in almost all application code. `LinkedList` is rare; for queues and stacks, `ArrayDeque` is faster.

## Sets: HashSet, LinkedHashSet and TreeSet

**In plain words:** A Set refuses duplicates. `add()` returns `false` if the item is already there. The three Sets differ only in **order**: `HashSet` makes no order promise (fastest), `LinkedHashSet` remembers insertion order, and `TreeSet` keeps items sorted and can answer "what's just below X?".

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> signups = List.of("Ravi", "Asha", "Meera", "Asha", "Kiran", "Ravi");
        System.out.println("HashSet       " + new HashSet<>(signups) + "   (no order promised)");
        System.out.println("LinkedHashSet " + new LinkedHashSet<>(signups) + "   (insertion order)");
        TreeSet<String> sorted = new TreeSet<>(signups);
        System.out.println("TreeSet       " + sorted + "   (sorted)");
        System.out.println("TreeSet first " + sorted.first() + ", last " + sorted.last()
                + ", lower(\"M\") " + sorted.lower("M") + ", tailSet(\"L\") " + sorted.tailSet("L"));

        Set<String> seen = new HashSet<>();
        for (String s : signups)
            if (!seen.add(s)) System.out.println("duplicate signup: " + s);   // add() is false if already present
    }
}
```

**Output**

```text
HashSet       [Meera, Kiran, Ravi, Asha]   (no order promised)
LinkedHashSet [Ravi, Asha, Meera, Kiran]   (insertion order)
TreeSet       [Asha, Kiran, Meera, Ravi]   (sorted)
TreeSet first Asha, last Ravi, lower("M") Kiran, tailSet("L") [Meera, Ravi]
duplicate signup: Asha
duplicate signup: Ravi
```

| | HashSet | LinkedHashSet | TreeSet |
|---|---|---|---|
| Order | none | insertion | sorted |
| add / contains / remove | O(1) | O(1) | O(log n) |
| Built on | `HashMap` | `LinkedHashMap` | red-black tree (`TreeMap`) |
| null allowed? | one | one | no |

> **Watch out:** Never rely on `HashSet` print order: it depends on hash codes and table size, and can change between Java versions.

> Remember: HashSet = fastest, no order; LinkedHashSet = keeps insertion order; TreeSet = sorted, with first/last/floor/ceiling.

> **In real projects:** Sets de-duplicate (unique emails in an import), answer membership questions fast (`blockedUsers.contains(id)`) and hold a user's roles and permissions.

## Maps: HashMap, LinkedHashMap and TreeMap

**In plain words:** A Map stores **key → value** pairs, like a dictionary: each key appears once, and you look up the value by its key in (usually) O(1). As with Sets, the three main Maps differ in key order: none, insertion, or sorted.

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String[] orders = {"pizza", "dosa", "pizza", "biryani", "dosa", "pizza"};

        Map<String, Integer> counts = new TreeMap<>();                         // sorted by key
        for (String item : orders) counts.merge(item, 1, Integer::sum);        // start at 1, or add 1
        System.out.println("TreeMap counts: " + counts);

        Map<String, Integer> firstSeen = new LinkedHashMap<>();                // insertion order
        for (int i = 0; i < orders.length; i++) firstSeen.putIfAbsent(orders[i], i);
        System.out.println("LinkedHashMap first index: " + firstSeen);

        Map<String, List<String>> byBranch = new HashMap<>();
        String[][] students = {{"CSE", "Asha"}, {"ECE", "Ravi"}, {"CSE", "Meera"}};
        for (String[] s : students) byBranch.computeIfAbsent(s[0], k -> new ArrayList<>()).add(s[1]);
        System.out.println("CSE students: " + byBranch.get("CSE"));

        for (Map.Entry<String, Integer> e : counts.entrySet())                // keys and values together
            System.out.println("  " + e.getKey() + " x" + e.getValue());
        System.out.println("containsKey(\"dosa\") = " + counts.containsKey("dosa") + ", keySet = " + counts.keySet() + ", values = " + counts.values());
    }
}
```

**Output**

```text
TreeMap counts: {biryani=1, dosa=2, pizza=3}
LinkedHashMap first index: {pizza=0, dosa=1, biryani=3}
CSE students: [Asha, Meera]
  biryani x1
  dosa x2
  pizza x3
containsKey("dosa") = true, keySet = [biryani, dosa, pizza], values = [1, 2, 3]
```

Handy methods: `getOrDefault`, `putIfAbsent`, `merge` (counting), `computeIfAbsent` (grouping into lists), `entrySet` (iterate pairs).

> Remember: HashMap for lookups, LinkedHashMap to keep insertion order (great for LRU caches), TreeMap for sorted keys and range queries.

> **In real projects:** Maps are used for caches (`Map<Long, Product>`), counting and grouping, configuration (`Map<String, String>`), and JSON objects, which deserialize naturally into `Map<String, Object>`.

## How HashMap works inside

**In plain words:** A HashMap is an array of **buckets**. To store a key, Java calls `key.hashCode()`, mixes the bits, and uses `hash & (capacity - 1)` to pick a bucket. If two keys land in the same bucket (a **collision**), they're chained together in a small linked list; since Java 8, a bucket with more than 8 entries becomes a **red-black tree** so lookups stay fast. To find a key, Java goes to its bucket and then uses `equals()` to pick the right entry.

```text
put("Asha", 90):  hashCode("Asha") ─▶ spread bits ─▶ & 15 ─▶ bucket 6

 index:  0     1     2     3     4     5     6              7   ...  15
       ┌────┬─────┬─────┬─────┬─────┬─────┬────────────┬─────┬───┬─────┐
       │    │     │ K→V │     │     │     │ Asha→90    │     │   │     │
       └────┴─────┴─────┴─────┴─────┴─────┴─────┬──────┴─────┴───┴─────┘
                                                ▼
                                          Ravi→72   (collision: same bucket, chained)

When size > capacity × 0.75 (load factor), the table doubles (16 → 32) and entries are re-spread.
```

```java
import java.util.*;

class RollNo {
    int value;
    RollNo(int value) { this.value = value; }

    @Override
    public boolean equals(Object o) { return o instanceof RollNo && ((RollNo) o).value == value; }

    @Override
    public int hashCode() { return value % 3; }        // deliberately weak: lots of collisions
}

public class Main {
    public static void main(String[] args) {
        Map<RollNo, String> map = new HashMap<>();
        for (int i = 1; i <= 6; i++) map.put(new RollNo(i), "student-" + i);
        System.out.println("size " + map.size() + ", get(4) = " + map.get(new RollNo(4)) + "  (4 shares a bucket with 1, still found via equals)");

        RollNo key = new RollNo(10);
        map.put(key, "Asha");
        key.value = 11;                                 // mutate a key AFTER inserting it
        System.out.println("after mutating the key: get(10) = " + map.get(new RollNo(10)) + ", get(11) = " + map.get(new RollNo(11)));

        System.out.println("bucket index for hash 42 in a 16-bucket table: " + (42 & (16 - 1)));
    }
}
```

**Output**

```text
size 6, get(4) = student-4  (4 shares a bucket with 1, still found via equals)
after mutating the key: get(10) = null, get(11) = null
bucket index for hash 42 in a 16-bucket table: 10
```

Key facts:
- Default capacity is 16 and the load factor is 0.75, so the table resizes after 12 entries.
- Average cost is O(1); the worst case is O(log n) per bucket since Java 8 (it was O(n) before).
- One `null` key is allowed (it goes to bucket 0), and `null` values are allowed.
- It's not thread-safe: use `ConcurrentHashMap` when several threads write.

> **Watch out:** Never change a field used by `hashCode()`/`equals()` while the object is a key in a map, as the demo shows: the entry becomes unreachable. Use immutable keys (String, Integer, records).

> Remember: hashCode picks the bucket, equals finds the entry; collisions chain (tree after 8); resize at 75% full; keys must be immutable.

> **In real projects:** This is the #1 Java collections interview question. In practice it's why `String` and `Long` make perfect keys and why you generate `equals`/`hashCode` from the same fields.

## Queue, Deque and PriorityQueue

**In plain words:** A **Queue** is first-in-first-out, like a ticket counter. A **Deque** ("deck") lets you add or remove at both ends, so it also works as a **stack** (last-in-first-out, like browser Back). A **PriorityQueue** always gives you the *smallest* item next (or the most urgent one, with a comparator). It's a binary heap inside.

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<String> stack = new ArrayDeque<>();           // as a stack: push/pop at the front
        stack.push("page1");
        stack.push("page2");
        stack.push("page3");
        System.out.println("Back button pops: " + stack.pop() + ", then " + stack.pop());

        Queue<String> queue = new ArrayDeque<>();           // FIFO
        queue.offer("Asha");
        queue.offer("Ravi");
        queue.offer("Meera");
        System.out.println("Ticket counter serves: " + queue.poll() + ", next " + queue.peek() + ", waiting " + queue.size());

        PriorityQueue<Integer> minHeap = new PriorityQueue<>(List.of(42, 7, 19, 3, 25));
        StringBuilder sb = new StringBuilder();
        while (!minHeap.isEmpty()) sb.append(minHeap.poll()).append(' ');
        System.out.println("PriorityQueue (min first): " + sb.toString().trim());

        PriorityQueue<int[]> tasks = new PriorityQueue<>((a, b) -> b[1] - a[1]);   // highest priority first
        tasks.add(new int[]{101, 2});
        tasks.add(new int[]{102, 9});
        tasks.add(new int[]{103, 5});
        System.out.println("Most urgent task: " + tasks.poll()[0]);
    }
}
```

**Output**

```text
Back button pops: page3, then page2
Ticket counter serves: Asha, next Ravi, waiting 2
PriorityQueue (min first): 3 7 19 25 42
Most urgent task: 102
```

| Method | Throws if empty/full | Returns null/false instead |
|---|---|---|
| add to queue | `add(e)` | `offer(e)` |
| remove head | `remove()` | `poll()` |
| look at head | `element()` | `peek()` |

> **Watch out:** Printing a `PriorityQueue` doesn't show sorted order (it shows the heap's internal array). Only `poll()` gives items in priority order. And the old `Stack` class is legacy: use `ArrayDeque`.

> Remember: Queue = FIFO (offer/poll/peek), Deque = both ends (also the stack: push/pop), PriorityQueue = smallest first (a heap, O(log n) per add/poll).

> **In real projects:** Job schedulers, rate limiters and "top K" features use priority queues; BFS uses a queue; undo/redo and expression parsing use a stack (ArrayDeque).

## Iterating safely: Iterator and ConcurrentModificationException

**In plain words:** If you add or remove items from a collection *while a for-each loop is walking it*, Java detects the change and throws `ConcurrentModificationException` (fail-fast). To remove while looping, use the **Iterator's own** `remove()`, or `removeIf` (Java 8).

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> marks = new ArrayList<>(List.of(35, 80, 20, 95, 39));
        try {
            for (Integer m : marks) if (m < 40) marks.remove(m);     // modifying while for-each is looping
        } catch (ConcurrentModificationException e) {
            System.out.println("ConcurrentModificationException while removing inside for-each");
        }

        marks = new ArrayList<>(List.of(35, 80, 20, 95, 39));
        Iterator<Integer> it = marks.iterator();
        while (it.hasNext()) if (it.next() < 40) it.remove();        // the safe way: remove through the iterator
        System.out.println("iterator.remove: " + marks);

        List<Integer> again = new ArrayList<>(List.of(35, 80, 20, 95, 39));
        again.removeIf(m -> m < 40);                                 // Java 8: the shortest safe way
        System.out.println("removeIf:        " + again);
    }
}
```

**Output**

```text
ConcurrentModificationException while removing inside for-each
iterator.remove: [80, 95]
removeIf:        [80, 95]
```

> **Watch out:** Despite the name, this exception usually has nothing to do with threads; it's one thread changing a collection it's iterating. Across threads, use concurrent collections (`ConcurrentHashMap`, `CopyOnWriteArrayList`), whose iterators don't throw.

> Remember: Don't modify a collection inside its own for-each; use iterator.remove() or removeIf().

> **In real projects:** Filtering a list in place (`orders.removeIf(Order::isCancelled)`) or building a new filtered list with streams is how this is done in practice.

## Comparable vs Comparator

**In plain words:** To sort objects, Java must know how to compare them. **`Comparable`** is the class's own *natural order*, written once inside the class (`compareTo`). A **`Comparator`** is an *external* sorting rule you can create as many of as you like (by marks, by age, by name length...), usually with a lambda or `Comparator.comparing(...)`.

```java
import java.util.*;

class Student implements Comparable<Student> {
    final String name;
    final int marks;
    final int age;

    Student(String name, int marks, int age) { this.name = name; this.marks = marks; this.age = age; }

    @Override
    public int compareTo(Student other) { return this.name.compareTo(other.name); }   // natural order: by name

    @Override
    public String toString() { return name + "(" + marks + "," + age + ")"; }
}

public class Main {
    public static void main(String[] args) {
        List<Student> list = new ArrayList<>(List.of(
                new Student("Ravi", 72, 20), new Student("Asha", 91, 21),
                new Student("Meera", 91, 19), new Student("Kiran", 64, 20)));

        Collections.sort(list);                                                     // uses compareTo
        System.out.println("natural (name):      " + list);

        list.sort(Comparator.comparingInt((Student s) -> s.marks).reversed());      // a Comparator: marks high -> low
        System.out.println("marks desc:          " + list);

        list.sort(Comparator.comparingInt((Student s) -> s.marks).reversed().thenComparingInt(s -> s.age));
        System.out.println("marks desc, age asc: " + list);

        list.sort(new Comparator<Student>() {                                       // pre-Java-8 style: anonymous class
            @Override
            public int compare(Student a, Student b) { return Integer.compare(a.age, b.age); }
        });
        System.out.println("age (anonymous):     " + list);
    }
}
```

**Output**

```text
natural (name):      [Asha(91,21), Kiran(64,20), Meera(91,19), Ravi(72,20)]
marks desc:          [Asha(91,21), Meera(91,19), Ravi(72,20), Kiran(64,20)]
marks desc, age asc: [Meera(91,19), Asha(91,21), Ravi(72,20), Kiran(64,20)]
age (anonymous):     [Meera(91,19), Ravi(72,20), Kiran(64,20), Asha(91,21)]
```

| | Comparable | Comparator |
|---|---|---|
| Package | `java.lang` | `java.util` |
| Method | `compareTo(T other)` | `compare(T a, T b)` |
| Where | Inside the class | Outside, as a separate object/lambda |
| How many | One natural order | As many as you need |
| Used by | `Collections.sort(list)`, `TreeSet`, `TreeMap` | `list.sort(cmp)`, `new TreeSet<>(cmp)` |

> **Watch out:** `return a.marks - b.marks;` can overflow for large or negative values. Use `Integer.compare(a, b)` or `Comparator.comparingInt(...)`. Java's object sort is **stable**: equal items keep their previous order, which is why you can sort in stages.

> Remember: Comparable = the class's one natural order (compareTo); Comparator = any number of external orders (comparing, thenComparing, reversed).

> **In real projects:** Sorting results for an API ("sort by price, then rating"), leaderboards and reports all build Comparators with `comparing(...).thenComparing(...)`.

## The Collections and Arrays utility classes

**In plain words:** `Collections` (with an *s*) is a class full of static helpers for collections: sort, reverse, shuffle, max, min, frequency, binarySearch, and unmodifiable wrappers. `Arrays` does the same for arrays. Java 9 added `List.of`, `Set.of` and `Map.of` for small **immutable** collections.

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(5, 3, 9, 1, 7));
        Collections.sort(nums);
        System.out.println("sorted " + nums + ", max " + Collections.max(nums) + ", binarySearch(7) = " + Collections.binarySearch(nums, 7));
        Collections.reverse(nums);
        System.out.println("reversed " + nums + ", frequency of 9: " + Collections.frequency(nums, 9));

        List<String> fixed = List.of("DSA", "OS");                  // Java 9: immutable
        try {
            fixed.add("CN");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of(...) is immutable: add() throws UnsupportedOperationException");
        }

        List<String> view = Collections.unmodifiableList(new ArrayList<>(fixed));
        List<String> arraysAsList = Arrays.asList("a", "b");        // fixed SIZE, but set() works
        arraysAsList.set(0, "z");
        System.out.println("Arrays.asList after set: " + arraysAsList + ", unmodifiable view size " + view.size());
    }
}
```

**Output**

```text
sorted [1, 3, 5, 7, 9], max 9, binarySearch(7) = 3
reversed [9, 7, 5, 3, 1], frequency of 9: 1
List.of(...) is immutable: add() throws UnsupportedOperationException
Arrays.asList after set: [z, b], unmodifiable view size 2
```

> **Watch out:** `Arrays.asList` returns a fixed-size list backed by the array: `set` works, but `add`/`remove` throw. Wrap it (`new ArrayList<>(Arrays.asList(...))`) when you need a normal list. And `List.of` rejects `null` elements.

> Remember: Collections = helpers for collections, Arrays = helpers for arrays; List.of/Set.of/Map.of make small immutable collections.

> **In real projects:** Returning `List.copyOf(items)` or an unmodifiable view from a getter stops callers from changing an object's internal list behind its back.

## Interview answers

**ArrayList vs LinkedList?**
`ArrayList` is backed by a resizable array: O(1) random access, amortised O(1) appends, O(n) inserts/removes in the front or middle because elements shift; it's memory-efficient and cache-friendly. `LinkedList` is a doubly linked list: O(1) add/remove at the ends, but O(n) to reach an index, and more memory per element. Use ArrayList by default.

**How does HashMap work internally?**
It's an array of buckets. `put` computes `key.hashCode()`, spreads the bits, and picks bucket `hash & (n-1)`. Colliding entries in a bucket are kept in a linked list, which turns into a red-black tree after 8 entries (Java 8+). `get` finds the bucket and then uses `equals()` to match the key. When the number of entries exceeds capacity × load factor (16 × 0.75 = 12 by default), the table doubles and entries are redistributed. Average O(1).

**HashMap vs Hashtable vs ConcurrentHashMap?**
`HashMap` isn't synchronized and allows one null key and null values; it's for single-threaded use. `Hashtable` is legacy: every method is synchronized (slow) and nulls aren't allowed. `ConcurrentHashMap` is the modern thread-safe map: it locks at a fine-grained level (per bucket, with CAS), allows concurrent reads and writes, has no null keys or values, and its iterators don't throw `ConcurrentModificationException`.

**Comparable vs Comparator?**
`Comparable` is implemented by the class itself (`compareTo`) to define one natural ordering, used by `Collections.sort` and `TreeSet`. `Comparator` is a separate object (`compare(a, b)`), often a lambda, that defines any custom ordering without touching the class, and can be chained with `thenComparing` and `reversed`.

**What is ConcurrentModificationException?**
It's thrown by fail-fast iterators when a collection is structurally modified (items added or removed) during iteration by anything other than the iterator itself, for example calling `list.remove()` inside a for-each loop. Fix it with `iterator.remove()`, `removeIf`, iterating over a copy, or concurrent collections.

**HashSet vs TreeSet?**
`HashSet` is backed by a `HashMap`: O(1) add/contains/remove, no ordering, allows one null. `TreeSet` is backed by a red-black tree: O(log n) operations, elements kept sorted (natural order or a Comparator), extra navigation methods like `first`, `floor` and `ceiling`, and no nulls.
