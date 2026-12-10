## Why databases are the hard part
Web servers are easy to scale: they're stateless, so you add more. The **database** holds the state, and you can't just copy it ten times without asking "which copy is right?". That's why most system design deep-dives end up here: **which kind of database, how to copy it (replication), how to split it (sharding), and what "consistent" means when there are copies.**

> **Real life:** Adding more cashiers to a supermarket is easy. But there's only one stock register. If every cashier keeps their own copy, two of them can sell the last packet of milk to two customers. Databases at scale are about keeping that register correct while many people use it at once.

> Remember: scale the database in this order: better queries and indexes → caching → read replicas → vertical scaling → sharding (last, because it's the hardest).

## SQL vs NoSQL
**In plain words:**
- **SQL (relational) databases** store data in **tables with fixed columns**, linked by keys, and use SQL to query. They're strong at **consistency** and **complex queries** (joins, reports).
- **NoSQL databases** is an umbrella term for everything else: they usually have **flexible shapes** and are built to **scale out** across many machines easily, often by giving up some join/transaction features.

> **Real life:** SQL is a well-organised office filing cabinet with labelled folders and forms that must be filled in exactly. NoSQL is a set of storage boxes: each box can hold whatever shape of thing you put in, and you can add more boxes easily, but finding "all invoices over ₹10,000 from Pune last March across every box" is harder.

**The main NoSQL families:**

| Type | Stores data as | Examples | Great for |
|---|---|---|---|
| **Key-value** | `key → value` | Redis, DynamoDB | Caches, sessions, counters, carts |
| **Document** | JSON-like documents | MongoDB, Azure Cosmos DB | Product catalogs, user profiles, content where each item's shape varies |
| **Wide-column** | Rows with flexible columns, grouped by partition | Cassandra, HBase | Huge write volumes: time series, events, IoT, messages |
| **Graph** | Nodes and edges | Neo4j, Cosmos DB Gremlin | Relationships: social networks, recommendations, fraud rings |
| **Search** | Inverted text indexes | Elasticsearch, Azure AI Search | Full-text search, filters, autocomplete |

**How to choose:**

| Choose SQL when… | Choose NoSQL when… |
|---|---|
| Data is related (orders ↔ customers ↔ payments) | Data is mostly read/written by one key (a user's cart) |
| You need transactions across rows/tables (money!) | The shape varies a lot between items |
| You need flexible queries and reports | You need massive scale for simple access patterns |
| Data size fits a (large) server: up to several TB | Write volume or data size exceeds one machine |

**QuickBite uses several ("polyglot persistence"):** Azure SQL for orders, payments and customers (transactions, relations); Redis for carts, sessions and cache; Cosmos DB for rider GPS pings (huge write volume, simple lookups); Azure AI Search for "biryani near me".

**ACID vs BASE:**
- **ACID** (typical of SQL): **A**tomic (all or nothing), **C**onsistent (rules always hold), **I**solated (concurrent transactions don't see each other's half-done work), **D**urable (once committed, it survives crashes).
- **BASE** (typical of many NoSQL systems): **B**asically **A**vailable, **S**oft state, **E**ventually consistent: copies may disagree briefly, but they converge.

> **Watch out:** "NoSQL scales, SQL doesn't" is outdated. A single well-indexed SQL Server or PostgreSQL handles tens of thousands of queries per second, and many NoSQL databases now support transactions. Choose by **data shape and access patterns**, not hype.

> Remember: SQL for relations, transactions and flexible queries; NoSQL for simple key-based access at huge scale or flexible shapes.

> **In real projects:** Most .NET business systems run on SQL Server/Azure SQL with EF Core, add Redis for caching, and bring in Cosmos DB, MongoDB or Elasticsearch for specific needs.

## Replication: copies of the database
**In plain words:** **Replication** keeps **copies** of the same data on several database servers. It gives you **more read capacity** (spread reads over the copies) and **safety** (if one server dies, another has the data).

> **Real life:** A teacher (the leader) writes the official notes. Several students (followers) copy them into their notebooks. Anyone can read from any notebook, but changes are only made in the teacher's copy, then everyone updates theirs.

**Leader–follower (primary–replica): the most common setup.**

```text
            writes                         reads
   App ───────────────► Leader (primary) ◄──── (also OK)
                             │ replication log
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
          Follower 1     Follower 2     Follower 3   ◄──── reads (spread across them)
```

- **All writes** go to the leader. The leader sends its changes to the followers.
- **Reads** can go to the followers, multiplying read capacity.
- If the leader dies, a follower is **promoted** to leader (failover).

**Synchronous vs asynchronous replication:**

| | Synchronous | Asynchronous |
|---|---|---|
| The leader confirms a write when… | At least one follower has it too | It's saved on the leader only |
| Write speed | Slower | Faster |
| Data loss if the leader dies | None | The last few changes may be lost |
| Typical use | Same-region high availability | Cross-region copies, read replicas |

**Replication lag.** With async replication, followers are a little behind (milliseconds, sometimes seconds). This causes a classic bug:

> A customer updates their delivery address (write → leader), the page reloads and reads from a follower that hasn't caught up, and the **old address** appears. The customer thinks the update failed.

**Fixes (read-your-own-writes consistency):**
- Read the user's **own** recently changed data from the leader (e.g. for 10 seconds after they write).
- Or track the write's position and only read from followers that have reached it.

**Other setups:**
- **Multi-leader:** several leaders accept writes (e.g. one per region); fast local writes, but **conflicts** must be resolved (last write wins, merge rules).
- **Leaderless:** any node accepts reads and writes, using **quorums** (write to W nodes, read from R nodes, with W + R > N). Used by Cassandra and DynamoDB.

> Remember: leader takes writes, followers serve reads; async replication means followers can lag, so read your own writes from the leader.

> **In real projects:** Azure SQL readable secondaries (`ApplicationIntent=ReadOnly` in the connection string), SQL Server Always On availability groups, PostgreSQL streaming replication, and EF Core apps using a separate read-only `DbContext` for reports.

## Sharding: splitting the data
**In plain words:** **Sharding** (horizontal partitioning) splits **one big table across several databases**, each holding **part of the rows**. Each part is a **shard**. A **shard key** (partition key) decides which shard a row lives on.

Replication copies **all** the data many times (more reads). Sharding splits the data into **pieces** (more writes and more storage). Large systems use both: each shard is itself replicated.

> **Real life:** A library with too many books for one building opens several branches: A–F in branch 1, G–M in branch 2, and so on. Each branch is smaller and faster, but to find "all books by authors who also wrote poetry" you'd have to visit every branch.

**Ways to choose the shard:**

| Strategy | How | Pros | Cons |
|---|---|---|---|
| **Range** | `user_id 1–1M → shard 1, 1M–2M → shard 2` | Range queries are easy | **Hot spots**: all new users land on the last shard |
| **Hash** | `hash(user_id) % N` (better: consistent hashing) | Even spread | Range queries hit all shards; resharding moves data |
| **Geographic / directory** | `country = IN → shard India`; or a lookup table key → shard | Data near users, legal data residency | Uneven sizes; the directory is another component |

**Choosing a good shard key, the most important decision:**
- **High cardinality** (many distinct values) so the data spreads evenly: `user_id`, `restaurant_id`, not `country` or `status`.
- **Matches the most common query**, so most queries hit **one** shard: QuickBite's "my orders" queries filter by `customer_id`, so shard orders by `customer_id`.
- **Avoids hot spots**: a celebrity restaurant with 100× the orders can overload its shard. Fixes: split that key further (`restaurant_id + day`), or give it its own shard.

**What gets harder after sharding:**
- **Cross-shard queries** ("total revenue today") must ask every shard and combine results (scatter-gather), or use a separate analytics store.
- **Cross-shard transactions** are slow and complex (two-phase commit or sagas).
- **Joins** across shards don't work; you **denormalise** (copy needed fields) instead.
- **Resharding** (going from 4 to 8 shards) means moving data while live; consistent hashing reduces how much moves.

> **Watch out:** shard **last**. Indexes, caching, read replicas and a bigger server get you very far; sharding adds permanent complexity to every query.

> Remember: shard key = high cardinality + matches your main query + no hot spots.

> **In real projects:** Cosmos DB and DynamoDB shard automatically by the partition key you choose (choosing it well is still on you); Azure SQL Hyperscale and elastic pools; Instagram and Discord famously sharded PostgreSQL/Cassandra by user or channel id.

## CAP and PACELC
**In plain words:** In a database spread across several machines, the network **will** sometimes break between them (a **partition**). When that happens, you must choose:
- **C — Consistency:** every read returns the latest write (or an error), or
- **A — Availability:** every request gets a (non-error) response, even if it might be stale.

You can't have both **during** a partition. **P** (partition tolerance) isn't optional in a distributed system, so the real choice is **CP or AP**.

> **Real life:** Two bank branches lose their phone line to each other. A customer asks branch A for their balance. **CP choice:** "Sorry, I can't confirm your balance right now" (correct, but unavailable). **AP choice:** "Your balance is ₹5,000", using the last known figure (available, but it might be outdated if they just withdrew money at branch B).

| Choice | During a partition | Good for | Examples |
|---|---|---|---|
| **CP** | Refuse or error rather than return possibly-wrong data | Payments, inventory, bookings | SQL with sync replication, ZooKeeper, etcd, MongoDB (default writes) |
| **AP** | Keep answering, possibly with stale data; fix it later | Likes, feeds, product views, shopping carts | Cassandra, DynamoDB, Cosmos DB (eventual), DNS |

**PACELC adds the normal case.** CAP only talks about failures. PACELC says: **if there's a Partition, choose A or C; Else (normal operation), choose Latency or Consistency.** Even without failures, waiting for every copy to confirm makes writes slower. So:
- **PA/EL** systems (Cassandra, DynamoDB default): available and fast, eventually consistent.
- **PC/EC** systems (traditional SQL with sync replicas): consistent, paying with latency and availability.

**In QuickBite:** payments and "is this item still in stock at checkout" → **consistency** (CP). Restaurant ratings, "1,203 people ordered this today", rider location → **availability and speed** (AP); being slightly out of date is fine.

> Remember: when the network splits, choose correct (CP) or always-answering (AP). PACELC: even when healthy, choose low latency or strong consistency.

## Consistency models
**In plain words:** "Consistency" describes **what a reader is guaranteed to see** after someone writes. From strongest (simplest to reason about, slowest) to weakest (fastest):

| Model | Guarantee | Real-life picture | Use for |
|---|---|---|---|
| **Strong (linearizable)** | Every read sees the latest write, as if there were one copy | A single shared whiteboard | Money, stock, seat booking |
| **Read-your-writes** | **You** always see your own changes (others may lag) | You see your own edit immediately; friends see it a bit later | Profile updates, settings, posts |
| **Monotonic reads** | You never see data go "back in time" | Your feed never shows an older version after a newer one | Feeds, timelines |
| **Causal** | If B was caused by A, everyone sees A before B | Nobody sees a reply before the question | Comments, chat |
| **Eventual** | If writes stop, all copies **eventually** agree | News spreading through a village | Likes, view counts, recommendations |

Cosmos DB exposes five of these as a setting (Strong, Bounded staleness, Session, Consistent prefix, Eventual); **Session** (read-your-writes per user) is its default because it fits most apps.

> **Watch out:** eventual consistency shows up as user-visible bugs ("I updated my address but it shows the old one", "my order shows twice in one list and not in the other"). Decide per feature which guarantee users actually need.

> Remember: strong for money and stock; read-your-writes for things users edit; eventual for counters and feeds.

## Interview answers
**SQL vs NoSQL: how do you choose?**
By data shape and access patterns. SQL fits related data, multi-row transactions and flexible queries, like orders and payments, and scales further than people assume with indexes, caching and replicas. NoSQL fits simple key-based access at very large scale, flexible or nested shapes, or huge write volumes: key-value for caches and sessions, document stores for catalogs, wide-column for events and time series, graph for relationships. Many systems use both.

**Explain the CAP theorem.**
In a distributed data store, when a network partition separates nodes, you must choose between consistency (every read sees the latest write, or gets an error) and availability (every request gets a response, possibly stale). Partition tolerance isn't optional over a network, so systems are effectively CP or AP. Payments and inventory lean CP; feeds, likes and carts lean AP. PACELC adds that even without partitions there's a latency vs consistency trade-off.

**How would you shard a users table?**
Shard by `user_id`, which has high cardinality and matches the most common access pattern (lookups by user), using hash-based or consistent-hash partitioning for an even spread. Keep a lookup (or a hashed index) for other access paths like login by email, denormalise data that queries need together, and avoid cross-shard joins. I'd first check that indexes, caching and read replicas aren't enough, and plan resharding with consistent hashing or a directory service.

**What is replication lag and how do you handle it?**
With asynchronous replication, followers apply the leader's changes slightly later, so a read from a follower can return stale data, for example a user not seeing an update they just made. Handle it by reading a user's own recent writes from the leader (read-your-writes), routing only lag-tolerant reads (reports, lists) to replicas, or waiting until a replica has caught up to the write's position.

**Replication vs sharding?**
Replication copies the same data to several nodes to increase read capacity and survive failures; every node has everything. Sharding splits the data into partitions on different nodes, so each holds a subset, which increases write capacity and storage. Large systems combine them: the data is sharded, and each shard is replicated.
