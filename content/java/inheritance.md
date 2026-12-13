## Inheritance with extends

**In plain words:** Inheritance lets a new class (the **child** or subclass) reuse the fields and methods of an existing class (the **parent** or superclass) and add its own. You write it with `extends`. It models an **IS-A** relationship: a Manager *is an* Employee.

> **Real life:** Every manager is an employee: they have a name and a salary like everyone else, *plus* a team and a team bonus.

```java
class Employee {
    String name;
    double baseSalary;

    Employee(String name, double baseSalary) {
        this.name = name;
        this.baseSalary = baseSalary;
    }

    double monthlyPay() { return baseSalary; }
    String badge() { return "Employee " + name; }
}

class Manager extends Employee {                     // Manager IS-A Employee
    int teamSize;

    Manager(String name, double baseSalary, int teamSize) {
        super(name, baseSalary);                     // let Employee set up its own fields
        this.teamSize = teamSize;
    }

    double teamBonus() { return teamSize * 1000; }   // only managers have this
}

public class Main {
    public static void main(String[] args) {
        Manager m = new Manager("Priya", 90000, 6);
        System.out.println(m.badge());                               // inherited
        System.out.println(m.name + " pay " + m.monthlyPay() + ", bonus " + m.teamBonus());
        System.out.println("m instanceof Employee: " + (m instanceof Employee));
        System.out.println("Manager's parent: " + Manager.class.getSuperclass().getSimpleName()
                + ", Employee's parent: " + Employee.class.getSuperclass().getSimpleName());
    }
}
```

**Output**

```text
Employee Priya
Priya pay 90000.0, bonus 6000.0
m instanceof Employee: true
Manager's parent: Employee, Employee's parent: Object
```

Types of inheritance in Java:

| Type | Example | Allowed with classes? |
|---|---|---|
| Single | `Manager extends Employee` | ✅ |
| Multilevel | `Topper extends Student extends Person` | ✅ |
| Hierarchical | `Car` and `Bike` both extend `Vehicle` | ✅ |
| Multiple | `class C extends A, B` | ❌ (only through interfaces) |

**Why no multiple inheritance of classes?** The **diamond problem**: if `A` and `B` both define `start()` and `C extends A, B`, which `start()` does `C` get, and whose fields? Java avoids the ambiguity by allowing only one parent class (and many interfaces).

> **Watch out:** Private members of the parent are inherited but not *accessible* in the child; use the parent's public/protected methods. Constructors are never inherited.

> Remember: extends = IS-A + reuse. One parent class only; every class ultimately extends Object.

> **In real projects:** Inheritance is used sparingly: base classes like `BaseEntity` (id, createdAt) or framework classes you extend. Most designs prefer **composition** (a class *has* another object) because deep hierarchies get rigid.

## super: parent constructors and methods

**In plain words:** `super(...)` calls the parent's constructor and must be the first line of the child constructor. If you don't write it, Java inserts `super()` for you. `super.method()` calls the parent's version of a method you've overridden, so you can extend it instead of rewriting it.

```java
class Person {
    Person() { System.out.println("1. Person constructor"); }
    String introduce() { return "I am a person"; }
}

class Student extends Person {
    Student() {
        super();                                      // inserted automatically if you leave it out
        System.out.println("2. Student constructor");
    }
    @Override
    String introduce() { return super.introduce() + ", and a student"; }
}

class Topper extends Student {
    Topper() { System.out.println("3. Topper constructor"); }
    @Override
    String introduce() { return super.introduce() + ", and a topper"; }
}

public class Main {
    public static void main(String[] args) {
        Topper t = new Topper();
        System.out.println(t.introduce());
    }
}
```

**Output**

```text
1. Person constructor
2. Student constructor
3. Topper constructor
I am a person, and a student, and a topper
```

Constructors run **top-down** (parent first), because a child may rely on the parent's fields already being set up.

> **Watch out:** If the parent has *only* a constructor with parameters, the automatic `super()` has nothing to call and the child won't compile. The child must call `super(...)` with arguments.

