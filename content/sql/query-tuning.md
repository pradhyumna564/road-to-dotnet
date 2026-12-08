## Execution plans
The plan shows how SQL Server runs a query: which indexes, which join algorithms (nested loops, hash, merge), and estimated vs actual rows. In SSMS: *Include Actual Execution Plan* (Ctrl+M). Read right to left; look for the fattest arrows and highest-cost operators.

## Index seek vs scan
- **Seek**: jumps straight to matching rows via the B-tree — good.
- **Scan**: reads the whole index/table — fine for small tables, a red flag for big ones.

## SARGable predicates
"Search-ARGument-able" = the index can be used.

```tsql
-- ✘ function on the column → scan
WHERE YEAR(hire_date) = 2024
-- ✔ range on the raw column → seek
WHERE hire_date >= '2024-01-01' AND hire_date < '2025-01-01'
```
Also avoid leading wildcards (`LIKE '%son'`) and mismatched types (`NVARCHAR` column vs `VARCHAR` parameter).

## Statistics
SQL Server estimates row counts from statistics (histograms). Stale stats → bad estimates → bad plans. `UPDATE STATISTICS Orders;`

## N+1 queries from the app side
Loading 100 orders, then running 1 extra query per order for its customer = 101 round trips. Fix with a JOIN, or EF Core `.Include(o => o.Customer)`, or a projection.

```csharp
var orders = await db.Orders.Include(o => o.Customer).ToListAsync();   // 1 query instead of N+1
```

## Interview answers
- **A query got slow — how do you investigate?** Reproduce with actual parameters; check the actual execution plan for scans, key lookups and bad row estimates; check missing/unused indexes and statistics; look for non-SARGable predicates and parameter sniffing; check blocking (`sp_who2`) and waits; fix, then measure again.
