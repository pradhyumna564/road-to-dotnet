## SQL vs NoSQL
**SQL**: fixed schema, joins, ACID transactions — orders, payments, most business data. **NoSQL**: document (Cosmos DB, MongoDB), key-value (Redis), wide-column (Cassandra), graph — flexible schema and easy horizontal scale, weaker joins.

## Replication (leader-follower)
Writes go to the leader; followers copy its log and serve reads. Improves read scale and availability; followers may lag (eventual consistency for reads).

## Sharding and partition keys
Split data across databases by a **partition key** (e.g. `tenant_id`, `user_id`). A good key spreads load evenly and keeps related data together. Avoid hot partitions (e.g. by date — today's shard takes every write).

## CAP and PACELC
**CAP**: during a network **P**artition you must choose **C**onsistency or **A**vailability. **PACELC** adds: **E**lse (no partition), choose **L**atency or **C**onsistency.

## Consistency models
Strong → bounded staleness → session (read your own writes) → consistent prefix → eventual. Cosmos DB lets you pick one of these five.

## Interview answers
- **CAP theorem?** In a distributed system that hits a network partition, you can either stay consistent (reject some requests) or stay available (possibly return stale data) — not both.
- **Shard a users table?** Hash of `user_id` (even spread), using consistent hashing to make resharding easy. Keep each user's data on one shard and route with a lookup or hash. Avoid sharding by name or signup date (hot spots).
