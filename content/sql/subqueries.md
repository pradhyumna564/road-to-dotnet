## Scalar subqueries
Returns a single value, usable anywhere a value fits.

```sql
SELECT name, salary
FROM Employees
WHERE salary > (SELECT AVG(salary) FROM Employees);
```

> **In real projects:** Showing each product with the category's average price next to it.

## IN and EXISTS
```sql
SELECT name FROM Customers WHERE id IN (SELECT customer_id FROM Orders);
SELECT name FROM Customers c WHERE EXISTS (SELECT 1 FROM Orders o WHERE o.customer_id = c.id);
```

> **In real projects:** "Customers who ordered in the last 30 days" for a loyalty campaign.

## Correlated subqueries
The inner query refers to the outer row, so it conceptually runs once per row.

```sql
-- Employees who earn the most in their department
SELECT name, dept_id, salary
FROM Employees e
WHERE salary = (SELECT MAX(salary) FROM Employees x WHERE x.dept_id = e.dept_id);
```

> **In real projects:** "Employees paid above their department average" in an HR pay-equity report.

## Derived tables
A subquery in FROM acts like a temporary table.

```sql
SELECT d.name, t.avg_salary
FROM (SELECT dept_id, AVG(salary) AS avg_salary FROM Employees GROUP BY dept_id) t
JOIN Departments d ON d.id = t.dept_id;
```

> **In real projects:** Pre-aggregating order totals per customer, then joining to customer details.

## EXISTS vs IN vs JOIN
- `EXISTS` stops at the first match and handles NULLs safely.
- `NOT IN` returns **nothing** if the subquery contains a NULL — prefer `NOT EXISTS`.
- A JOIN can duplicate rows when there are many matches; EXISTS never does.

```sql
-- Returns no rows because Employees.dept_id contains a NULL!
SELECT name FROM Departments WHERE id NOT IN (SELECT dept_id FROM Employees);
```

> **In real projects:** Choosing NOT EXISTS over NOT IN avoids the surprise where one NULL makes NOT IN return no rows.

## Interview answers
- **Correlated vs non-correlated?** A non-correlated subquery runs once on its own; a correlated one references the outer query and is evaluated per outer row.
- **EXISTS vs IN?** Similar results for positive checks; EXISTS short-circuits and is NULL-safe. For negative checks, use NOT EXISTS — NOT IN breaks with NULLs.
