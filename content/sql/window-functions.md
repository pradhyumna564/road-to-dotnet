## OVER and PARTITION BY
A window function calculates across related rows **without collapsing them**.

```sql
SELECT name, dept_id, salary,
       AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
FROM Employees;
```

## ROW_NUMBER, RANK, DENSE_RANK
```sql
SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk
FROM Employees;
```
For ties at 100: ROW_NUMBER gives 1, 2; RANK gives 1, 1, then 3; DENSE_RANK gives 1, 1, then 2.

## LAG and LEAD
Look at the previous or next row.

```sql
SELECT id, order_date, amount,
       amount - LAG(amount) OVER (ORDER BY order_date) AS change_from_prev
FROM Orders;
```

## Running totals with SUM OVER
```sql
SELECT order_date, amount,
       SUM(amount) OVER (ORDER BY order_date) AS running_total
FROM Orders;
```

## NTILE and frames (ROWS BETWEEN)
```sql
SELECT order_date, amount,
       AVG(amount) OVER (ORDER BY order_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg_3,
       NTILE(4) OVER (ORDER BY amount) AS quartile
FROM Orders;
```

## Top N per group
The most-asked window pattern:

```sql
WITH ranked AS (
  SELECT name, dept_id, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r
  FROM Employees
)
SELECT * FROM ranked WHERE r <= 2;
```

## Interview answers
- **RANK vs DENSE_RANK vs ROW_NUMBER?** ROW_NUMBER is always unique. RANK gives ties the same number and skips the following numbers. DENSE_RANK gives ties the same number without gaps.
- **2nd highest salary, three ways:** `SELECT MAX(salary) FROM Employees WHERE salary < (SELECT MAX(salary) FROM Employees)`; `DENSE_RANK() ... WHERE r = 2`; `SELECT DISTINCT salary ... ORDER BY salary DESC OFFSET 1 ROWS FETCH NEXT 1 ROWS ONLY` (`LIMIT 1 OFFSET 1`).
