## 1NF, 2NF, 3NF, BCNF
- **1NF**: atomic values — no lists in a column, no repeating groups.
- **2NF**: 1NF, and every non-key column depends on the **whole** key (matters for composite keys).
- **3NF**: 2NF, and non-key columns depend **only** on the key, not on other non-key columns.
- **BCNF**: every determinant is a candidate key.

> Remember: "The key, the whole key, and nothing but the key."

Example: `Orders(order_id, customer_id, customer_city)` breaks 3NF — city depends on the customer, not the order. Move it to `Customers`.

## Denormalization trade-offs
Duplicating data (storing `customer_name` on Orders) speeds up reads but risks inconsistency and costs space. Common in reporting tables and read models.

## ER diagrams
Entities (boxes), attributes and relationships with cardinality (1–1, 1–many, many–many). Sketch one before writing CREATE TABLE.

## One-to-many and many-to-many
- One-to-many: a foreign key on the "many" side (`Employees.dept_id`).
- Many-to-many: a **junction table** (`EmployeeProjects(emp_id, project_id)`).

```sql
SELECT e.name, p.name AS project
FROM EmployeeProjects ep
JOIN Employees e ON e.id = ep.emp_id
JOIN Projects p ON p.id = ep.project_id;
```

## Interview answers
- **1NF, 2NF, 3NF?** 1NF: atomic columns. 2NF: no partial dependency on part of a composite key. 3NF: no transitive dependency (non-key → non-key).
- **When denormalize?** For read-heavy workloads (reports, dashboards, caches) where joins are too slow and some redundancy is acceptable and kept in sync.
