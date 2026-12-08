## Clustered vs non-clustered
- **Clustered**: the table's rows are physically stored in this order. Only one per table (usually the primary key).
- **Non-clustered**: a separate structure with the key plus a pointer to the row. Many allowed.

```tsql
CREATE NONCLUSTERED INDEX IX_Employees_DeptId ON Employees(dept_id);
```

> **In real projects:** An Orders table clustered on OrderId with a non-clustered index on CustomerId makes "my orders" pages instant.

## B-tree basics
Indexes are balanced trees: finding a value takes O(log n) page reads instead of scanning every row.

> **In real projects:** Looking up one customer among 50 million rows takes about 4 page reads with an index instead of scanning the whole table.

## Covering indexes and INCLUDE
If the index contains every column the query needs, SQL Server never touches the table (no "key lookup").

```tsql
CREATE INDEX IX_Orders_Customer ON Orders(customer_id) INCLUDE (amount, status);
```

> **In real projects:** A hot API endpoint that reads only status and total can be served entirely from an index — no table lookups.

## Composite index column order
An index on `(dept_id, salary)` helps `WHERE dept_id = 1 AND salary > 100000` and `WHERE dept_id = 1`, but **not** `WHERE salary > 100000` alone. Put equality columns first, range columns last.

> **In real projects:** An index on (TenantId, CreatedAt) serves "this tenant's recent records", the most common query in multi-tenant SaaS.

## When indexes hurt
Every INSERT/UPDATE/DELETE must update every index. Too many indexes slow writes and waste space; columns with few distinct values (e.g. `is_active`) rarely benefit.

```sql
CREATE INDEX ix_emp_dept ON Employees(dept_id);
EXPLAIN QUERY PLAN SELECT * FROM Employees WHERE dept_id = 1;   -- SQLite shows the index being used
```

> **In real projects:** A logging table with 10 indexes slows every insert; write-heavy tables keep only the indexes queries actually need.

## Interview answers
- **Clustered vs non-clustered?** Clustered defines the physical row order (one per table). Non-clustered is a separate lookup structure pointing to rows (many per table).
- **Why might a query ignore an index?** Non-SARGable predicates (`WHERE YEAR(hire_date) = 2024`, functions on the column, leading `%` in LIKE), implicit type conversion, low selectivity, or stale statistics.
