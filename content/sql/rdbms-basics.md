## Tables, rows, columns
A **table** stores one kind of thing (Employees). Each **row** is one record (Asha), and each **column** is one attribute (salary). Every SQL example on these pages runs against the practice tables — press **Try it**.

```sql
SELECT * FROM Departments;
```

## Primary, foreign, unique, composite keys
- **Primary key**: uniquely identifies a row; not null (`Employees.id`).
- **Foreign key**: a column pointing to another table's primary key (`Employees.dept_id → Departments.id`).
- **Unique key**: no duplicates allowed, but it isn't the row's identity (e.g. `email`).
- **Composite key**: a key made of several columns (`EmployeeProjects(emp_id, project_id)`).

```tsql
CREATE TABLE Employees (
  id INT IDENTITY PRIMARY KEY,
  email NVARCHAR(200) UNIQUE,
  dept_id INT REFERENCES Departments(id)
);
```

## Data types in SQL Server
`INT`, `BIGINT`, `DECIMAL(18,2)` (money), `NVARCHAR(n)` (Unicode text), `VARCHAR(n)`, `BIT` (bool), `DATE`, `DATETIME2`, `UNIQUEIDENTIFIER` (GUID). Pick the smallest type that fits.

## SQL Server vs SQLite vs PostgreSQL
All speak standard SQL. SQL Server (T-SQL) adds `TOP`, `IDENTITY`, `GETDATE()`, `STRING_AGG`; PostgreSQL uses `LIMIT`, `SERIAL`, `NOW()`; SQLite (the playground) is a tiny file-based engine with `LIMIT` and loose typing.

## SSMS / Azure Data Studio
**SSMS** is the full SQL Server tool on Windows. **Azure Data Studio** / the VS Code mssql extension are lighter, cross-platform editors. Use either to run queries and view execution plans.

## Interview answers
- **Primary key vs unique key?** Both forbid duplicates. A table has one primary key, which can't be NULL and is (by default) the clustered index; it can have many unique keys, which allow one NULL in SQL Server.
- **What is a foreign key?** A constraint that a column's value must exist in another table's primary key — it keeps relationships valid.