> Remember: super(...) = parent constructor (first line, automatic if omitted); super.method() = the parent's version of an overridden method.

> **In real projects:** Custom exceptions call `super(message)`; Android activities call `super.onCreate(...)`; overrides often call `super` first and then add their own behaviour.

## Method overriding

**In plain words:** Overriding means a child class provides its **own version** of a method it inherited, with the same name and parameters. Which version runs depends on the **actual object**, not the variable's type. Put `@Override` above it so the compiler checks you really are overriding.

Rules:
- Same name and same parameter list.
- The return type is the same, or a subtype (a **covariant** return).
- You can't make it *less* visible (public → private isn't allowed), but you can make it more visible.
- You can't throw new or broader **checked** exceptions.
- `static`, `private` and `final` methods can't be overridden. A static method with the same signature *hides* the parent's.

```java
class Notification {
    void send(String to) { System.out.println("Generic notification to " + to); }
    static String channel() { return "generic"; }
    protected Notification copy() { return new Notification(); }
}

class SmsNotification extends Notification {
    @Override
    public void send(String to) {                       // default -> public: wider is fine
        System.out.println("SMS to " + to);
    }

    static String channel() { return "sms"; }          // static: HIDES the parent's, doesn't override

    @Override
    protected SmsNotification copy() {                  // covariant return: a subtype is allowed
        return new SmsNotification();
    }

    // @Override void sendd(String to) {}              // compile error: does not override (typo caught!)
}

public class Main {
    public static void main(String[] args) {
        Notification n = new SmsNotification();
        n.send("9876543210");                           // the OBJECT is an SmsNotification
        System.out.println("n.copy() is a " + n.copy().getClass().getSimpleName());
        System.out.println("Notification.channel() = " + Notification.channel()
                + ", SmsNotification.channel() = " + SmsNotification.channel());
    }
}
```

**Output**

```text
SMS to 9876543210
n.copy() is a SmsNotification
Notification.channel() = generic, SmsNotification.channel() = sms
```

| | Overloading | Overriding |
|---|---|---|
| Where | Same class (or inherited) | Parent and child |
| Parameters | Must differ | Must be the same |
| Decided at | Compile time | Run time |
| Also called | Static / compile-time polymorphism | Dynamic / runtime polymorphism |

> Remember: Overriding = same signature in the child; the object's real class decides which version runs. Always add @Override.

> **In real projects:** You override `toString`/`equals`/`hashCode`, framework hooks (`configure(...)`, `doGet(...)`), and interface methods every day.

## Polymorphism: compile-time and runtime

**In plain words:** Polymorphism means "many forms": one piece of code works with many types. **Compile-time** polymorphism is overloading: the compiler picks the method from the argument types. **Runtime** polymorphism is overriding: a parent-type variable can hold any child object, and the JVM calls that object's own method. This is called **dynamic method dispatch**.

> **Real life:** The "Pay" button in a shopping app. The app just says `payment.pay()`. Whether that's UPI, a card or a wallet is decided by the object behind it, and the button's code never changes.

```java
class Shape {
    String name() { return getClass().getSimpleName(); }
    double area() { return 0; }
}

class Circle extends Shape {
    double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}

class Rectangle extends Shape {
    double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    @Override double area() { return w * h; }
}

class Square extends Rectangle {
    Square(double side) { super(side, side); }
}

class AreaCalculator {
    // compile-time polymorphism: two overloads, chosen by argument types
    static double total(Shape a, Shape b) { return a.area() + b.area(); }

    static double total(Shape[] shapes) {
        double sum = 0;
        for (Shape s : shapes) sum += s.area();      // runtime polymorphism: each object's own area()
        return sum;
    }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(1), new Rectangle(2, 3), new Square(2) };
        for (Shape s : shapes) System.out.printf("%-9s area %.2f%n", s.name(), s.area());
        System.out.printf("total(two) = %.2f, total(all) = %.2f%n",
                AreaCalculator.total(shapes[1], shapes[2]), AreaCalculator.total(shapes));
    }
}
```

