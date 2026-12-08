## Method vs query syntax
```csharp
var a = employees.Where(e => e.Salary > 100000).Select(e => e.Name);
var b = from e in employees where e.Salary > 100000 select e.Name;   // same thing
```

## Where, Select, SelectMany
```csharp
var names  = depts.Select(d => d.Name);                 // one output per input
var people = depts.SelectMany(d => d.Employees);        // flatten lists of lists
```

## GroupBy, Join, OrderBy
```csharp
var byDept = employees.GroupBy(e => e.DeptId)
                      .Select(g => new { Dept = g.Key, Count = g.Count(), Avg = g.Average(e => e.Salary) });
var joined = employees.Join(depts, e => e.DeptId, d => d.Id, (e, d) => new { e.Name, Dept = d.Name });
var sorted = employees.OrderByDescending(e => e.Salary).ThenBy(e => e.Name);
```

## Any, All, First, Single
```csharp
employees.Any(e => e.Salary > 200000);    // at least one?
employees.All(e => e.Email != null);      // every one?
employees.First(e => e.Id == 1);          // first match, throws if none
employees.FirstOrDefault(e => e.Id == 99);// null if none
employees.Single(e => e.Id == 1);         // exactly one, throws if 0 or 2+
```

## Deferred vs immediate execution
A LINQ query doesn't run until you enumerate it. `ToList()`, `Count()`, `First()` run it immediately.

```csharp
var q = nums.Where(n => n > 2);   // nothing runs yet
nums.Add(10);
var list = q.ToList();            // runs now — includes 10
```

## Aggregate, Zip, Chunk, DistinctBy
```csharp
int product = new[] { 1, 2, 3, 4 }.Aggregate((acc, x) => acc * x);   // 24
var pairs = names.Zip(scores);                                         // (name, score)
var pages = Enumerable.Range(1, 10).Chunk(3);                          // [1,2,3] [4,5,6] ...
var unique = employees.DistinctBy(e => e.Email);
```

## Interview answers
- **Deferred execution?** The query is just a description until enumerated; it runs each time you enumerate it and sees the data at that moment.
- **First vs FirstOrDefault vs Single?** First: first match, throws if none. FirstOrDefault: default/null if none. Single: throws unless exactly one match.
- **Select vs SelectMany?** Select maps each item to one result (can give a list of lists). SelectMany flattens the inner sequences into one.
