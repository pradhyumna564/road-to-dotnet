## JVM architecture

**In plain words:** The JVM has three big parts. The **class loader** finds `.class` files and loads them. The **runtime data areas** are the memory: heap, stacks, metaspace and so on. The **execution engine** runs bytecode with an interpreter, compiles hot code to machine code with the **JIT** compiler, and cleans up memory with the **garbage collector**.

```text
 .class files / .jar
        │
        ▼
┌──────────────────── Class Loader subsystem ────────────────────┐
│  Bootstrap ──▶ Platform ──▶ Application    (load → link → init)│
└───────────────────────────────┬────────────────────────────────┘
                                ▼
┌──────────────────────── Runtime data areas ────────────────────┐
│  SHARED by all threads            │  PER THREAD                │
│  • Heap (objects, arrays,         │  • JVM stack (frames:      │
│    String pool)                   │    locals, operands)       │
│  • Metaspace (class metadata,     │  • PC register             │
│    static vars' definitions)      │  • Native method stack     │
└───────────────────────────────┬────────────────────────────────┘
                                ▼
┌──────────────────────── Execution engine ──────────────────────┐
│  Interpreter   +   JIT compiler (C1, C2)   +   Garbage Collector│
└───────────────────────────────┬────────────────────────────────┘
                                ▼
                 JNI ──▶ native libraries (OS, C code)
```

> **Real life:** A theatre. The class loader is the casting desk bringing actors in, the memory areas are the stage and the green rooms, and the execution engine is the director making it all happen, with a stagehand (the GC) clearing props nobody uses any more.

> Remember: JVM = class loader (load classes) + runtime data areas (heap, stack, metaspace...) + execution engine (interpreter, JIT, GC).

> **In real projects:** When production apps are slow or crash, you look at JVM areas: heap usage (GC logs), thread stacks (thread dumps) and loaded classes (metaspace). Tools: VisualVM, JConsole, Java Flight Recorder.

## Class loading

**In plain words:** Classes are loaded **lazily**, the first time they're actually needed, by a chain of class loaders. Each loader first asks its **parent** (the **delegation model**), so core classes like `String` always come from the trusted bootstrap loader and can't be replaced by a fake one on your classpath.

| Loader | Loads | Shown as |
|---|---|---|
| Bootstrap | core `java.base` classes (`String`, `Object`) | `null` (written in native code) |
| Platform | other JDK modules (`java.sql`...) | `platform` |
| Application | your classes and libraries on the classpath | `app` |

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("String loaded by:   " + String.class.getClassLoader() + " (null = bootstrap loader)");
        System.out.println("java.sql loaded by: " + java.sql.Date.class.getClassLoader().getName());
        System.out.println("Main loaded by:     " + Main.class.getClassLoader().getName());
        System.out.println("its parent:         " + Main.class.getClassLoader().getParent().getName());
    }
}
```

**Output**

```text
String loaded by:   null (null = bootstrap loader)
java.sql loaded by: platform
Main loaded by:     app
its parent:         platform
```

Loading has three phases: **Loading** (read the bytecode), **Linking** (verify it's safe, allocate static fields with default values, resolve references), and **Initialization** (run static initialisers and `static {}` blocks, once). Initialization happens on first real use:

```java
class Config {
    static { System.out.println("  Config class loaded and initialised"); }
    static final int TIMEOUT = 30;                     // compile-time constant: copied into callers
    static int retries = 3;
}

public class Main {
    public static void main(String[] args) {
        System.out.println("main starts");
        System.out.println("TIMEOUT = " + Config.TIMEOUT);          // constant inlined: Config NOT initialised yet
        System.out.println("about to read retries");
        System.out.println("retries = " + Config.retries);          // first real use: initialised now
        System.out.println("retries again = " + Config.retries);    // static block doesn't run again
    }
}
```

**Output**

```text
main starts
TIMEOUT = 30
about to read retries
  Config class loaded and initialised