**Output**

```text
Circle    area 3.14
Rectangle area 6.00
Square    area 4.00
total(two) = 10.00, total(all) = 13.14
```

Adding a `Triangle` later needs **zero changes** to `AreaCalculator`. That's the real payoff, and it's the Open/Closed principle in SOLID.

> **Watch out:** Fields are **not** polymorphic. If parent and child both declare a field `name`, the *variable's* type decides which one you read. Only methods are dispatched at run time.

> Remember: Overloading = compile-time (compiler picks by arguments); overriding = runtime (JVM picks by the object). Code against the parent type.

> **In real projects:** `List<String> list = new ArrayList<>();` is polymorphism: your code uses the `List` interface and the implementation can be swapped. Spring injects whichever implementation of an interface is configured.

## Upcasting, downcasting and instanceof

**In plain words:** **Upcasting** means treating a child as its parent type (`Animal a = new Dog()`); it's automatic and always safe. **Downcasting** goes back to the child type (`(Dog) a`); you must write the cast, and if the object isn't really a `Dog` you get `ClassCastException` at run time. Check with `instanceof` first.

```java
class Animal { void sound() { System.out.println("..."); } }

class Dog extends Animal {
    @Override void sound() { System.out.println("Woof"); }
    void fetch() { System.out.println("Dog fetches the ball"); }
}

class Cat extends Animal {
    @Override void sound() { System.out.println("Meow"); }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();                 // upcasting: automatic
        a.sound();                            // Woof: the object is still a Dog
        // a.fetch();                         // compile error: the VARIABLE type Animal has no fetch()

        if (a instanceof Dog) {
            Dog d = (Dog) a;                  // downcasting: checked first
            d.fetch();
        }
        if (a instanceof Dog dog) dog.fetch();   // Java 16+: check and cast in one step

        Animal c = new Cat();
        try {
            Dog wrong = (Dog) c;              // compiles, but the object is a Cat
            wrong.fetch();
        } catch (ClassCastException e) {
            System.out.println("ClassCastException: a Cat is not a Dog");
        }
    }
}
```

**Output**

```text
Woof
Dog fetches the ball
Dog fetches the ball
ClassCastException: a Cat is not a Dog
```

The **variable's type** decides which methods you're *allowed to call* (checked at compile time). The **object's type** decides which version *runs* (at run time).

> Remember: Upcast = automatic and safe; downcast = explicit and risky, so check with instanceof first.

> **In real projects:** Lots of `instanceof` + downcasts usually means a missing polymorphic method. Put the behaviour on the class instead (`animal.sound()`), or use pattern-matching `switch` over a sealed hierarchy (Modern Java).

## Abstract classes

**In plain words:** An **abstract class** is a partly-finished class that can't be instantiated. It can have normal fields, constructors and methods, plus **abstract methods** (no body) that every concrete subclass must implement. Use it when related classes share state and code but differ in a few steps.

```java
abstract class Payment {
    protected final double amount;

    Payment(double amount) { this.amount = amount; }     // abstract classes CAN have constructors

    abstract double fee();                               // no body: subclasses must provide it
    abstract String method();

    final void pay() {                                   // shared steps written once (Template Method)
        double total = amount + fee();
        System.out.printf("%s: amount %.2f + fee %.2f = %.2f%n", method(), amount, fee(), total);
    }
}

class UpiPayment extends Payment {
    UpiPayment(double amount) { super(amount); }
    @Override double fee() { return 0; }
    @Override String method() { return "UPI"; }
}

class CardPayment extends Payment {
    CardPayment(double amount) { super(amount); }
    @Override double fee() { return amount * 0.02; }    // 2% card fee
    @Override String method() { return "Card"; }
}

public class Main {
    public static void main(String[] args) {
        // Payment p = new Payment(100);                 // compile error: Payment is abstract
        Payment[] payments = { new UpiPayment(500), new CardPayment(500) };
        for (Payment p : payments) p.pay();
    }
}
```

