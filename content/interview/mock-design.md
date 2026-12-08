## Requirements first
Spend the first 5–8 minutes on functional requirements, scale numbers and non-functional needs (latency, availability, consistency). Write them down.

## Diagram, then deep-dive
High-level boxes first (client, LB, services, DB, cache, queue), then let the interviewer pick an area to go deep: data model, scaling the hot path, failure handling.

## Trade-offs
Every choice has a cost: "Cosmos DB gives easy horizontal scale but cross-partition queries are expensive — so I'd partition by userId." Saying the trade-off out loud is what earns points.
