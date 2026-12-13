## Class vs object

**In plain words:** A **class** is a blueprint: it says what data (fields) and behaviour (methods) something has. An **object** is one real thing built from that blueprint, with its own copy of the data. You create objects with `new`.

> **Real life:** "Student" on the admission form is the class: it has slots for name, roll number and marks. Asha and Ravi are objects: two filled-in forms with different values.

```text
          class Student                          objects (on the heap)
   ┌────────────────────────┐            ┌──────────────┐  ┌──────────────┐
   │ fields:  name, marks   │  new  ───▶ │ name  "Asha" │  │ name  "Ravi" │
   │ methods: study(hours)  │            │ marks 76     │  │ marks 57     │
   └────────────────────────┘            └──────────────┘  └──────────────┘
```

```java
class Student {
    String name;
    int marks;

    void study(int hours) {
        marks += hours * 2;
        System.out.println(name + " studied " + hours + "h, marks now " + marks);
    }
}

public class Main {
    public static void main(String[] args) {
        Student asha = new Student();          // object 1
        asha.name = "Asha";
        asha.marks = 70;

        Student ravi = new Student();          // object 2: its own copy of every field
        ravi.name = "Ravi";
        ravi.marks = 55;

        asha.study(3);
        ravi.study(1);

        Student same = asha;                   // a second reference to the SAME object
        same.marks = 99;
        System.out.println("asha.marks = " + asha.marks + ", ravi.marks = " + ravi.marks);
        System.out.println("asha == same: " + (asha == same) + ", asha == ravi: " + (asha == ravi));
    }
}
```

**Output**

```text
Asha studied 3h, marks now 76
Ravi studied 1h, marks now 57
asha.marks = 99, ravi.marks = 57
asha == same: true, asha == ravi: false
```

The variable `asha` is not the object itself; it's a **reference** (like an address) to the object. `same = asha` copies the address, so both names reach the same object.

> **Watch out:** Calling a method on a reference that is `null` (`Student s = null; s.study(1);`) throws `NullPointerException`, the most common Java exception of all.

> Remember: Class = blueprint (written once), object = instance (created with new, as many as you like); variables hold references to objects.

> **In real projects:** Classes model your domain: `Order`, `Customer`, `Payment`. A web request typically creates a handful of objects, uses them, and they're garbage-collected when the request ends.

## Constructors

**In plain words:** A constructor is a special method that runs when you call `new`. It has the same name as the class and no return type, and its job is to put the object into a valid starting state. You can have several (overloading), and one can call another with `this(...)`, which is called **constructor chaining**.

```java
class Student {
    String name;
    int year;
    String branch;

    Student() {                                    // no-arg constructor
        this("Unknown", 1);                        // chaining: must be the FIRST line
        System.out.println("  no-arg constructor done");
    }

    Student(String name, int year) {
        this(name, year, "CSE");                   // default branch
        System.out.println("  2-arg constructor done");
    }

    Student(String name, int year, String branch) {
        this.name = name;
        this.year = year;
        this.branch = branch;
        System.out.println("  3-arg constructor done");
    }

    Student(Student other) {                       // copy constructor
        this(other.name, other.year, other.branch);
    }

    String describe() { return name + " (year " + year + ", " + branch + ")"; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("new Student():");
        Student s1 = new Student();
        System.out.println("new Student(\"Asha\", 2):");
        Student s2 = new Student("Asha", 2);
        System.out.println("copy of s2:");
        Student s3 = new Student(s2);
        s3.branch = "IT";
        System.out.println(s1.describe() + " | " + s2.describe() + " | " + s3.describe());
    }
}
```

**Output**

```text
new Student():
  3-arg constructor done
  2-arg constructor done
  no-arg constructor done
new Student("Asha", 2):
  3-arg constructor done
  2-arg constructor done
copy of s2:
  3-arg constructor done
Unknown (year 1, CSE) | Asha (year 2, CSE) | Asha (year 2, IT)
```

| Kind | What it is |
|---|---|
| Default constructor | Added by the compiler **only if you write no constructor at all**; it sets fields to 0 / false / null |
| No-arg constructor | One you write yourself with no parameters |
| Parameterised | Takes values to initialise fields |
| Copy constructor | Takes another object of the same class and copies it |
| Private constructor | Stops others from calling `new`: used by Singletons, factory methods and utility classes like `Math` |