**Output**

```text
UPI: amount 500.00 + fee 0.00 = 500.00
Card: amount 500.00 + fee 10.00 = 510.00
```

> **Watch out:** If a subclass doesn't implement every abstract method, it must itself be declared `abstract`. An abstract class doesn't *need* any abstract methods; marking it abstract simply forbids `new`.

> Remember: Abstract class = can't be instantiated; can hold state, constructors and code; abstract methods force subclasses to fill in the gaps.

> **In real projects:** Frameworks ship abstract base classes such as `HttpServlet` (override `doGet`), `AbstractList` and Spring's `OncePerRequestFilter`, which give you the plumbing and leave a step or two to you.

## Interfaces, default and static methods

**In plain words:** An **interface** is a contract: a list of methods a class promises to provide, written with `implements`. A class can implement **many** interfaces. Since Java 8, interfaces can also have `default` methods (with a body, inherited by implementers) and `static` helper methods. Fields in an interface are always constants (`public static final`).

```java
interface Payable {
    double MAX_AMOUNT = 100000;                         // implicitly public static final
    void pay(double amount);                            // implicitly public abstract

    default void payInFull(double[] bills) {            // Java 8: a method WITH a body
        double sum = 0;
        for (double b : bills) sum += b;
        pay(sum);
    }

    static boolean isValid(double amount) {             // Java 8: static helper
        return amount > 0 && amount <= MAX_AMOUNT;
    }
}

interface Refundable {
    void refund(double amount);
}

class Wallet implements Payable, Refundable {           // many interfaces are allowed
    private double balance = 1000;

    @Override
    public void pay(double amount) {
        balance -= amount;
        System.out.println("Paid " + amount + ", wallet balance " + balance);
    }

    @Override
    public void refund(double amount) {
        balance += amount;
        System.out.println("Refunded " + amount + ", wallet balance " + balance);
    }
}

interface A { default String hello() { return "A"; } }
interface B { default String hello() { return "B"; } }

class C implements A, B {
    @Override
    public String hello() { return A.super.hello() + B.super.hello(); }   // same default twice: you must choose
}

public class Main {
    public static void main(String[] args) {
        Wallet w = new Wallet();
        w.pay(200);
        w.payInFull(new double[]{100, 50});
        w.refund(75);
        Payable p = w;                                  // use it through the interface type
        System.out.println("isValid(500000)? " + Payable.isValid(500000) + ", p is Refundable? " + (p instanceof Refundable));
        System.out.println("Diamond default resolved: " + new C().hello());
    }
}
```

**Output**

```text
Paid 200.0, wallet balance 800.0
Paid 150.0, wallet balance 650.0
Refunded 75.0, wallet balance 725.0
isValid(500000)? false, p is Refundable? true
Diamond default resolved: AB
```

An interface with exactly one abstract method (like `Runnable` or `Comparator`) is a **functional interface**, and you can implement it with a lambda. That's covered in the Java 8 lesson.

> Remember: Interface = contract (implements, many allowed); default methods add behaviour without breaking implementers; fields are constants.

> **In real projects:** Services are written against interfaces (`PaymentGateway`, `UserRepository`) so implementations can be swapped and mocked in tests. Spring Data creates the implementation of a repository interface for you.

## Abstract class vs interface

| | Abstract class | Interface |
|---|---|---|
| Keyword | `extends` (only one) | `implements` (many) |
| State (instance fields) | Yes | No, only constants |
| Constructors | Yes | No |
| Method types | abstract + concrete, any access | abstract, `default`, `static`, `private` (Java 9) |
| Relationship | IS-A, closely related classes | CAN-DO, a capability (`Comparable`, `Runnable`) |
| Use when | Sharing code **and state** across a family | Defining a role that unrelated classes can play |

> **Real life:** "Vehicle" is a good abstract class: all vehicles have wheels, a registration number and an engine start sequence. "Insurable" is a good interface: cars, houses and phones can all be insured, but they're otherwise unrelated.