retries = 3
retries again = 3
```

> **Watch out:** `ClassNotFoundException` (checked) happens when code asks for a class by name (`Class.forName`) and it isn't there. `NoClassDefFoundError` happens when a class that existed at compile time is missing at run time, usually a missing jar.

> Remember: Bootstrap → Platform → Application, parent first (delegation). Load → link → initialise, lazily, static blocks once.

> **In real projects:** App servers and plugin systems use separate class loaders per application; "works on my machine" `NoClassDefFoundError`s usually come from a jar missing in the deployment.

## Stack vs heap

**In plain words:** Each thread has its own **stack**: every method call pushes a **frame** holding its local variables and parameters, and the frame is popped when the method returns. Primitive locals live there directly; for objects, the stack holds only the **reference**. All **objects live on the heap**, which is shared by every thread and cleaned by the garbage collector.

```text
 STACK (thread main)                    HEAP (shared)
 ┌──────────────────────────┐
 │ addBonus frame           │
 │   s ─────────────────────┼──┐
 │   bonus = 0              │  │        ┌─────────────────────┐
 ├──────────────────────────┤  ├──────▶ │ Student             │
 │ main frame               │  │        │   name ─▶ "Asha"    │
 │   bonus = 5              │  │        │   marks = 85        │
 │   asha ──────────────────┼──┘        └─────────────────────┘
 └──────────────────────────┘
```

```java
class Student {
    String name;
    int marks;
    Student(String name, int marks) { this.name = name; this.marks = marks; }
}

public class Main {
    static int depth = 0;

    static void addBonus(Student s, int bonus) {   // s (a reference) and bonus (a value) live in THIS frame
        s.marks += bonus;                           // the object is on the heap: the caller sees the change
        bonus = 0;                                  // only this frame's copy changes
    }

    static void recurse() { depth++; recurse(); }

    public static void main(String[] args) {
        int bonus = 5;                              // primitive local: on the stack
        Student asha = new Student("Asha", 80);     // reference on the stack, object on the heap
        addBonus(asha, bonus);
        System.out.println(asha.name + " " + asha.marks + ", bonus still " + bonus);

        try {
            recurse();
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError after more than 1000 frames? " + (depth > 1000));
        }

        Runtime rt = Runtime.getRuntime();
        System.out.println("heap max is bigger than 1 MB? " + (rt.maxMemory() > 1_000_000));
    }
}
```

**Output**

```text
Asha 85, bonus still 5
StackOverflowError after more than 1000 frames? true
heap max is bigger than 1 MB? true
```

| | Stack | Heap |
|---|---|---|
| Stores | method frames: primitives and references | all objects and arrays |
| Shared? | No, one per thread | Yes, by all threads |
| Lifetime | until the method returns | until unreachable and collected |
| Speed | very fast (push/pop) | slower (allocation + GC) |
| Size | small (~512 KB–1 MB, `-Xss`) | large (`-Xms`, `-Xmx`) |
| When full | `StackOverflowError` | `OutOfMemoryError: Java heap space` |

> **Watch out:** "Primitives live on the stack" is only true for **local variables**. An `int` field inside an object lives on the heap with that object. Static variables are also stored on the heap (as part of the class's data).

> Remember: Stack = per-thread frames (locals, references), freed on return. Heap = shared objects, freed by the GC.

> **In real projects:** Heap size is set with `-Xmx` (e.g. `-Xmx2g`), or in containers as a percentage of RAM (`-XX:MaxRAMPercentage=75`); deep recursion on big inputs is a common source of `StackOverflowError`.

## Metaspace and the String pool

**In plain words:** **Metaspace** (Java 8+) stores **class metadata**: the structure of each loaded class, its methods and its constant pool. It replaced the old fixed-size *PermGen* and lives in native memory, so it grows as needed. The **String pool** used to be in PermGen but has been in the **main heap** since Java 7, so pooled strings are garbage-collected like other objects.

| Area | Holds | Java 7 | Java 8+ |
|---|---|---|---|
| PermGen | class metadata, interned strings | fixed size, part of the heap | **removed** |
| Metaspace | class metadata | n/a | native memory, grows (`-XX:MaxMetaspaceSize`) |
| Heap | objects, arrays, **String pool**, static field values | ✅ | ✅ |

> **Watch out:** `OutOfMemoryError: Metaspace` usually means classes are being loaded and never unloaded, for example repeated redeploys in an app server or a library generating proxy classes in a loop.

> Remember: Class metadata → Metaspace (native memory, Java 8+); objects and the String pool → heap. PermGen is gone.

> **In real projects:** Frameworks like Spring and Hibernate generate many proxy classes, so large apps sometimes need a higher `MaxMetaspaceSize`; monitoring tools show metaspace next to heap usage.

## How garbage collection works

**In plain words:** You never `free()` memory in Java. The **garbage collector** finds objects that can no longer be **reached** from any **GC root** (local variables on thread stacks, static fields, active threads), and reclaims their memory. Reachability is what counts, not reference counting, so two objects pointing to each other but unreachable from the roots are still collected.

```text
GC roots (stack locals, statics)
   │
   ├──▶ Order ──▶ Customer        reachable: kept
   │
   └──▶ Cart
                                   ┌──────┐   ┌──────┐
        nothing points here ──▶    │  A   │ ⇄ │  B   │   unreachable cycle: COLLECTED
                                   └──────┘   └──────┘
