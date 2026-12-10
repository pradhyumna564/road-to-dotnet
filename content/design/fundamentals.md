## What is system design?
**System design** is planning how a whole software system is put together so it keeps working when lots of people use it: which servers, databases, caches and queues you need, how they talk to each other, and what happens when one of them breaks.

> **Real life:** Building a small café vs a chain of 500 restaurants. For one café you just cook. For 500 you must plan central kitchens, delivery trucks, what happens when one kitchen floods, and how to handle the Friday-night rush. The food is the same; the **planning** is what changes. System design is that planning for software.

There are two levels:

| | High-level design (HLD) | Low-level design (LLD) |
|---|---|---|
| Zoom level | The whole system: boxes and arrows | Inside one service: classes and methods |
| You decide | Services, databases, caches, queues, how data flows | Classes, interfaces, design patterns |
| Example question | "Design WhatsApp" | "Design a parking lot's classes" |
| Lessons | Most of this track | Design patterns + LLD practice |

Most system design ideas boil down to a few questions you'll see again and again in this track:
- **Speed:** how fast does one request finish? (latency)
- **Capacity:** how many requests can we handle per second? (throughput)
- **Growth:** what do we do when users grow 10×? (scaling)
- **Failure:** what happens when a server dies? (availability)
- **Correctness:** does everyone see the right data? (consistency)

Examples use **QuickBite**, the food-delivery app from the design-pattern lessons, so you can see each idea in one familiar product.

> Remember: system design is about **trade-offs**. There's no perfect design, only one that fits the requirements. Saying "it depends, and here's on what" is the right instinct.

## Latency vs throughput
**In plain words:**
- **Latency** = how long **one** request takes (milliseconds).
- **Throughput** = how **many** requests the system finishes per second (requests/sec, often called RPS or QPS).

> **Real life:** A highway. **Latency** is how long it takes *one car* to drive from city A to city B. **Throughput** is how many cars *per hour* reach city B. Adding lanes increases throughput (more cars per hour) but doesn't make any single car faster. Raising the speed limit lowers latency.

They're related but not the same. You can have:
- **Low latency, low throughput:** a single, very fast server that can only handle 100 requests/sec.
- **High latency, high throughput:** a batch job that processes 1 million records per minute, but each record waits 10 minutes in the queue.

**Measure latency with percentiles, not averages.** If 99 requests take 50 ms and one takes 5 seconds, the average (about 100 ms) looks fine, but that one user waited 5 seconds.
- **p50** (median): half of requests are faster than this.
- **p95 / p99**: 95% / 99% of requests are faster than this. The slow tail is what users complain about.

**Latency numbers every developer should know (rough orders of magnitude):**

| Operation | Time | Feels like (if 1 ns = 1 second) |
|---|---|---|
| Read from CPU cache | ~1 ns | 1 second |
| Read from RAM | ~100 ns | 2 minutes |
| Read 1 MB from RAM | ~10 µs | 3 hours |
| Read from SSD (random) | ~100 µs | 1 day |
| Network round trip, same data centre | ~0.5 ms | 6 days |
| Redis GET (same region) | ~1 ms | 12 days |
| Simple SQL query with an index | ~1–10 ms | weeks |
| Read 1 MB from SSD | ~1 ms | 12 days |
| Network round trip, India ↔ US | ~150–250 ms | 6 years |

What to take away: **memory is much faster than disk, and disk is much faster than the network across the world.** This is why we cache in memory, keep data close to users (CDNs, regions), and avoid many sequential network calls.

**In QuickBite:** the home screen calls 6 services one after another, 50 ms each = 300 ms. Calling them **in parallel** (`Task.WhenAll`) brings it to ~50 ms. Same work, lower latency.

> Remember: latency = time per request (watch p95/p99); throughput = requests per second.

> **In real projects:** Teams set targets like "p99 < 300 ms at 2,000 RPS" and watch them in Application Insights, Grafana or Datadog dashboards. Load-testing tools (k6, JMeter, Azure Load Testing) measure both.

## Vertical vs horizontal scaling
**In plain words:** When one server can't keep up, you can:
- **Scale vertically (scale up):** give it a **bigger machine**: more CPU, more RAM.
- **Scale horizontally (scale out):** add **more machines** and split the traffic between them.

> **Real life:** A restaurant is too busy. **Vertical:** hire a faster chef and buy a bigger stove; there's a limit to how fast one chef can be. **Horizontal:** open more counters with more chefs; you can keep adding counters, but now you need someone at the door sending customers to a free counter (a load balancer).

| | Vertical (scale up) | Horizontal (scale out) |
|---|---|---|
| How | Bigger server | More servers |
| Code changes | None | App must be **stateless** (see below) |
| Limit | The biggest machine you can buy | Practically none |
| Failure | One server = single point of failure | One server dies, the others continue |
| Cost | Gets very expensive at the top end | Many cheap machines |
| Good for | Databases (at first), quick fixes | Web/API servers, workers |

