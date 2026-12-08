## SELECT, FROM, WHERE
```sql
SELECT name, salary
FROM Employees
WHERE salary > 100000;
```

## AND, OR, IN, BETWEEN, LIKE
```sql
SELECT name FROM Employees
WHERE dept_id IN (1, 2)
  AND salary BETWEEN 90000 AND 200000
  AND name LIKE 'A%';          -- starts with A
```

## NULL and IS NULL
NULL means "unknown". `= NULL` is never true — use `IS NULL`.

```sql
SELECT name FROM Employees WHERE email IS NULL;
SELECT name, COALESCE(email, 'no email') AS email FROM Employees;
```

> Remember: `WHERE referee_id <> 2` silently skips NULL rows — add `OR referee_id IS NULL` (LeetCode 584).

## ORDER BY, TOP, OFFSET-FETCH
```sql
SELECT name, salary FROM Employees ORDER BY salary DESC LIMIT 3;   -- SQLite / PostgreSQL
```
```tsql
SELECT TOP 3 name, salary FROM Employees ORDER BY salary DESC;     -- SQL Server
SELECT name FROM Employees ORDER BY id OFFSET 10 ROWS FETCH NEXT 10 ROWS ONLY;  -- paging
```

## DISTINCT
```sql
SELECT DISTINCT dept_id FROM Employees;
```

## CASE expressions
```sql
SELECT name,
       CASE WHEN salary >= 150000 THEN 'Senior'
            WHEN salary >= 100000 THEN 'Mid'
            ELSE 'Junior' END AS band
FROM Employees;
```