```

The basic algorithm is **mark and sweep** (plus **compact**):
1. **Mark:** start from the roots and follow every reference, marking each object you reach.
2. **Sweep:** everything unmarked is garbage; free it.
3. **Compact:** slide the live objects together so free memory is one big block (fast allocation).

An object becomes **eligible** for GC when you set its reference to `null`, reassign the reference to another object, the method holding the only reference returns, or it's only reachable through other unreachable objects.

> **Watch out:** `System.gc()` is only a *request*; the JVM may ignore it. And `finalize()` is deprecated: never rely on it to release resources. Use try-with-resources.

> Remember: GC frees objects unreachable from GC roots (stacks, statics, threads), using mark → sweep → compact. Cycles don't prevent collection.

> **In real projects:** You don't call the GC; you tune it if needed (choose a collector, set heap size) and watch GC pause times, because long pauses show up as slow API responses.

## Young and old generations

**In plain words:** Most objects die young: a request's temporary strings and DTOs are garbage within milliseconds. So the heap is split into generations:
- New objects are created in the **young generation** (Eden plus two Survivor spaces), which is collected often and quickly (a **minor GC**).
- Objects that survive several minor GCs are **promoted** to the **old generation**, which is collected less often (a **major/full GC**, slower).

```text
 Young generation                                  Old generation
┌───────────────────────┬─────────┬─────────┐    ┌──────────────────────────────┐
│ Eden (new objects)    │   S0    │   S1    │──▶ │ long-lived objects (caches,  │
│                       │survivor │survivor │    │ sessions, singletons)        │
└───────────────────────┴─────────┴─────────┘    └──────────────────────────────┘
  minor GC: frequent, fast                         major GC: rare, slower