**Stateless servers: the key to scaling out.** If a server keeps a user's data in its own memory (session, shopping cart), the user's next request must reach the *same* server. If it lands on another one, the cart is "empty". The fix is to keep state **outside** the web servers, in a database, Redis or a cookie/token. Then any server can handle any request, and you can add or remove servers freely.

```text
          ┌──────────── Load balancer ────────────┐
          ▼                   ▼                    ▼
     API server 1        API server 2         API server 3      ← stateless, identical
          └───────────────────┼────────────────────┘
                              ▼
               Redis (sessions, cache) + SQL database        ← state lives here
```

**Auto-scaling** adds servers when load is high (e.g. CPU > 70%) and removes them when it's quiet, so you pay only for what you use. Azure App Service, AKS and Azure Functions all support it.

> **Watch out:** scaling out the web servers just moves the bottleneck to the **database**. Usually you scale the app tier first (easy), then add caching and read replicas, and shard the database last (hard).

> Remember: scale up = bigger box (simple, limited); scale out = more boxes (needs stateless servers, almost unlimited).

> **In real projects:** ASP.NET Core APIs run as several identical instances behind Azure Front Door/App Gateway or a Kubernetes service, with sessions in Redis and data in Azure SQL; auto-scale rules add instances during peak hours (lunch and dinner for QuickBite).

## Availability, SLAs and the "nines"
**In plain words:** **Availability** is the percentage of time a system is up and working. It's usually written as "nines":

| Availability | Downtime per year | Downtime per month | Typical for |
|---|---|---|---|
| 99% ("two nines") | 3.65 days | ~7.3 hours | Internal tools |
| 99.9% ("three nines") | 8.8 hours | ~44 minutes | Most business apps |
| 99.95% | 4.4 hours | ~22 minutes | Many Azure services' SLAs |
| 99.99% ("four nines") | 53 minutes | ~4.4 minutes | Payments, core platforms |
| 99.999% ("five nines") | 5 minutes | ~26 seconds | Telecom, very critical systems |

Each extra nine costs a lot more: redundant servers in several zones or regions, automatic failover, careful deployments.

**SLI, SLO, SLA: three terms that sound alike:**
- **SLI** (indicator): what you **measure**. "Percentage of successful requests in the last 30 days."
- **SLO** (objective): your internal **target**. "99.95% of requests succeed."
- **SLA** (agreement): the **promise to customers**, with penalties (refunds/credits) if broken. "99.9% or you get 10% credit." The SLA is set lower than the SLO to leave a safety margin.

> **Real life:** A pizza place measures delivery times (SLI), aims for 95% under 30 minutes internally (SLO), and promises customers "under 45 minutes or it's free" (SLA).

**How components combine (simple maths worth knowing):**
- **In series** (a request needs A **and** B): multiply. API 99.9% × database 99.9% = **99.8%**. Every extra dependency *lowers* availability.
- **In parallel** (A **or** B can serve): failure only if both fail. Two servers at 99% each = 1 − (0.01 × 0.01) = **99.99%**. Redundancy *raises* availability.

**How to get high availability:**
- **No single point of failure:** at least two of everything (servers, load balancers, database replicas).
- **Spread across availability zones** (separate data centres in one region), and for critical systems across regions.
- **Health checks + automatic failover:** detect a dead server and stop sending it traffic.
- **Graceful degradation:** if recommendations are down, still show the menu, just without "you may also like".

> Remember: chained dependencies multiply (lower availability); redundant copies protect each other (higher availability).

> **In real projects:** Azure publishes SLAs per service (e.g. App Service 99.95%); teams run 2+ instances across availability zones, use zone-redundant Azure SQL, and track SLOs and "error budgets" in dashboards.

## Back-of-the-envelope estimation
**In plain words:** Quick, rough maths to answer "how big is this system?" (requests per second, storage, bandwidth) so you choose sensible components. You're aiming for the right **order of magnitude** (100 vs 10,000 vs 1,000,000), not precise numbers.

> **Real life:** Planning a wedding: "300 guests × 2 plates each = 600 plates, plus 10% spare." You don't count every grain of rice, but you know you need a big caterer, not a home kitchen.

**Handy numbers:**

| Fact | Value |
|---|---|
| Seconds in a day | 86,400 ≈ **100,000** (10⁵), easy to divide by |
| Requests/sec from daily requests | daily ÷ 100,000 |
| Peak traffic | usually **2–3× the average** (QuickBite: lunch and dinner) |
| 1 KB / 1 MB / 1 GB / 1 TB | 10³ / 10⁶ / 10⁹ / 10¹² bytes |
| Typical small DB row | ~0.5–1 KB |
| One app server (simple API) | ~1,000 requests/sec, as a rough guess |

**Worked example: QuickBite's order service.**