> **Watch out:** Once you write *any* constructor, the free default one disappears. `new Student()` then fails to compile unless you write a no-arg constructor yourself. Frameworks like Hibernate and Jackson often need one.

> Remember: Constructor = same name as the class, no return type, runs on new; this(...) chains to another constructor and must come first.

> **In real projects:** Spring creates your service objects and passes their dependencies through the constructor (**constructor injection**); Lombok's `@AllArgsConstructor` / `@RequiredArgsConstructor` generate them for you.

## The this keyword

**In plain words:** Inside an instance method or constructor, `this` means "the object this code is running on". You use it to tell a field apart from a parameter with the same name, to pass the current object to another method, or to return the object so calls can be chained.

```java
class Order {
    private int items;
    private double total;

    Order addItem(double price) {          // returns this -> calls can be chained
        this.items++;
        this.total += price;
        return this;
    }

    Order applyCoupon(double percent) {
        total -= total * percent / 100;
        return this;
    }

    void printBill() { Printer.print(this); }   // pass the current object along

    int getItems() { return items; }
    double getTotal() { return total; }
}

class Printer {
    static void print(Order o) {
        System.out.printf("%d items, total %.2f%n", o.getItems(), o.getTotal());
    }
}

class Counter {
    int count;
    void setCount(int count) { count = count; }            // BUG: assigns the parameter to itself
    void setCountFixed(int count) { this.count = count; }  // this.count is the field
}

public class Main {
    public static void main(String[] args) {
        new Order().addItem(250).addItem(150).applyCoupon(10).printBill();

        Counter c = new Counter();
        c.setCount(5);
        System.out.println("after setCount(5): " + c.count);
        c.setCountFixed(5);
        System.out.println("after setCountFixed(5): " + c.count);
    }
}
```

**Output**

```text
2 items, total 360.00
after setCount(5): 0
after setCountFixed(5): 5
```

> **Watch out:** `this` doesn't exist inside a `static` method, because there's no current object there.

> Remember: this = the current object. Use this.field when a parameter has the same name; return this for chainable methods.

> **In real projects:** Builders (`Order.builder().item("Pizza").qty(2).build()`), `StringBuilder.append(...)` and stream pipelines all rely on methods returning an object so calls can be chained.

## static: variables, methods and blocks

**In plain words:** `static` means "belongs to the class, not to any one object". A static variable has **one shared copy**; a static method can be called without creating an object (`Math.max`). A `static { }` block runs **once**, when the class is first loaded. An instance block `{ }` runs before every constructor.

```java
class College {
    static String name;                    // one copy for all objects
    static int studentCount;
    final int rollNo;
    String student;

    static {                               // static block: runs ONCE, when the class is first used
        name = "ABC Institute";
        System.out.println("static block: class loaded");
    }

    {                                      // instance block: runs before EVERY constructor
        System.out.println("instance block");
    }

    College(String student) {
        this.student = student;
        rollNo = ++studentCount;
        System.out.println("constructor: " + student + " got roll " + rollNo);
    }

    static String info() {                 // static method: no 'this', can't see instance fields
        return name + " has " + studentCount + " students";
        // return student;                 // compile error: non-static variable from a static context
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("main starts");
        new College("Asha");
        new College("Ravi");
        System.out.println(College.info());                              // call on the CLASS
        System.out.println(Math.sqrt(144) + " " + Integer.parseInt("7")); // static methods you already use
    }
}
```

**Output**

```text
main starts
static block: class loaded
instance block
constructor: Asha got roll 1
instance block
constructor: Ravi got roll 2
ABC Institute has 2 students
12.0 7
```

| | static member | instance member |
|---|---|---|
| Belongs to | the class | each object |
| Copies | one | one per object |
| Access | `ClassName.member` | `object.member` |
| Can use `this` / instance fields? | No | Yes |

> **Watch out:** A static method can't call an instance method or read an instance field directly (there's no object to read it from). This is why beginners' helper methods in `Main` all need `static`.

> Remember: static = one per class (shared), instance = one per object. Static blocks run once at class load; instance blocks run on every new.