```

| Collector | Flag | Good for |
|---|---|---|
| Serial | `-XX:+UseSerialGC` | tiny heaps, single-core containers |
| Parallel | `-XX:+UseParallelGC` | batch jobs (max throughput) |
| **G1** (default since Java 9) | `-XX:+UseG1GC` | most server apps: balanced, predictable pauses |
| ZGC / Shenandoah | `-XX:+UseZGC` | very large heaps, pauses under ~1 ms |

> Remember: New objects go to Eden; survivors get promoted to old gen. Minor GC = young, frequent, fast; major GC = old, rare, slower. G1 is the default.

> **In real projects:** Latency-sensitive services (payments, trading, gaming) move to ZGC for tiny pauses; most Spring Boot services run happily on the default G1 with a well-chosen `-Xmx`.

## Strong, weak and soft references

**In plain words:** A normal reference is **strong**: the object can't be collected while it exists. Java also has weaker kinds for caches. A **soft** reference keeps the object until memory runs low, and a **weak** reference lets it be collected at the next GC. A **phantom** reference is used only to learn when an object has been collected.

```java
import java.lang.ref.SoftReference;
import java.lang.ref.WeakReference;
import java.util.*;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Object strong = new Object();
        WeakReference<Object> weak = new WeakReference<>(new Object());       // nothing else points to this object
        SoftReference<byte[]> soft = new SoftReference<>(new byte[1024]);     // kept until memory is tight

        System.gc();                                     // a request; the JVM decides
        Thread.sleep(100);

        System.out.println("strong reference still there: " + (strong != null));
        System.out.println("weakly reachable object collected: " + (weak.get() == null));
        System.out.println("softly reachable array kept (plenty of memory): " + (soft.get() != null));

        Map<Object, String> cache = new WeakHashMap<>();
        Object key = new Object();
        cache.put(key, "thumbnail");
        key = null;                                      // drop the only strong reference to the key
        System.gc();
        Thread.sleep(100);
        System.out.println("WeakHashMap entry removed after its key became unreachable: " + cache.isEmpty());
    }
}
```

**Output**

```text
strong reference still there: true
weakly reachable object collected: true
softly reachable array kept (plenty of memory): true
WeakHashMap entry removed after its key became unreachable: true
```

| Type | Collected when | Use |
|---|---|---|
| Strong | never, while referenced | everything normal |
| Soft | memory is running low | memory-sensitive caches |
| Weak | next GC | metadata keyed by objects (`WeakHashMap`), listeners |
| Phantom | after finalization, for clean-up tracking | `Cleaner`, native resource clean-up |

> Remember: Strong keeps, soft keeps until memory is low, weak goes at the next GC, phantom tracks collection.

> **In real projects:** Real caches use libraries like Caffeine (size and time limits) rather than soft references, but `WeakHashMap` and weak listeners appear in frameworks to avoid leaks.

## Memory leaks, OutOfMemoryError and StackOverflowError

**In plain words:** Java has a GC, but you can still leak memory: if objects you no longer need are **still reachable** (stuck in a static list, a cache with no limit, an unremoved listener), the GC must keep them. Eventually the heap fills up and you get `OutOfMemoryError`. Infinite or very deep recursion fills a thread's **stack** instead: `StackOverflowError`.

```java
import java.util.*;

class SessionRegistry {
    private static final List<byte[]> SESSIONS = new ArrayList<>();   // static: lives as long as the program
    static void login() { SESSIONS.add(new byte[10_000]); }           // added on login...
    static void logout() { /* BUG: never removed */ }
    static int count() { return SESSIONS.size(); }
}

