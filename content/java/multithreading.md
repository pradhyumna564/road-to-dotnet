## Process vs thread

**In plain words:** A **process** is a running program with its own memory: Chrome, your IDE, a Java app. A **thread** is a path of execution *inside* a process. One process can have many threads that run at the same time and **share the same heap memory**, while each thread has its own stack. Multithreading lets one program do several things at once: serve many users, download while showing progress, use every CPU core.

> **Real life:** A restaurant kitchen is a process. The chefs are threads: they work in parallel and share the same fridge and stoves (shared memory), which is fast, but two chefs grabbing the last tomato at once is exactly the kind of problem this lesson is about.

```text
             Process (one JVM)
 ┌──────────────────────────────────────────────┐
 │  Heap (shared): objects, static fields       │
 │                                              │
 │  Thread main     Thread T1      Thread T2    │
 │  ┌─────────┐     ┌─────────┐    ┌─────────┐  │
 │  │ stack   │     │ stack   │    │ stack   │  │
 │  │ PC      │     │ PC      │    │ PC      │  │
 │  └─────────┘     └─────────┘    └─────────┘  │
 └──────────────────────────────────────────────┘
```

| | Process | Thread |
|---|---|---|
| Memory | Own, isolated | Shares the process's heap |
| Cost to create | High | Low (but not free) |
| Communication | Hard (pipes, sockets) | Easy (shared objects), but needs care |
| One crashes | Others are safe | Can bring down the whole process |

> Remember: Process = isolated program with its own memory; thread = lightweight worker inside it sharing the heap, with its own stack.

> **In real projects:** A web server (Tomcat in Spring Boot) handles each incoming request on a thread from a pool, typically 200 threads, so many users are served at once.

## Creating threads: Thread, Runnable and lambdas

**In plain words:** There are three ways to give a thread its work: extend `Thread` and override `run()`, implement `Runnable` and pass it to a `Thread`, or pass a lambda. Then call **`start()`**, which creates a new thread that calls `run()`. Use `join()` to wait for a thread to finish.

```java
class DownloadTask extends Thread {                       // way 1: extend Thread
    private final String file;
    String result;

    DownloadTask(String file) {
        super("downloader-" + file);                      // thread name
        this.file = file;
    }

    @Override
    public void run() { result = file + " downloaded by " + getName(); }
}

class ResizeTask implements Runnable {                    // way 2: implement Runnable (preferred)
    String result;

    @Override
    public void run() { result = "resized on " + Thread.currentThread().getName(); }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        DownloadTask t1 = new DownloadTask("notes.pdf");
        ResizeTask resize = new ResizeTask();
        Thread t2 = new Thread(resize, "resizer");
        String[] holder = new String[1];
        Thread t3 = new Thread(() -> holder[0] = "lambda ran on " + Thread.currentThread().getName(), "lambda-thread");   // way 3

        t1.start();                         // start(): a NEW thread runs run()
        t2.start();
        t3.start();
        t1.join();                          // wait for each to finish
        t2.join();
        t3.join();

        System.out.println(t1.result);
        System.out.println(resize.result);
        System.out.println(holder[0]);
        System.out.println("main is running on: " + Thread.currentThread().getName());

        Thread direct = new Thread(() -> holder[0] = "ran on " + Thread.currentThread().getName());
        direct.run();                       // common mistake: run() is a plain method call, no new thread
        System.out.println("calling run() directly " + holder[0]);
    }
}
```

**Output**

```text
notes.pdf downloaded by downloader-notes.pdf
resized on resizer
lambda ran on lambda-thread
main is running on: main
calling run() directly ran on main
```

**Why prefer Runnable?** Java has single inheritance: extending `Thread` uses up your one parent class. A `Runnable` keeps the *task* separate from the *thread that runs it*, so the same task can be handed to a thread pool later.

> **Watch out:** Calling `start()` twice on the same Thread throws `IllegalThreadStateException`. And the order in which started threads actually run is up to the OS scheduler; never assume one runs before another without `join()` or other coordination.

> Remember: Give the work as a Runnable or lambda, call start() (not run()), and join() to wait. Threads run in unpredictable order.

> **In real projects:** You almost never create raw threads. You submit tasks to an `ExecutorService` (below), `@Async` methods in Spring, or `CompletableFuture`.

## The thread lifecycle

