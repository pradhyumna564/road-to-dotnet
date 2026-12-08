## Classes, objects, constructors
```csharp
public class Order
{
    public int Id { get; }
    public decimal Total { get; private set; }
    public Order(int id) => Id = id;           // constructor
    public void Add(decimal amount) => Total += amount;
}
var o = new Order(1);
```

## Access modifiers
`public` (anyone), `private` (this class), `protected` (this class + subclasses), `internal` (this assembly), `protected internal`, `private protected`.

## Properties and auto-properties
```csharp
public string Name { get; set; } = "";          // auto-property
private int _age;
public int Age { get => _age; set => _age = value < 0 ? 0 : value; } // with logic
public required string Email { get; init; }      // must be set when created
```

## Inheritance, virtual, override, sealed
```csharp
public class Shape { public virtual double Area() => 0; }
public class Circle : Shape
{
    public double R { get; init; }
    public override double Area() => Math.PI * R * R;
}
public sealed class Square : Shape { }   // no one can inherit from Square
Shape s = new Circle { R = 2 };
Console.WriteLine(s.Area());              // polymorphism: Circle's Area runs
```

## Abstract classes vs interfaces
```csharp
public abstract class Payment
{
    public abstract void Pay(decimal amt);           // must override
    public void Log(string m) => Console.WriteLine(m); // shared code
}
public interface INotifier { void Send(string msg); }
public class EmailNotifier : INotifier { public void Send(string msg) { } }
```

## Static members, static classes
Static members belong to the type, not an instance. A static class can't be instantiated — used for helpers.

```csharp
public static class MathX { public static int Square(int x) => x * x; }
```

## Method hiding with new
`new` hides a base method instead of overriding it — the version called depends on the variable's type, not the object's. Usually a sign of a design smell.

## Interview answers
- **Abstract class vs interface?** An abstract class can have state, constructors and shared code; a class can inherit only one. An interface is a contract; a class can implement many. Use interfaces for capabilities, abstract classes for a shared base with common logic.
- **Overloading vs overriding?** Overloading = same name, different parameters, chosen at compile time. Overriding = subclass replaces a virtual method, chosen at runtime.
- **Virtual call in a constructor?** It compiles, but the derived override runs before the derived constructor has run — fields may not be set. Avoid it.