public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 500; i++) {
            SessionRegistry.login();
            SessionRegistry.logout();
        }
        System.out.println("users logged in right now: 0, sessions still held in memory: " + SessionRegistry.count());

        try {
            long[] huge = new long[Integer.MAX_VALUE];                 // ~16 GB in one array
            System.out.println(huge.length);
        } catch (OutOfMemoryError e) {
            System.out.println("OutOfMemoryError: " + e.getMessage());
        }
    }
}
```

**Output**

```text
users logged in right now: 0, sessions still held in memory: 500
OutOfMemoryError: Requested array size exceeds VM limit
```

Common leak sources:
1. Static collections that only grow.
2. Caches without a size limit or expiry.
3. Listeners/callbacks registered and never removed.
4. `ThreadLocal` values not cleared in thread pools.
5. Unclosed resources (streams, connections).
6. Inner classes holding a hidden reference to a big outer object.

| | StackOverflowError | OutOfMemoryError |
|---|---|---|
| Area | one thread's stack | heap (or metaspace, direct memory) |
| Typical cause | infinite/deep recursion | leaks, too-small `-Xmx`, huge allocations |
| Fix | base case, iteration, `-Xss` | find the leak (heap dump), bound caches, raise `-Xmx` |

> Remember: A leak = unneeded objects still reachable. OOM = heap full; StackOverflow = recursion too deep. Find leaks with a heap dump.

> **In real projects:** Run with `-XX:+HeapDumpOnOutOfMemoryError`, then open the `.hprof` file in Eclipse MAT or VisualVM to see which objects (often one static map) are holding the memory.

## JIT compilation

**In plain words:** The JVM starts by **interpreting** bytecode (quick to start, slow to run). It counts how often each method runs, and **hot** methods are compiled to native machine code by the **JIT (Just-In-Time) compiler**, first quickly (C1), then with heavy optimisation (C2). Optimisations include inlining small methods, removing dead code, unrolling loops, and **escape analysis** (objects that never leave a method can skip the heap entirely).

```text
first calls:     bytecode ──▶ interpreter                 (slow, starts instantly)
~thousands:      bytecode ──▶ C1 compiler ──▶ native code (fast)
very hot:        profile  ──▶ C2 compiler ──▶ native code (fastest, optimised with run-time info)
```

That's why Java apps "warm up": the first requests are slower than later ones, and why micro-benchmarks need a warm-up phase (use JMH, not `System.nanoTime` around one call).

> Remember: Interpreter first, then JIT (C1 → C2) compiles hot methods to optimised machine code at run time; Java gets faster after warm-up.

> **In real projects:** Services are warmed up before taking full traffic; GraalVM native images and CRaC are newer ways to skip warm-up for fast-starting serverless functions.

## Interview answers

**Explain the JVM memory areas.**
Shared by all threads: the **heap** (all objects and arrays, including the String pool, managed by the GC) and **metaspace** (class metadata, in native memory since Java 8). Per thread: the **JVM stack** (one frame per method call with local variables, parameters and partial results), the **PC register** (the current instruction) and the **native method stack**.

**Stack vs heap memory?**
The stack is per-thread, stores method frames with primitive locals and object references, is very fast, is freed automatically when a method returns, and overflows with `StackOverflowError`. The heap is shared by all threads, stores every object and array, is managed by the garbage collector, and runs out with `OutOfMemoryError`.

**How does garbage collection work?**
The GC finds objects that are no longer reachable from GC roots (thread stacks, static fields, JNI references) by marking everything reachable, then reclaims the rest and often compacts memory. The heap is generational: new objects go into the young generation, which is collected frequently and cheaply; long-lived survivors are promoted to the old generation, which is collected less often. G1 is the default collector.

**Can Java have memory leaks?**
Yes, logical leaks: objects that are no longer needed but are still referenced, so the GC can't free them. Typical causes are ever-growing static collections or caches, listeners that are never removed, `ThreadLocal`s in thread pools, and unclosed resources. The result is growing heap usage and eventually `OutOfMemoryError`; a heap dump shows what's holding the memory.

**StackOverflowError vs OutOfMemoryError?**
`StackOverflowError` means a thread's stack is full, almost always because of infinite or very deep recursion. `OutOfMemoryError` means the JVM can't allocate an object because the heap (or metaspace or direct memory) is full, because of leaks, huge allocations, or too small a `-Xmx`. Both are `Error`s, not exceptions you'd normally catch.

**What is the JIT compiler?**
The Just-In-Time compiler inside the JVM's execution engine. It watches which methods run often and compiles their bytecode into optimised native machine code at run time (C1 for quick compilation, C2 for aggressive optimisation using profiling data), so long-running Java programs approach native speed after warming up.