**In plain words:** A thread moves through states: **NEW** (created, not started) → **RUNNABLE** (running or ready to run) → possibly **BLOCKED** (waiting for a lock), **WAITING** (waiting indefinitely, e.g. `join()` or `wait()`) or **TIMED_WAITING** (`sleep(ms)`, `join(ms)`) → **TERMINATED** (done).

```text
 NEW ──start()──▶ RUNNABLE ──run() ends──▶ TERMINATED
                   │   ▲
     sleep(ms),    │   │  time's up / notified /
     wait(),       ▼   │  lock acquired
     join(),     BLOCKED / WAITING / TIMED_WAITING
     waiting for a lock
```

```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Object lock = new Object();
        Thread worker = new Thread(() -> {
            try { Thread.sleep(300); } catch (InterruptedException e) { }
            synchronized (lock) { }                     // needs the lock that main is holding
        });

        System.out.println("just created     -> " + worker.getState());
        synchronized (lock) {
            worker.start();
            Thread.sleep(100);
            System.out.println("sleeping         -> " + worker.getState());
            Thread.sleep(400);                          // worker wakes up and now waits for our lock
            System.out.println("waiting for lock -> " + worker.getState());
        }
        worker.join();
        System.out.println("finished         -> " + worker.getState());
    }
}
```

**Output**

```text
just created     -> NEW
sleeping         -> TIMED_WAITING
waiting for lock -> BLOCKED
finished         -> TERMINATED
```

> Remember: NEW → RUNNABLE → (BLOCKED / WAITING / TIMED_WAITING) → TERMINATED. sleep = TIMED_WAITING, waiting for a synchronized lock = BLOCKED.

> **In real projects:** Thread dumps (`jstack <pid>` or a profiler) list every thread with these states; many BLOCKED threads point to lock contention, and many WAITING on a pool point to a slow dependency.

## Race conditions and synchronized

**In plain words:** `count++` looks like one step but is really three: **read** count, **add** 1, **write** it back. If two threads do this at the same moment, both read 5, both write 6, and one increment is lost. That's a **race condition**. `synchronized` puts a lock around code so only **one thread at a time** can run it for a given object.

```text
Thread A: read 5 ─────── add → 6 ─── write 6
Thread B:      read 5 ─────── add → 6 ─── write 6      → two increments, count only went up by 1
```

```java
class Counter {
    private int count = 0;
    void increment() { count++; }                        // read, add, write: NOT atomic
    int get() { return count; }
}

class SafeCounter {
    private int count = 0;
    synchronized void increment() { count++; }           // one thread at a time per object
    synchronized int get() { return count; }
}

public class Main {
    static void runInThreads(Runnable work, int threads) throws InterruptedException {
        Thread[] ts = new Thread[threads];
        for (int i = 0; i < threads; i++) {
            ts[i] = new Thread(work);
            ts[i].start();
        }
        for (Thread t : ts) t.join();
    }

    public static void main(String[] args) throws InterruptedException {
        Counter unsafe = new Counter();
        runInThreads(() -> { for (int i = 0; i < 1_000_000; i++) unsafe.increment(); }, 4);
        System.out.println("unsafe count == 4000000? " + (unsafe.get() == 4_000_000) + " (updates were lost; the number changes every run)");

        SafeCounter safe = new SafeCounter();
        runInThreads(() -> { for (int i = 0; i < 1_000_000; i++) safe.increment(); }, 4);
        System.out.println("synchronized count = " + safe.get());
    }
}
```

**Output**

```text
unsafe count == 4000000? false (updates were lost; the number changes every run)
synchronized count = 4000000
```

Three ways to use `synchronized`:

```java
synchronized void deposit(int amt) { ... }          // locks 'this' (the object)
static synchronized void log(String s) { ... }      // locks the Class object (shared by all instances)
void transfer() {
    synchronized (lock) { ... }                     // locks only this block, on a chosen object
}
```

> **Watch out:** Synchronization only works if **every** access to the shared data uses the **same lock**. Locking the writer but not the reader still gives wrong answers. Keep synchronized blocks small; long ones make threads queue up.

> Remember: Shared + mutable + multiple threads = race condition. synchronized makes a block atomic and visible, one thread at a time per lock.

> **In real projects:** Shared in-memory caches, counters and rate limiters need protection. Most backend code avoids shared mutable state entirely: request data lives in local variables, and shared state lives in the database.

