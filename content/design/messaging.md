## Queues vs pub/sub
- **Queue**: each message goes to **one** consumer (work distribution — process an order).
- **Pub/sub (topics)**: each message goes to **every** subscriber (OrderPlaced → email, analytics, inventory).

> **In real projects:** A queue sends each job to one worker; a topic broadcasts "OrderPlaced" to billing, shipping and analytics.

## At-least-once delivery and idempotency
Most brokers deliver at least once, so duplicates happen. Consumers must be **idempotent**: store processed message IDs, or make operations naturally repeatable (`SET status = 'Paid'` instead of `balance += 100`).

> **In real projects:** A message may arrive twice, so "send invoice" must check it hasn't already been sent.

## Outbox pattern
Problem: saving to the DB and publishing a message can't be atomic. Solution: write the message to an `Outbox` table **in the same DB transaction**, and a background worker publishes it and marks it sent.

> **In real projects:** Saving the order and the "OrderPlaced" event in one transaction means no lost or phantom events.

## Kafka, RabbitMQ, Azure Service Bus
- **RabbitMQ**: classic broker, flexible routing.
- **Kafka / Event Hubs**: a distributed log — huge throughput, replayable streams.
- **Azure Service Bus**: managed enterprise queues and topics, sessions, dead-lettering, transactions.

> **In real projects:** Kafka for high-volume event streams, Service Bus for business workflows in Azure, RabbitMQ on-prem.

## Interview answers
- **Make a consumer idempotent?** Give every message a unique ID; record processed IDs in a table (with a unique constraint) inside the same transaction as the side effect; skip messages already seen.
