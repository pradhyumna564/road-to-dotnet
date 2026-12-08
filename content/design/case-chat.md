## WebSockets / SignalR
Each client keeps a persistent connection to a chat server. With many servers, use a backplane (Redis pub/sub or Azure SignalR Service) so a message can reach a user connected to another server.

> **In real projects:** WhatsApp-style messages and Teams presence need a persistent connection, not polling.

## Message storage
Write-heavy and time-ordered → partition by `conversation_id`, sort by time (Cassandra or Cosmos DB). Each message has an ID, sender, timestamp, and status. Fetch history with cursor pagination.

> **In real projects:** Chat history goes to a write-heavy store partitioned by conversation id (e.g. Cosmos DB, Cassandra).

## Presence and delivery receipts
Presence: a heartbeat updates `last_seen` in Redis with a TTL. Receipts: sent (server stored it) → delivered (recipient device acked) → read (user opened it) — each an event sent back to the sender.

> **In real projects:** "Online", "typing…", single and double ticks are small real-time events.

## Fan-out
1:1 chat: route to the recipient's connection. Group chat: fan out to each member's connection; offline members get push notifications and fetch on reconnect.

> **In real projects:** A message in a 500-member group must be delivered to every member's devices efficiently.
