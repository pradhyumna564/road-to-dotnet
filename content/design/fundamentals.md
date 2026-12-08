## Latency vs throughput
**Latency** = time for one request (ms). **Throughput** = requests handled per second. Caching cuts latency; horizontal scaling raises throughput.

> **In real projects:** A checkout API needs low latency per request; a nightly import needs high throughput overall.

## Vertical vs horizontal scaling
- **Vertical**: a bigger machine. Simple, but has a ceiling and is a single point of failure.
- **Horizontal**: more machines behind a load balancer. Needs **stateless** services (no in-memory sessions).

> **In real projects:** Bigger SQL Server box (vertical) vs more API instances behind a load balancer (horizontal).

## Availability and SLAs
99.9% ≈ 8.8 hours of downtime/year; 99.99% ≈ 53 minutes. Raised by redundancy (multiple instances, zones, regions), health checks and failover.

> **In real projects:** 99.9% allows about 43 minutes of downtime a month — it drives redundancy and on-call decisions.

## Back-of-envelope estimation
10M daily users × 10 requests = 100M/day ≈ **1,200 requests/sec** on average (×2–3 for peak). 1 KB per record × 100M records = 100 GB. One day ≈ 86,400 s ≈ 10⁵ s.

> **In real projects:** Estimating storage and QPS before choosing between one database and sharding.

## How to approach a design interview
1. Clarify functional and non-functional requirements (scale, latency, consistency).
2. Estimate traffic and storage.
3. Define the API.
4. Draw a high-level design (client → LB → services → DB/cache/queue).
5. Deep-dive the hardest parts (data model, scaling, bottlenecks).
6. Discuss trade-offs and failure modes.

> **In real projects:** The same structure — requirements, estimates, design, deep-dive — is how real design docs are written.