> **In real projects:** `static` is used for constants (`static final`), pure utility methods (`Collections.sort`, `StringUtils.isBlank`) and factory methods (`List.of`). Shared mutable static state is avoided because it's hard to test and unsafe across threads.

## Access modifiers

**In plain words:** Access modifiers control who can see a class member. Use the most restrictive one that works, usually `private` for fields.

| Modifier | Same class | Same package | Subclass (other package) | Everywhere |
|---|---|---|---|---|
| `private` | ✅ | ❌ | ❌ | ❌ |
| *(none)* default / package-private | ✅ | ✅ | ❌ | ❌ |
| `protected` | ✅ | ✅ | ✅ | ❌ |
| `public` | ✅ | ✅ | ✅ | ✅ |

```java
class BankAccount {
    private double balance;              // only code inside BankAccount
    String branch = "Pune";              // default: same package only
    protected String holder;             // same package + subclasses
    public final String accountNo;       // everyone

    public BankAccount(String accountNo, String holder) {
        this.accountNo = accountNo;
        this.holder = holder;
    }

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        balance += amount;
    }

    public double getBalance() { return balance; }
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount("SB-1001", "Asha");
        acc.deposit(5000);
        // acc.balance = 1_000_000;      // compile error: balance has private access in BankAccount
        System.out.println(acc.accountNo + " " + acc.holder + " " + acc.branch + " balance " + acc.getBalance());
        try {
            acc.deposit(-50);
        } catch (IllegalArgumentException e) {
            System.out.println("deposit(-50) rejected: " + e.getMessage());
        }
    }
}
```

**Output**

```text
SB-1001 Asha Pune balance 5000.0
deposit(-50) rejected: amount must be positive
```

A top-level class can only be `public` or default. And only one `public` class is allowed per file, whose name must match the file name.

> Remember: private < default < protected < public. Make fields private and expose only the methods others need.

> **In real projects:** Fields are almost always `private`; services expose `public` methods; package-private is used for helpers that only one package should touch (and for tests in the same package).

## Encapsulation with getters and setters

**In plain words:** Encapsulation means keeping an object's data private and letting the outside world change it **only through methods that enforce the rules**. The object protects itself: nobody can set marks to 150 or change a roll number after admission.

> **Real life:** An ATM. You can't open the cash box; you use buttons (methods) that check your PIN and balance first.

```java
class Student {
    private final String rollNo;          // set once, never changes: no setter
    private String name;
    private int marks;

    Student(String rollNo, String name) {
        this.rollNo = rollNo;
        this.name = name;
    }

    public String getRollNo() { return rollNo; }
    public String getName() { return name; }
    public int getMarks() { return marks; }

    public void setMarks(int marks) {
        if (marks < 0 || marks > 100) {
            System.out.println("Rejected marks " + marks + " for " + name);
            return;
        }
        this.marks = marks;
    }

    public boolean hasPassed() { return marks >= 40; }   // behaviour lives next to the data
}

public class Main {
    public static void main(String[] args) {
        Student s = new Student("21CS042", "Asha");
        s.setMarks(86);
        s.setMarks(150);                                 // invalid: the class protects itself
        System.out.println(s.getRollNo() + " " + s.getName() + " marks=" + s.getMarks() + " passed=" + s.hasPassed());
    }
}
```

**Output**

```text
Rejected marks 150 for Asha
21CS042 Asha marks=86 passed=true
```

> **Watch out:** Generating a getter *and* a setter for every field is not encapsulation; it's public fields with extra steps. Add setters only where change is allowed, and put the validation in them.

> Remember: Encapsulation = private data + public methods that guard it; read-only fields get a getter and no setter.

> **In real projects:** Lombok's `@Getter` / `@Setter` / `@Data` generate these methods; Java 16 records give you immutable data classes with no setters at all (see Modern Java).

## toString, equals and hashCode

**In plain words:** Every class silently extends `Object`, which gives three methods you'll often override:
- **`toString()`** is the text shown when you print the object. The default looks like `Book@1b6d3586`.
- **`equals()`** decides when two objects count as "the same". The default is `==`, meaning the same object in memory.
- **`hashCode()`** is a number used by `HashMap` and `HashSet` to find objects quickly. **The rule is: if two objects are `equals`, they must have the same `hashCode`.**