## volatile and visibility

**In plain words:** Each CPU core can keep a cached copy of a variable, so one thread may **never see** another thread's update. Marking a field **`volatile`** forces every read to come from main memory and every write to go to it, so changes are immediately **visible** to all threads. `volatile` gives visibility but **not** atomicity: `count++` on a volatile field is still unsafe.

```java
public class Main {
    static volatile boolean running = true;     // without volatile, the worker might never see the change

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            long loops = 0;
            while (running) loops++;            // keeps re-reading 'running'
            System.out.println("worker saw running=false and stopped");
        });
        worker.start();
        Thread.sleep(100);
        running = false;                        // written by main, read by worker
        worker.join();
        System.out.println("main: done");
    }
}
```

**Output**

```text
worker saw running=false and stopped
main: done
```

| | volatile | synchronized | AtomicInteger |
|---|---|---|---|
| Visibility | ✅ | ✅ | ✅ |
| Atomic compound ops (`++`, check-then-act) | ❌ | ✅ | ✅ (for that variable) |
| Blocks other threads? | No | Yes | No (lock-free CAS) |
| Use for | Flags, "stop" signals, publishing a ready object | Multi-step updates to shared state | Counters, sequences |

> Remember: volatile = always read and write main memory (visibility); it does not make ++ atomic. Use it for simple flags.

> **In real projects:** `volatile boolean shutdownRequested`, the double-checked-locking Singleton (`private static volatile Instance`), and config objects swapped atomically at run time.

## wait, notify and the producer-consumer problem

**In plain words:** Sometimes one thread must **wait for another**: a chef can't cook until an order arrives, and a waiter can't take more orders if the counter is full. Inside a `synchronized` block, `wait()` releases the lock and sleeps until another thread calls `notify()`/`notifyAll()` on the same object. Java's `BlockingQueue` packages all of this for you.

```java
import java.util.*;
import java.util.concurrent.*;

class OrderBuffer {                                       // a tiny bounded queue built with wait/notify
    private final Queue<Integer> items = new LinkedList<>();
    private final int capacity;

    OrderBuffer(int capacity) { this.capacity = capacity; }

    synchronized void put(int order) throws InterruptedException {
        while (items.size() == capacity) wait();          // full: release the lock and sleep
        items.add(order);
        notifyAll();                                      // wake up a waiting consumer
    }

    synchronized int take() throws InterruptedException {
        while (items.isEmpty()) wait();                   // empty: wait for the producer
        int order = items.remove();
        notifyAll();                                      // wake up a waiting producer
        return order;
    }
}

public class Main {
    public static void main(String[] args) throws Exception {
        OrderBuffer buffer = new OrderBuffer(2);
        List<Integer> cooked = new ArrayList<>();

        Thread waiter = new Thread(() -> {                // producer
            try { for (int i = 1; i <= 6; i++) buffer.put(i); } catch (InterruptedException e) { }
        });
        Thread chef = new Thread(() -> {                  // consumer
            try { for (int i = 1; i <= 6; i++) cooked.add(buffer.take()); } catch (InterruptedException e) { }
        });
        waiter.start();
        chef.start();
        waiter.join();
        chef.join();
        System.out.println("wait/notify buffer, cooked in order: " + cooked);

        BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);   // the ready-made version
        Thread producer = new Thread(() -> {
            try {
                for (String s : List.of("dosa", "idli", "vada")) queue.put(s);   // blocks when full
                queue.put("DONE");
            } catch (InterruptedException e) { }
        });
        producer.start();
        StringBuilder served = new StringBuilder();
        String item;
        while (!(item = queue.take()).equals("DONE")) served.append(item).append(' ');   // blocks when empty
        producer.join();
        System.out.println("BlockingQueue served: " + served.toString().trim());
    }
}
```

**Output**

```text
wait/notify buffer, cooked in order: [1, 2, 3, 4, 5, 6]
BlockingQueue served: dosa idli vada
```

| | `wait()` | `sleep(ms)` |
|---|---|---|
| Belongs to | `Object` | `Thread` (static) |
| Must hold the lock? | Yes (inside synchronized) | No |
| Releases the lock? | **Yes** | **No** |
| Wakes up when | `notify`/`notifyAll` (or timeout) | the time is up |

