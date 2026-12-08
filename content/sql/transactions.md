## ACID
- **Atomicity**: all or nothing.
- **Consistency**: constraints hold before and after.
- **Isolation**: concurrent transactions don't see each other's half-done work.
- **Durability**: once committed, it survives a crash.

> **In real projects:** A bank transfer must debit one account and credit the other together — or not at all.

## BEGIN, COMMIT, ROLLBACK
```sql
BEGIN TRANSACTION;
UPDATE Employees SET salary = salary - 10000 WHERE id = 1;
UPDATE Employees SET salary = salary + 10000 WHERE id = 4;
COMMIT;
SELECT id, name, salary FROM Employees WHERE id IN (1, 4);
```
```tsql
BEGIN TRY
  BEGIN TRAN;
  -- statements
  COMMIT;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK;
  THROW;
END CATCH
```

> **In real projects:** Placing an order inserts the order, its lines and reduces stock; if stock is short, everything rolls back.

## Isolation levels
READ UNCOMMITTED → READ COMMITTED (SQL Server default) → REPEATABLE READ → SERIALIZABLE, plus SNAPSHOT (row versioning).

> **In real projects:** Reports run under SNAPSHOT isolation so they don't block checkouts that are writing at the same time.

## Dirty, non-repeatable, phantom reads
| Problem | Meaning | Prevented from |
|---|---|---|
| Dirty read | reading uncommitted changes | READ COMMITTED |
| Non-repeatable read | same row returns different values | REPEATABLE READ |
| Phantom read | re-running a query returns new rows | SERIALIZABLE / SNAPSHOT |

> **In real projects:** A dashboard showing an uncommitted (later rolled back) payment is a dirty read — users see money that never existed.

## Locks and deadlocks
Shared locks for reads, exclusive locks for writes. A **deadlock** is two transactions waiting on each other's locks — SQL Server kills one (error 1205). Prevent by accessing tables in the same order and keeping transactions short.

> **In real projects:** Two jobs updating the same tables in opposite order deadlock at peak hours; fixing the access order fixes it.

## Optimistic vs pessimistic concurrency
- **Pessimistic**: lock the row while editing.
- **Optimistic**: don't lock; check a `rowversion` column on update and fail if someone else changed it. EF Core supports this with `[Timestamp]`.

> **In real projects:** Two support agents editing the same ticket: a rowversion column makes the second save fail instead of silently overwriting.

## Interview answers
- **Explain ACID** — atomic (all or nothing), consistent (rules hold), isolated (no interference), durable (committed data survives).
- **Which level prevents phantoms?** SERIALIZABLE (or SNAPSHOT via row versioning).
