## Views
A saved query you can select from like a table.

```sql
CREATE VIEW EmployeeDirectory AS
SELECT e.name, e.email, d.name AS department
FROM Employees e LEFT JOIN Departments d ON d.id = e.dept_id;

SELECT * FROM EmployeeDirectory;
```

> **In real projects:** A `vw_ActiveCustomers` view gives the reporting team a stable, simple shape while the underlying tables evolve.

## Stored procedures with parameters
```tsql
CREATE PROCEDURE GetEmployeesByDept @DeptId INT
AS
BEGIN
  SET NOCOUNT ON;
  SELECT name, salary FROM Employees WHERE dept_id = @DeptId;
END;
GO
EXEC GetEmployeesByDept @DeptId = 1;
```

> **In real projects:** Banks and legacy enterprise apps often expose data only through stored procedures for security and auditing.

## Scalar and table-valued functions
```tsql
CREATE FUNCTION dbo.AnnualToMonthly(@salary INT) RETURNS DECIMAL(12,2)
AS BEGIN RETURN @salary / 12.0; END;

CREATE FUNCTION dbo.EmployeesIn(@DeptId INT) RETURNS TABLE
AS RETURN SELECT * FROM Employees WHERE dept_id = @DeptId;
```

> **In real projects:** An inline table-valued function returns "orders for a tenant" and can be joined like a table.

## Triggers
Code that runs automatically on INSERT/UPDATE/DELETE — e.g. writing an audit row.

```tsql
CREATE TRIGGER trg_SalaryAudit ON Employees AFTER UPDATE
AS INSERT INTO SalaryAudit(emp_id, old_salary, new_salary, changed_at)
   SELECT d.id, d.salary, i.salary, SYSUTCDATETIME() FROM deleted d JOIN inserted i ON i.id = d.id;
```

> **In real projects:** Writing an audit row whenever a salary changes — though many teams now prefer doing this in the application or with temporal tables.

## Procedure vs function
| | Procedure | Function |
|---|---|---|
| Returns | result sets, output params | a value or a table |
| Use in SELECT | no | yes |
| Can modify data | yes | no |
| Transactions / TRY-CATCH | yes | no |

> **In real projects:** Functions are used inside SELECTs for calculations; procedures run multi-step business operations with transactions.

## Interview answers
- **Stored procedure vs function?** Procedures perform actions, can change data and return result sets; called with EXEC. Functions return a value/table, can't change data, and can be used inside queries.
- **When are triggers bad?** They hide logic, run on every row change (slowing writes), make debugging hard and can cascade. Prefer explicit application logic; use triggers for auditing only.