*Assumptions:* 10 million daily active users; 10% place an order each day; each user opens ~20 screens a day; one order record ≈ 1 KB; keep orders for 5 years.

| Question | Maths | Answer |
|---|---|---|
| Orders per day | 10 M × 10% | **1 M orders/day** |
| Write QPS (average) | 1 M ÷ 100,000 | **~10 writes/sec** |
| Write QPS (peak, 3×) | 10 × 3 | **~30 writes/sec** |
| Read QPS (screens) | 10 M × 20 ÷ 100,000 | **~2,000 reads/sec**, peak ~6,000 |
| Storage per day | 1 M × 1 KB | **~1 GB/day** |
| Storage for 5 years | 1 GB × 365 × 5 | **~2 TB** |

**What the numbers tell you:** writes are tiny (one SQL database handles 30 writes/sec easily), but reads are 200× higher, so **caching and read replicas** matter far more than sharding. 2 TB fits in one large SQL database; no need for exotic storage. That's exactly the kind of conclusion an interviewer wants to hear.

> Remember: divide daily counts by ~100,000 to get per-second; multiply by 2–3 for peak; then let the numbers decide the design.

> **In real projects:** Capacity planning before launches and sales (Diwali, Black Friday), choosing database tiers and Redis sizes, and estimating cloud bills all start with this same rough maths.

## How to approach a system design interview
**In plain words:** System design interviews are open-ended conversations, not quizzes. Interviewers watch **how you think**: do you clarify, make sensible choices, and explain trade-offs? Use a fixed structure so you never freeze.

**A 45-minute plan:**

| Step | Time | What you do |
|---|---|---|
| 1. **Clarify requirements** | 5 min | Functional ("users can order food, track delivery") and non-functional ("10 M users, p99 < 300 ms, 99.9% available"). Ask what's out of scope. |
| 2. **Estimate** | 3–5 min | QPS, storage, read/write ratio (see above). Say what the numbers imply. |
| 3. **API + data model** | 5 min | Key endpoints (`POST /orders`, `GET /orders/{id}`) and main tables/entities. |
| 4. **High-level design** | 10 min | Draw boxes: clients → load balancer → services → cache → database → queue. Walk through one request end to end. |
| 5. **Deep dive** | 15 min | Pick 1–2 hard parts (or let the interviewer pick): scaling the database, caching, consistency, the tricky feature. |
| 6. **Wrap up** | 3–5 min | Bottlenecks, failure scenarios, monitoring, what you'd improve with more time. |

**Phrases that help:**
- "Before I design, let me confirm the scope…"
- "Reads are about 200× writes, so I'll optimise for reads with a cache."
- "The trade-off here is X vs Y; for this use case I'd pick X because…"
- "If this component fails, the user sees… and we recover by…"

> **Watch out:** the most common mistake is jumping straight into drawing Kafka and microservices before knowing the requirements. Start simple (one service + one database), then scale the parts the numbers say need scaling.

> Remember: **clarify → estimate → API/data → high-level → deep dive → wrap up**, and always explain *why*.

> **In real projects:** The same steps are how real teams write design documents before building a feature: requirements, estimates, API, architecture diagram, risks.

## Interview answers
**What's the difference between latency and throughput?**
Latency is the time one request takes, usually measured as percentiles (p50, p99). Throughput is how many requests the system completes per unit of time (RPS/QPS). They're related but independent: adding servers increases throughput without making a single request faster, while caching or parallelising calls reduces latency.

**Vertical vs horizontal scaling: which would you choose?**
Vertical scaling (a bigger machine) is simplest and needs no code changes, but it has a hard ceiling and leaves a single point of failure. Horizontal scaling (more machines behind a load balancer) is nearly unlimited and more resilient, but the app must be stateless, with sessions and data in shared stores. I'd scale web/API servers horizontally from the start and scale the database vertically first, adding replicas or sharding only when needed.

**What does 99.9% availability mean in practice?**
About 8.8 hours of downtime a year, or roughly 44 minutes a month. Reaching it requires redundancy (at least two instances, multiple availability zones), health checks with automatic failover, and safe deployments. Dependencies in series multiply, so a chain of three 99.9% services is only ~99.7% available unless you add redundancy or graceful degradation.

**What's the difference between an SLA, SLO and SLI?**
An SLI is a measurement (e.g. the success rate of requests). An SLO is the internal target for that measurement (e.g. 99.95%). An SLA is the contractual promise to customers, usually looser than the SLO (e.g. 99.9%), with credits or penalties if it's missed.

**How do you start a system design interview?**
By clarifying requirements: the core features, who the users are, scale (users, requests per second, data size), latency and availability needs, and what's out of scope. Then I do quick estimates to see whether the system is read-heavy or write-heavy and how much data it stores, sketch the API and data model, draw a simple high-level design, and only then deep-dive into the parts that need scaling.
