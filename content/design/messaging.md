## Queues vs pub/sub
- **Queue**: each message goes to **one** consumer (work distribution — process an order).
- **Pub/sub (topics)**: each message goes to **every** subscriber (OrderPlaced → email, analytics, inventory).

## At-least-once delivery and idempotency
Most brokers deliver at least once, so duplicates happen. Consumers must be **idempotent**: store processed message IDs, or make operations naturally repeatable (`SET status = 'Paid'` instead of `balance += 100`).

## Outbox pattern
Problem: saving to the DB and publishing a message can't be atomic. Solution: write the message to an `Outbox` table **in the same DB transaction**, and a background worker publishes it and marks it sent.

## Kafka, RabbitMQ, Azure Service Bus
- **RabbitMQ**: classic broker, flexible routing.
- **Kafka / Event Hubs**: a distributed log — huge throughput, replayable streams.
- **Azure Service Bus**: managed enterprise queues and topics, sessions, dead-lettering, transactions.

## Interview answers
- **Make a consumer idempotent?** Give every message a unique ID; record processed IDs in a table (with a unique constraint) inside the same transaction as the side effect; skip messages already seen.
