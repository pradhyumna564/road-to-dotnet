## SELECT, FROM, WHERE
```sql
SELECT name, salary
FROM Employees
WHERE salary > 100000;
```

> **In real projects:** Behind a search screen: `SELECT … FROM Products WHERE CategoryId = @cat`.

## AND, OR, IN, BETWEEN, LIKE
```sql
SELECT name FROM Employees
WHERE dept_id IN (1, 2)
  AND salary BETWEEN 90000 AND 200000
  AND name LIKE 'A%';          -- starts with A
```

> **In real projects:** Filter panels on shopping sites (brand IN (...), price BETWEEN 500 AND 2000, name LIKE 'iph%') turn into these predicates.

## NULL and IS NULL
NULL means "unknown". `= NULL` is never true — use `IS NULL`.

```sql
SELECT name FROM Employees WHERE email IS NULL;
SELECT name, COALESCE(email, 'no email') AS email FROM Employees;
```

> Remember: `WHERE referee_id <> 2` silently skips NULL rows — add `OR referee_id IS NULL` (LeetCode 584).

> **In real projects:** "Customers without a phone number" needs `IS NULL`; `= NULL` silently returns nothing — a common bug.

## ORDER BY, TOP, OFFSET-FETCH
```sql
SELECT name, salary FROM Employees ORDER BY salary DESC LIMIT 3;   -- SQLite / PostgreSQL
```
```tsql
SELECT TOP 3 name, salary FROM Employees ORDER BY salary DESC;     -- SQL Server
SELECT name FROM Employees ORDER BY id OFFSET 10 ROWS FETCH NEXT 10 ROWS ONLY;  -- paging
```

> **In real projects:** Paging an admin grid: page 3 of orders sorted by newest uses OFFSET 40 ROWS FETCH NEXT 20.

## DISTINCT
```sql
SELECT DISTINCT dept_id FROM Employees;
```

> **In real projects:** Building a dropdown of all cities customers live in.

## CASE expressions
```sql
SELECT name,
       CASE WHEN salary >= 150000 THEN 'Senior'
            WHEN salary >= 100000 THEN 'Mid'
            ELSE 'Junior' END AS band
FROM Employees;
```

> **In real projects:** Turning status codes into labels (1 → 'Pending', 2 → 'Shipped') or price bands for a report.