```java
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

class PlainBook {                                  // no overrides
    String isbn, title;
    PlainBook(String isbn, String title) { this.isbn = isbn; this.title = title; }
}

class Book {
    private final String isbn, title;
    Book(String isbn, String title) { this.isbn = isbn; this.title = title; }

    @Override
    public String toString() { return "Book[" + isbn + ", " + title + "]"; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Book)) return false;
        Book other = (Book) o;
        return isbn.equals(other.isbn);            // same ISBN = same book
    }

    @Override
    public int hashCode() { return Objects.hash(isbn); }   // equal objects -> equal hash codes
}

public class Main {
    public static void main(String[] args) {
        PlainBook p1 = new PlainBook("978-1", "Java"), p2 = new PlainBook("978-1", "Java");
        System.out.println("PlainBook equals: " + p1.equals(p2) + ", toString looks like " + p1.toString().replaceAll("@.*", "@<hash>"));

        Book b1 = new Book("978-1", "Java"), b2 = new Book("978-1", "Java (2nd copy)");
        System.out.println(b1 + " equals " + b2 + ": " + b1.equals(b2));
        System.out.println("b1 == b2 (same object?): " + (b1 == b2));

        Set<PlainBook> plain = new HashSet<>();
        plain.add(p1);
        plain.add(p2);
        Set<Book> books = new HashSet<>();
        books.add(b1);
        books.add(b2);
        System.out.println("HashSet sizes: PlainBook " + plain.size() + ", Book " + books.size());
    }
}
```

**Output**

```text
PlainBook equals: false, toString looks like PlainBook@<hash>
Book[978-1, Java] equals Book[978-1, Java (2nd copy)]: true
b1 == b2 (same object?): false
HashSet sizes: PlainBook 2, Book 1
```

What goes wrong if you override only `equals`: `HashSet` first jumps to a bucket using `hashCode()`. Two "equal" books with different hash codes land in different buckets, are never compared with `equals`, and you get duplicates in a Set or failed lookups in a Map.

> **Watch out:** `equals(Book other)` with a `Book` parameter is an *overload*, not an override, so collections never call it. The parameter must be `Object`; the `@Override` annotation catches this mistake for you.

> Remember: Override equals and hashCode together, using the same fields; toString is for readable printing and logs.

> **In real projects:** IDEs, Lombok (`@EqualsAndHashCode`) and records generate these. For JPA entities, teams carefully base equality on a stable business key or the id, never on fields that change.

## Interview answers

**What is the difference between a class and an object?**
A class is a blueprint that defines fields and methods; it exists once in your code. An object is an instance of that class created at run time with `new`; it occupies memory on the heap and has its own values for the fields. One class can have many objects.

**What is a constructor? Can it be private?**
A constructor is a special block with the class's name and no return type that initialises a new object. It runs automatically on `new`, can be overloaded, and can call another constructor with `this(...)` or the parent's with `super(...)`. Yes, it can be private: that stops outside code from creating objects, which is used for Singletons, static factory methods and utility classes.

**What does the static keyword mean?**
The member belongs to the class rather than to any object. A static variable has one copy shared by all objects; a static method is called on the class and has no `this`, so it can't use instance members directly; a static block runs once when the class loads; a static nested class doesn't need an outer object.

**Explain the four access modifiers.**
`private`: visible only inside the class. Default (no keyword): visible within the same package. `protected`: same package plus subclasses in other packages. `public`: visible everywhere. Prefer the most restrictive that works, usually private fields with public methods.

**What is encapsulation and why is it useful?**
Bundling data with the methods that operate on it and hiding the data (private fields) behind a controlled interface (public methods). It lets the class validate every change, keeps its state consistent, and lets you change the internals later without breaking code that uses it.

**Why must you override hashCode when you override equals?**
Hash-based collections (`HashMap`, `HashSet`) find an object's bucket using `hashCode()` and only then compare with `equals()`. If two equal objects had different hash codes, they'd go to different buckets, so a Set would keep duplicates and a Map lookup with an equal key would fail. The contract: equal objects must have equal hash codes (unequal objects may share one).
