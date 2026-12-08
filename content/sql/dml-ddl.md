## CREATE, ALTER, DROP
```sql
CREATE TABLE Skills (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
ALTER TABLE Skills ADD COLUMN category TEXT;
DROP TABLE Skills;
```

## INSERT, UPDATE, DELETE, MERGE
```sql
INSERT INTO Departments (id, name, location) VALUES (5, 'Finance', 'Delhi');
UPDATE Employees SET salary = salary * 1.10 WHERE dept_id = 1;
DELETE FROM Orders WHERE status = 'Cancelled';
SELECT * FROM Orders;
```
`MERGE` (SQL Server) does insert-or-update in one statement:

```tsql
MERGE Products AS t
USING StagingProducts AS s ON t.sku = s.sku
WHEN MATCHED THEN UPDATE SET t.price = s.price
WHEN NOT MATCHED THEN INSERT (sku, price) VALUES (s.sku, s.price);
```

## TRUNCATE vs DELETE
`DELETE` removes rows one by one, can have WHERE, fires triggers. `TRUNCATE` removes all rows instantly, resets IDENTITY, can't have WHERE.

## CHECK, DEFAULT, UNIQUE constraints
```tsql
CREATE TABLE Products (
  id INT IDENTITY PRIMARY KEY,
  sku NVARCHAR(20) NOT NULL UNIQUE,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
```

## Identity and sequences
`IDENTITY(1,1)` auto-numbers a column. `SEQUENCE` is a standalone number generator that several tables can share. Get the new id with `SCOPE_IDENTITY()` or `OUTPUT inserted.id`.

## Interview answers
- **DELETE vs TRUNCATE vs DROP?** DELETE removes selected rows (logged per row, rollback-able, triggers fire). TRUNCATE removes all rows fast and resets identity. DROP removes the table itself.