> **Watch out:** Always call `wait()` inside a `while` loop that re-checks the condition, never an `if`: threads can wake up spuriously or find the condition already taken by another thread. Prefer `notifyAll()` over `notify()` unless you're sure.

> Remember: wait() releases the lock and sleeps until notify; sleep() keeps the lock. In real code, use BlockingQueue instead of hand-written wait/notify.

> **In real projects:** Producer-consumer is the shape of every job queue: web requests produce "send email" jobs and worker threads consume them. In-process that's a `BlockingQueue`; across servers it's Kafka, RabbitMQ or SQS.

## Deadlock

**In plain words:** A **deadlock** happens when two threads each hold a lock the other one needs, and both wait forever. Thread 1 locks A and waits for B, while Thread 2 locks B and waits for A. The standard fix is to **always take locks in the same order**. Timeouts (`tryLock`) and avoiding nested locks help too.

```java
public class Main {
    static void transfer(Object first, Object second, String name) {
        synchronized (first) {
            sleep(100);                                      // give the other thread time to grab its first lock
            synchronized (second) {
                System.out.println(name + " transferred");
            }
        }
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { }
    }

    public static void main(String[] args) throws InterruptedException {
        Object accountA = new Object(), accountB = new Object();
        Thread t1 = new Thread(() -> transfer(accountA, accountB, "A->B"));
        Thread t2 = new Thread(() -> transfer(accountB, accountA, "B->A"));    // opposite order!
        t1.setDaemon(true);                                 // daemon threads don't keep the JVM alive
        t2.setDaemon(true);
        t1.start();
        t2.start();
        t1.join(1000);
        t2.join(1000);
        System.out.println("opposite lock order -> still stuck after 1s? " + (t1.isAlive() && t2.isAlive()) + " (deadlock)");

        Object c = new Object(), d = new Object();
        Thread t3 = new Thread(() -> transfer(c, d, "C->D"));
        Thread t4 = new Thread(() -> transfer(c, d, "D->C (same lock order)"));  // same order: c then d
        t3.start();
        sleep(50);
        t4.start();
        t3.join();
        t4.join();
        System.out.println("consistent lock order -> no deadlock");
    }
}
```

**Output**

```text
opposite lock order -> still stuck after 1s? true (deadlock)
C->D transferred
D->C (same lock order) transferred
consistent lock order -> no deadlock
```

Four conditions must *all* hold for a deadlock: mutual exclusion, hold and wait, no preemption, and circular wait. Breaking any one (usually circular wait, by ordering locks) prevents it.

> Remember: Deadlock = threads waiting on each other's locks forever. Prevent it by locking in a fixed global order, avoiding nested locks, or using tryLock with a timeout.

> **In real projects:** Databases hit the same problem with row locks; they detect it and abort one transaction ("deadlock victim"), which is why transfer code locks accounts in id order.

## ExecutorService, Callable and Future

**In plain words:** Creating a new thread per task is expensive and has no upper limit. An **ExecutorService** is a **thread pool**: a fixed team of reusable threads that takes tasks from a queue. Submit a `Runnable` (no result) or a **`Callable`** (returns a value and can throw), and you get a **`Future`**, a "receipt" you can later exchange for the result with `get()`.

> **Real life:** A print shop with 3 machines (threads). Customers drop off jobs (tasks) at the counter (queue) and get a token (Future). They collect the printout with their token later.

```java
import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(3);        // 3 reusable worker threads

        List<Callable<Integer>> jobs = new ArrayList<>();
        for (int sem = 1; sem <= 6; sem++) {
            int s = sem;
            jobs.add(() -> {                                           // Callable: returns a value, may throw
                Thread.sleep(50);                                      // pretend: load marks from a slow service
                return s * 10 + 50;
            });
        }
        List<Future<Integer>> results = pool.invokeAll(jobs);          // run all, wait for all
        int total = 0;
        for (Future<Integer> f : results) total += f.get();            // get(): the result
        System.out.println("6 semesters loaded by 3 threads, total marks = " + total);

        Future<String> slow = pool.submit(() -> { Thread.sleep(2000); return "late"; });
        try {
            slow.get(100, TimeUnit.MILLISECONDS);                      // never wait forever
        } catch (TimeoutException e) {
            System.out.println("timed out after 100 ms, cancelling: " + slow.cancel(true));
        }

        Set<String> threadNames = ConcurrentHashMap.newKeySet();
        List<Callable<Void>> tiny = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            tiny.add(() -> {
                threadNames.add(Thread.currentThread().getName());
                Thread.sleep(10);
                return null;
            });
        }
        pool.invokeAll(tiny);
        System.out.println("20 tasks ran on at most 3 threads? " + (threadNames.size() <= 3));

        pool.shutdown();                                               // always shut down, or the JVM keeps running
        System.out.println("terminated: " + pool.awaitTermination(1, TimeUnit.SECONDS));
    }
}
```