> Remember: Abstract class = a partly built parent for a family; interface = a capability any class can sign up for. When in doubt, start with an interface.

> **In real projects:** The common combination is an interface for the contract (`List`), an abstract class with shared code (`AbstractList`), and concrete classes (`ArrayList`).

## The final keyword

**In plain words:** `final` means "can't be changed after this". It means something slightly different on each thing it's applied to.

| On a... | Means | Example |
|---|---|---|
| variable | assigned once | `final int MAX = 60;` |
| method | can't be overridden | security or template steps |
| class | can't be extended | `String`, `Integer`, `Math` |

```java
final class AppConfig {                                 // final class: can't be extended
    static final String APP_NAME = "CampusConnect";     // constant
    final int maxUsers;                                 // blank final: set once in the constructor

    AppConfig(int maxUsers) { this.maxUsers = maxUsers; }
}
// class MyConfig extends AppConfig {}                  // compile error: cannot inherit from final AppConfig

class Exam {
    final void startTimer() { System.out.println("Timer started: 180 minutes"); }   // can't be overridden
}

class MidSem extends Exam {
    // void startTimer() {}                             // compile error: overridden method is final
}

public class Main {
    public static void main(String[] args) {
        AppConfig cfg = new AppConfig(500);
        // cfg.maxUsers = 600;                          // compile error: cannot assign a value to final variable
        System.out.println(AppConfig.APP_NAME + " allows " + cfg.maxUsers + " users");

        final StringBuilder log = new StringBuilder("start");
        log.append(" -> step1");                        // allowed: the OBJECT can still change
        // log = new StringBuilder();                   // not allowed: the REFERENCE can't change
        System.out.println(log);

        new MidSem().startTimer();
    }
}
```

**Output**

```text
CampusConnect allows 500 users
start -> step1
Timer started: 180 minutes
```

> **Watch out:** `final` on a reference does **not** make the object immutable. A `final List<String>` can still have items added; only reassigning the variable is blocked. For true immutability, use `List.of(...)` or an immutable class. Don't confuse `final` with `finally` (exception handling) or `finalize()` (a deprecated GC hook).

> Remember: final variable = assign once, final method = no override, final class = no subclass; final reference ≠ immutable object.

> **In real projects:** Fields injected through constructors are `final`; constants are `static final`; classes such as value objects and utility classes are `final` so nobody subclasses them by accident.

## Interview answers

**What are the four pillars of OOP?**
Encapsulation (hide data behind methods that protect it), Abstraction (expose *what* something does, hide *how*, via abstract classes and interfaces), Inheritance (reuse and extend a parent class with `extends`), and Polymorphism (one interface, many implementations: overloading at compile time, overriding at run time).

**Overloading vs overriding?**
Overloading is the same method name with different parameters, usually in one class; the compiler picks it at compile time. Overriding is a subclass re-implementing an inherited method with the same signature; the JVM picks it at run time from the object's actual class. Overriding needs inheritance; overloading doesn't.

**Abstract class vs interface: when do you use which?**
Use an abstract class when closely related classes share state (fields), constructors or a lot of common code, since a class can extend only one. Use an interface to define a capability or contract that many, possibly unrelated, classes can implement; a class can implement several. Since Java 8 interfaces can have default methods, but they still can't hold instance state.

**Why doesn't Java support multiple inheritance of classes?**
To avoid the diamond problem: if two parents define the same method or field, the child's behaviour would be ambiguous. Java allows one parent class but many interfaces. If two interfaces provide the same default method, the class must override it and can pick one with `A.super.method()`.

**What does final mean on a variable, a method and a class?**
A final variable can be assigned only once (for a reference, the reference can't change, but the object can). A final method can't be overridden. A final class can't be extended, as with `String`.

**What is dynamic method dispatch?**
The mechanism behind runtime polymorphism: when an overridden method is called through a parent-type reference, the JVM looks at the actual object at run time and calls that class's version. For example, `Shape s = new Circle(); s.area();` runs `Circle.area()`.
