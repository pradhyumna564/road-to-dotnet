## The idea

A join puts rows from two tables side by side when a condition (usually `foreign key = primary key`) is true. The **join type** decides what happens to rows that *don't* find a partner.

Every example below runs in the playground on this page — press **Try it** on any code block.

> Remember: pick the join by asking "which side must I never lose rows from?"

> **In real projects:** Normalised data lives in many tables; every screen showing "order with customer name and product titles" is a join.

## INNER JOIN

Keeps only rows that match on both sides. Unmatched rows from either table disappear.

```sql
SELECT e.name, d.name AS department
FROM Employees e
INNER JOIN Departments d ON e.dept_id = d.id;
```

Ravi has no department and Research has no employees, so neither shows up. `JOIN` on its own means `INNER JOIN`.

> Remember: INNER = intersection.

> **In real projects:** An invoice page joins Orders, Customers and OrderLines — only orders that really have a customer appear.

## LEFT JOIN

Keeps **every** row from the left table. Where there's no match, the right table's columns come back as `NULL`.

```sql
SELECT e.name, d.name AS department
FROM Employees e
LEFT JOIN Departments d ON e.dept_id = d.id;
```

Ravi now appears with `department = NULL`. This is the join you'll use most after INNER.

> Remember: LEFT = all of the left + matches from the right.

> **In real projects:** "All customers and their order count, including those with zero" for a marketing re-engagement email.

## RIGHT JOIN

The mirror image: keeps every row from the right table.

```sql
SELECT e.name, d.name AS department
FROM Employees e
RIGHT JOIN Departments d ON e.dept_id = d.id;
```

Research appears with `name = NULL`. In practice, people swap the table order and use LEFT JOIN — it reads more naturally.

> **In real projects:** Rare in real code; most teams rewrite it as a LEFT JOIN with the tables swapped for readability.

## FULL OUTER JOIN

Keeps everything from both sides: matches, unmatched left rows and unmatched right rows.

```sql
SELECT e.name, d.name AS department
FROM Employees e
FULL OUTER JOIN Departments d ON e.dept_id = d.id;
```

Both Ravi (no department) and Research (no employees) appear. Handy for reconciling two lists.

> **In real projects:** Reconciling two systems: rows in the bank statement but not in our ledger, and vice versa.

## Anti-join: rows with no match

"Find customers who never ordered" is one of the most asked SQL questions. LEFT JOIN, then keep the rows where the right side is `NULL`.

```sql
SELECT c.name
FROM Customers c
LEFT JOIN Orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

The same thing with `NOT EXISTS` — often clearer, and just as fast in SQL Server:

```sql
SELECT c.name
FROM Customers c
WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.customer_id = c.id);
```

> Remember: filter on the right table's **primary key** being NULL, not on a column that can be NULL anyway.

> **In real projects:** "Products never ordered" for a clearance sale, or "users who never logged in" for clean-up.

## CROSS JOIN

Every row paired with every row — no `ON` clause. 10 employees × 5 projects = 50 rows.

```sql
SELECT e.name, p.name AS project
FROM Employees e
CROSS JOIN Projects p;
```

Useful for generating all combinations, then LEFT JOINing real data onto them (LeetCode 1280 *Students and Examinations* works exactly like this).

> **In real projects:** Generating every size × colour combination when creating product variants, or a calendar × store grid for reports.

## SELF JOIN

A table joined to itself, using two aliases. Classic use: employees and their managers.

```sql
SELECT e.name AS employee, m.name AS manager
FROM Employees e
LEFT JOIN Employees m ON e.manager_id = m.id;
```

Use LEFT so the CEO (no manager) still shows up. Compare columns across the two copies to answer questions like "who earns more than their manager?":

```sql
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM Employees e
JOIN Employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;
```

> **In real projects:** Employee → manager names on an org page, or "customers referred by other customers".

## Joining three or more tables

Chain joins one at a time. Each `ON` connects the new table to one you already have.

```sql
SELECT e.name, p.name AS project, ep.role, d.name AS department
FROM Employees e
JOIN EmployeeProjects ep ON ep.emp_id = e.id
JOIN Projects p ON p.id = ep.project_id
LEFT JOIN Departments d ON d.id = e.dept_id
ORDER BY e.name;
```

> Remember: once you LEFT JOIN, an INNER JOIN *after* it on that table can silently remove the rows you kept. Keep the chain LEFT, or move the condition into the `ON`.

> **In real projects:** A typical order-details API joins Orders → OrderLines → Products → Categories in one query.

## ON vs WHERE with LEFT JOIN

A filter in `ON` decides what counts as a match. A filter in `WHERE` runs after the join and can throw away the NULL rows a LEFT JOIN gave you.

```sql
-- Every customer, with only their delivered orders (others get NULL)
SELECT c.name, o.id AS order_id
FROM Customers c
LEFT JOIN Orders o ON o.customer_id = c.id AND o.status = 'Delivered';
```

```sql
-- Turns into an INNER JOIN: customers without delivered orders disappear
SELECT c.name, o.id AS order_id
FROM Customers c
LEFT JOIN Orders o ON o.customer_id = c.id
WHERE o.status = 'Delivered';
```

> **In real projects:** A classic production bug: a filter on the right table placed in WHERE silently turns a LEFT JOIN into an INNER JOIN and hides customers.

## SQL Server notes

- Everything above is standard SQL and works the same in SQL Server.
- SQL Server also has `CROSS APPLY` / `OUTER APPLY` — joins to a subquery or function that runs once per row (e.g. "top 2 orders per customer"). They're not in SQLite, so the playground can't run them.

> **In real projects:** Reading the execution plan (Hash Match vs Nested Loops) explains why a join is slow before adding indexes.

## Interview answers

- **INNER vs LEFT JOIN?** INNER returns only matching rows. LEFT returns every row from the left table, with NULLs where the right side has no match.
- **How do you find rows in A with no match in B?** `LEFT JOIN B ... WHERE B.id IS NULL`, or `WHERE NOT EXISTS (SELECT 1 FROM B WHERE ...)`.
- **What does a CROSS JOIN return?** The Cartesian product: every row of A paired with every row of B (rows A × rows B).
