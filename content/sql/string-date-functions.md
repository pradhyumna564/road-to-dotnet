## CONCAT, SUBSTRING, LEN, UPPER, TRIM
```sql
SELECT name || ' <' || COALESCE(email, '-') || '>' AS contact,   -- SQLite concatenation
       UPPER(SUBSTR(name, 1, 1)) || LOWER(SUBSTR(name, 2)) AS fixed_name,
       LENGTH(name) AS len
FROM Employees;
```
```tsql
SELECT CONCAT(name, ' <', email, '>'), LEN(name), UPPER(LEFT(name, 1)) + LOWER(SUBSTRING(name, 2, 100)), TRIM(name)
FROM Employees;
```

> **In real projects:** Cleaning imported data: trimming spaces from emails before matching them to existing users.

## LIKE patterns and regex-ish matching
`%` = any number of characters, `_` = exactly one. SQL Server also supports character sets: `LIKE '[A-C]%'`.

```sql
SELECT name, email FROM Employees WHERE email LIKE '%@corp.dev';
```

> **In real projects:** Finding all phone numbers that start with +91 or product codes like 'SKU-___-X'.

## STRING_AGG
Join a group's values into one string.

```sql
SELECT dept_id, GROUP_CONCAT(name, ', ') AS people FROM Employees GROUP BY dept_id;   -- SQLite
```
```tsql
SELECT dept_id, STRING_AGG(name, ', ') WITHIN GROUP (ORDER BY name) AS people
FROM Employees GROUP BY dept_id;                                                       -- SQL Server
```

> **In real projects:** Showing "Tags: c#, sql, azure" on one row per article instead of one row per tag.

## GETDATE, DATEADD, DATEDIFF, FORMAT
```tsql
SELECT GETDATE(), DATEADD(DAY, 30, hire_date), DATEDIFF(YEAR, hire_date, GETDATE()), FORMAT(hire_date, 'dd-MMM-yyyy')
FROM Employees;
```
```sql
SELECT name, hire_date, DATE(hire_date, '+30 days') AS plus_30,
       CAST(JULIANDAY('now') - JULIANDAY(hire_date) AS INTEGER) AS days_employed
FROM Employees;  -- SQLite equivalents
```

> **In real projects:** "Orders in the last 7 days", "days since last login", subscription expiry dates.

## CAST and CONVERT
```sql
SELECT CAST(salary AS REAL) / 12 AS monthly FROM Employees;
```
```tsql
SELECT CONVERT(VARCHAR(10), hire_date, 103) FROM Employees;  -- dd/mm/yyyy
```

> **In real projects:** Importing CSV files where dates and numbers arrive as text and must be converted safely.
