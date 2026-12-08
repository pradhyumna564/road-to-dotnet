## Azure SQL Database tiers
Managed SQL Server: DTU or vCore models; General Purpose, Business Critical, Hyperscale; **serverless** auto-pauses for dev. Point-in-time restore and geo-replication built in.

## Cosmos DB containers and partition keys
Account → database → **container** → items (JSON). Every item has a **partition key**; queries within one partition are cheap, cross-partition queries cost more. Throughput is measured in **RU/s**.

## Consistency levels
Strong, Bounded staleness, **Session** (default — you read your own writes), Consistent prefix, Eventual. Stronger = more latency and RU cost.

## EF Core with Cosmos
```csharp
builder.Services.AddDbContext<CatalogDb>(o => o.UseCosmos(conn, databaseName: "catalog"));
modelBuilder.Entity<Product>().ToContainer("products").HasPartitionKey(p => p.CategoryId);
```

## Interview answers
- **Choose a Cosmos DB partition key?** High cardinality, evenly spread reads and writes, and present in most queries (so they stay single-partition) — e.g. `tenantId` or `userId`; never a low-cardinality field like `status`.