**Output**

```text
6 semesters loaded by 3 threads, total marks = 510
timed out after 100 ms, cancelling: true
20 tasks ran on at most 3 threads? true
terminated: true
```

| Factory | Pool |
|---|---|
| `newFixedThreadPool(n)` | exactly n threads; good default for CPU work |
| `newCachedThreadPool()` | grows without limit; risky under load |
| `newSingleThreadExecutor()` | one thread: tasks run in order |
| `newScheduledThreadPool(n)` | run later or repeatedly |
| `newVirtualThreadPerTaskExecutor()` | Java 21: a cheap virtual thread per task |

> **Watch out:** `future.get()` blocks the caller. Calling it right after `submit` makes the code sequential again. And forgetting `shutdown()` leaves non-daemon threads alive, so the program never exits.

> Remember: Use a thread pool, not new Thread(). Callable returns a value; Future.get() waits for it (use a timeout); always shutdown().

> **In real projects:** Spring's `@Async` and `ThreadPoolTaskExecutor`, Tomcat's request pool, and batch jobs all sit on ExecutorServices, sized from load tests.

## CompletableFuture

**In plain words:** `CompletableFuture` lets you describe **what should happen when a result arrives**, without blocking: run two calls in parallel, combine their results, transform them, and handle errors, all as a chain. It's Java's version of JavaScript promises and C#'s `async/await` tasks.

```java
import java.util.concurrent.*;

public class Main {
    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { throw new RuntimeException(e); }
    }

    public static void main(String[] args) {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        long start = System.nanoTime();

        CompletableFuture<String> profile = CompletableFuture.supplyAsync(() -> { sleep(200); return "Asha"; }, pool);
        CompletableFuture<Integer> marks = CompletableFuture.supplyAsync(() -> { sleep(200); return 91; }, pool);   // at the same time

        String report = profile
                .thenCombine(marks, (name, m) -> name + " scored " + m)      // when BOTH are done
                .thenApply(s -> s + (s.endsWith("91") ? " (distinction)" : ""))
                .join();                                                     // wait for the final result
        long ms = (System.nanoTime() - start) / 1_000_000;
        System.out.println(report);
        System.out.println("took about 200 ms, not 400 ms? " + (ms < 380));

        String safe = CompletableFuture.supplyAsync(() -> {
                    if (true) throw new IllegalStateException("service down");
                    return "ok";
                }, pool)
                .exceptionally(ex -> "fallback: " + ex.getCause().getMessage())   // recover from failure
                .join();
        System.out.println(safe);
        pool.shutdown();
    }
}
```

**Output**

```text
Asha scored 91 (distinction)
took about 200 ms, not 400 ms? true
fallback: service down
```

| Method | Does |
|---|---|
| `supplyAsync(supplier, pool)` | start work that returns a value |
| `thenApply(fn)` | transform the result (like `map`) |
| `thenCompose(fn)` | chain another async call (like `flatMap`) |
| `thenCombine(other, fn)` | combine two independent results |
| `allOf(...)` / `anyOf(...)` | wait for all / the first |
| `exceptionally(fn)` / `handle(fn)` | recover from errors |
| `join()` / `get()` | block for the result (do this only at the edge) |

> Remember: CompletableFuture = async pipeline: start in parallel (supplyAsync), combine (thenCombine), transform (thenApply), recover (exceptionally).

> **In real projects:** A product page calling the price, stock and review services in parallel and combining the results: total time is the slowest call, not the sum of all three.

## Atomic classes and concurrent collections

**In plain words:** For common cases you don't need locks at all. **Atomic classes** (`AtomicInteger`, `AtomicLong`, `AtomicReference`) update a single value safely using a hardware instruction, **compare-and-swap (CAS)**. **Concurrent collections** are thread-safe versions of the usual ones, designed so many threads can use them at once.

