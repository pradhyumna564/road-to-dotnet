## COUNT, SUM, AVG, MIN, MAX
```sql
SELECT COUNT(*) AS people, SUM(salary) AS payroll, AVG(salary) AS avg_salary,
       MIN(hire_date) AS first_hire, MAX(salary) AS top_salary
FROM Employees;
```

> **In real projects:** Admin dashboard tiles — orders today, revenue this month, average basket value — are single aggregate queries.

## GROUP BY
One output row per group. Every selected column must be grouped or aggregated.

```sql
SELECT dept_id, COUNT(*) AS headcount, AVG(salary) AS avg_salary
FROM Employees
GROUP BY dept_id;
```

> **In real projects:** "Sales per city" or "tickets per support agent" reports are GROUP BY queries behind every chart.

## HAVING vs WHERE
`WHERE` filters rows **before** grouping; `HAVING` filters groups **after**.

```sql
SELECT dept_id, COUNT(*) AS headcount
FROM Employees
WHERE salary > 80000
GROUP BY dept_id
HAVING COUNT(*) >= 3;
```

> **In real projects:** Fraud checks such as "customers with more than 5 failed payments in an hour" filter groups with HAVING.

## COUNT(*) vs COUNT(col)
`COUNT(*)` counts rows; `COUNT(email)` counts non-NULL emails; `COUNT(DISTINCT dept_id)` counts unique values.

```sql
SELECT COUNT(*), COUNT(email), COUNT(DISTINCT dept_id) FROM Employees;
```

> **In real projects:** Data-quality checks: COUNT(*) vs COUNT(email) instantly shows how many customers have no email on file.

## Conditional aggregation with CASE
Pivot rows into columns in one pass.

```sql
SELECT customer_id,
       SUM(CASE WHEN status = 'Delivered' THEN amount ELSE 0 END) AS delivered,
       SUM(CASE WHEN status <> 'Delivered' THEN 1 ELSE 0 END)     AS not_delivered_count
FROM Orders
GROUP BY customer_id;
```

> **In real projects:** One query builds a status pivot (pending / shipped / delivered per day) instead of three separate queries.

## Interview answers
- **WHERE vs HAVING?** WHERE filters individual rows before GROUP BY and can't use aggregates. HAVING filters groups after aggregation.
- **Order of execution?** FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → TOP/LIMIT. That's why a SELECT alias can't be used in WHERE but can in ORDER BY.
