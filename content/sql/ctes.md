## WITH clause
A **CTE** (common table expression) names a subquery so the main query reads top to bottom.

```sql
WITH dept_pay AS (
  SELECT dept_id, SUM(salary) AS payroll FROM Employees GROUP BY dept_id
)
SELECT d.name, p.payroll
FROM dept_pay p JOIN Departments d ON d.id = p.dept_id
ORDER BY p.payroll DESC;
```

> **In real projects:** Long reporting queries become readable steps (filter orders → total per customer → rank) that a teammate can review.

## Multiple CTEs
```sql
WITH totals AS (SELECT customer_id, SUM(amount) AS spent FROM Orders GROUP BY customer_id),
     big AS (SELECT * FROM totals WHERE spent > 20000)
SELECT c.name, b.spent FROM big b JOIN Customers c ON c.id = b.customer_id;
```

> **In real projects:** Monthly finance reports often chain 3–4 CTEs: raw transactions, refunds, net revenue, comparison with last month.

## Recursive CTE for org charts
An anchor query plus a recursive part that joins back to the CTE.

```sql
WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS level FROM Employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.level + 1
  FROM Employees e JOIN chain c ON e.manager_id = c.id
)
SELECT level, name FROM chain ORDER BY level, name;
```
In SQL Server, drop the word `RECURSIVE` — just `WITH chain AS (...)`.

> **In real projects:** HR apps show "everyone under this manager", and shops show category breadcrumbs (Electronics › Phones › Android).

## CTE vs temp table vs table variable
- **CTE**: exists only for one statement; not stored; great for readability.
- **#Temp table**: stored in tempdb, can be indexed, reused across statements, has statistics.
- **@Table variable**: lighter, scoped to the batch, few statistics — fine for small row counts.

> **In real projects:** In a nightly job that reuses an intermediate result several times, a temp table with an index is usually faster than repeating a CTE.

## Interview answers
- **CTE vs temp table?** A CTE is a named query used once in a single statement. A temp table physically stores rows, can be indexed and reused, which helps with large or repeatedly used intermediate results.
- **Print an employee hierarchy?** A recursive CTE: anchor on the top manager (`manager_id IS NULL`), then repeatedly join employees whose `manager_id` matches the previous level.