```java
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        AtomicInteger visits = new AtomicInteger();                       // lock-free thread-safe counter
        ConcurrentHashMap<String, Integer> likes = new ConcurrentHashMap<>();
        String[] posts = {"post-1", "post-2", "post-3"};

        List<Callable<Void>> tasks = new ArrayList<>();
        for (int i = 0; i < 3000; i++) {
            String post = posts[i % 3];
            tasks.add(() -> {
                visits.incrementAndGet();
                likes.merge(post, 1, Integer::sum);                       // atomic per key
                return null;
            });
        }
        pool.invokeAll(tasks);
        pool.shutdown();

        System.out.println("visits = " + visits.get() + ", likes = " + new TreeMap<>(likes));
        System.out.println("compareAndSet(3000 -> 0): " + visits.compareAndSet(3000, 0) + ", now " + visits.get());
    }
}
```

**Output**

```text
visits = 3000, likes = {post-1=1000, post-2=1000, post-3=1000}
compareAndSet(3000 -> 0): true, now 0
```

| Instead of | Use (thread-safe) | Notes |
|---|---|---|
| `HashMap` | `ConcurrentHashMap` | fine-grained locking; atomic `merge`, `compute` |
| `ArrayList` (mostly reads) | `CopyOnWriteArrayList` | copies on every write; great for listener lists |
| queue between threads | `ArrayBlockingQueue`, `LinkedBlockingQueue` | blocking put/take |
| `int` counter | `AtomicInteger` / `LongAdder` | LongAdder scales better under heavy contention |

> **Watch out:** `if (!map.containsKey(k)) map.put(k, v);` is still a race, even on a `ConcurrentHashMap` (two separate calls). Use the single atomic methods: `putIfAbsent`, `computeIfAbsent`, `merge`.

> Remember: Atomic* for single variables (lock-free CAS), ConcurrentHashMap for shared maps, BlockingQueue between producer and consumer; use their atomic compound methods.

> **In real projects:** Request counters and metrics (`LongAdder`), in-memory caches (`ConcurrentHashMap.computeIfAbsent`), and event listener lists (`CopyOnWriteArrayList`).

## Interview answers

**Thread vs Runnable?**
`Thread` is the class that represents an actual thread; `Runnable` is a functional interface describing a task (`run()`). Implementing `Runnable` (or using a lambda) is preferred: it keeps your class free to extend something else, separates the task from how it's executed, and lets the same task be submitted to a thread pool.

**What is a race condition and how do you prevent it?**
When the result depends on the unpredictable timing of threads accessing shared mutable data, for example two threads doing `count++` and losing an update. Prevent it by making the critical section atomic (`synchronized`, `Lock`), using atomic classes or concurrent collections, or avoiding shared mutable state (immutable objects, thread confinement).

**What does synchronized do?**
It makes a thread acquire an object's intrinsic lock (monitor) before entering the method or block, so only one thread at a time runs code guarded by that lock. It also guarantees visibility: changes made before releasing the lock are visible to the next thread that acquires it. Synchronized instance methods lock `this`; static ones lock the `Class` object.

**volatile vs synchronized?**
`volatile` guarantees visibility (reads and writes go to main memory, with ordering guarantees) but not atomicity, so it's fine for a flag but not for `count++`. `synchronized` guarantees both mutual exclusion and visibility, but it blocks other threads. For a single counter, `AtomicInteger` gives atomicity without locking.

**What is a deadlock and how do you avoid it?**
Two or more threads each holding a lock and waiting forever for a lock held by another. Avoid it by acquiring locks in a consistent global order, keeping lock scope small and not calling unknown code while holding a lock, using `tryLock` with timeouts, or using higher-level concurrency utilities instead of nested locks.

**wait() vs sleep()?**
`wait()` is an `Object` method that must be called while holding that object's lock; it releases the lock and waits until `notify()`/`notifyAll()` (or a timeout). `sleep()` is a static `Thread` method that pauses the current thread for a time without releasing any locks it holds.

**Why use an ExecutorService instead of new Thread()?**
Thread creation is expensive and unbounded thread creation can crash a server. An ExecutorService reuses a fixed pool of threads, queues extra tasks, limits concurrency, returns results through `Future`, and supports timeouts, cancellation, scheduling and clean shutdown.
