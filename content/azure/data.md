## Azure SQL Database tiers
Managed SQL Server: DTU or vCore models; General Purpose, Business Critical, Hyperscale; **serverless** auto-pauses for dev. Point-in-time restore and geo-replication built in.

> **In real projects:** Serverless tier for dev databases that pause when idle; Business Critical for high-traffic production.

## Cosmos DB containers and partition keys
Account → database → **container** → items (JSON). Every item has a **partition key**; queries within one partition are cheap, cross-partition queries cost more. Throughput is measured in **RU/s**.

> **In real projects:** A global app stores user profiles partitioned by userId for single-digit-ms reads anywhere.

## Consistency levels
Strong, Bounded staleness, **Session** (default — you read your own writes), Consistent prefix, Eventual. Stronger = more latency and RU cost.

> **In real projects:** Session consistency gives users their own writes immediately at lower cost than strong consistency.

## EF Core with Cosmos
```csharp
builder.Services.AddDbContext<CatalogDb>(o => o.UseCosmos(conn, databaseName: "catalog"));
modelBuilder.Entity<Product>().ToContainer("products").HasPartitionKey(p => p.CategoryId);
```

> **In real projects:** Teams reuse familiar EF Core patterns for document data.

## Interview answers
- **Choose a Cosmos DB partition key?** High cardinality, evenly spread reads and writes, and present in most queries (so they stay single-partition) — e.g. `tenantId` or `userId`; never a low-cardinality field like `status`.
