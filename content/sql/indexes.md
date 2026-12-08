## Clustered vs non-clustered
- **Clustered**: the table's rows are physically stored in this order. Only one per table (usually the primary key).
- **Non-clustered**: a separate structure with the key plus a pointer to the row. Many allowed.

```tsql
CREATE NONCLUSTERED INDEX IX_Employees_DeptId ON Employees(dept_id);
```

## B-tree basics
Indexes are balanced trees: finding a value takes O(log n) page reads instead of scanning every row.

## Covering indexes and INCLUDE
If the index contains every column the query needs, SQL Server never touches the table (no "key lookup").

```tsql
CREATE INDEX IX_Orders_Customer ON Orders(customer_id) INCLUDE (amount, status);
```

## Composite index column order
An index on `(dept_id, salary)` helps `WHERE dept_id = 1 AND salary > 100000` and `WHERE dept_id = 1`, but **not** `WHERE salary > 100000` alone. Put equality columns first, range columns last.

## When indexes hurt
Every INSERT/UPDATE/DELETE must update every index. Too many indexes slow writes and waste space; columns with few distinct values (e.g. `is_active`) rarely benefit.

```sql
CREATE INDEX ix_emp_dept ON Employees(dept_id);
EXPLAIN QUERY PLAN SELECT * FROM Employees WHERE dept_id = 1;   -- SQLite shows the index being used
```

## Interview answers
- **Clustered vs non-clustered?** Clustered defines the physical row order (one per table). Non-clustered is a separate lookup structure pointing to rows (many per table).
- **Why might a query ignore an index?** Non-SARGable predicates (`WHERE YEAR(hire_date) = 2024`, functions on the column, leading `%` in LIKE), implicit type conversion, low selectivity, or stale statistics.
