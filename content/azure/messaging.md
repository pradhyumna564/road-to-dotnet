## Service Bus queues and topics
Enterprise messaging: queues (one consumer gets each message) and topics with subscriptions (each subscriber gets a copy), plus sessions (FIFO per key), dead-letter queues, scheduled messages and duplicate detection.

```csharp
await using var client = new ServiceBusClient("shop.servicebus.windows.net", new DefaultAzureCredential());
await client.CreateSender("orders").SendMessageAsync(new ServiceBusMessage(JsonSerializer.Serialize(order)) { MessageId = order.Id.ToString() });
```

> **In real projects:** Order processing with guaranteed delivery, sessions, retries and dead-lettering.

## Event Grid
Reactive event routing: "a blob was created", "a resource changed", custom events → push to Functions, webhooks or queues. Lightweight notifications, not business commands.

> **In real projects:** React when a blob is uploaded or a resource changes — lightweight push events.

## Event Hubs
A big-data streaming log (Kafka-compatible): millions of events/sec for telemetry, clickstreams, IoT; consumers read and replay with offsets.

> **In real projects:** Ingesting millions of telemetry or click events per second for analytics.

## When to use which
| Need | Service |
|---|---|
| Business commands/messages with reliability | Service Bus |
| React to something that happened | Event Grid |
| High-volume telemetry stream | Event Hubs |

> **In real projects:** Commands and business workflows → Service Bus; "something happened" notifications → Event Grid; streams → Event Hubs.

## Interview answers
- **Service Bus vs Event Grid vs Event Hubs?** Service Bus: reliable messages for business transactions (orders, payments). Event Grid: discrete event notifications routed to handlers. Event Hubs: high-throughput streaming of telemetry for analytics.
