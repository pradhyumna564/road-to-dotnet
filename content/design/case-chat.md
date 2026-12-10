## The problem
**In plain words:** Design a chat system like WhatsApp or Teams chat: one-to-one and group messages delivered **instantly**, stored so they appear on all of a user's devices, with **online status** ("last seen") and **ticks** (sent ✓, delivered ✓✓, read in blue).

> **Real life:** A post office where every customer has a permanent private letterbox (message storage) and, while they're at home, a pneumatic tube straight to the sorting room (the live connection). Letters go down the tube instantly if you're home; otherwise they wait in your letterbox until you return.

In QuickBite, the same design powers **customer ↔ rider chat** during a delivery and **customer support chat**.

## Step 1: Requirements and estimates
**Functional:**
- 1:1 chat and group chat (up to ~500 members).
- Messages delivered in real time when the recipient is online; stored and delivered later when they're offline.
- Message history on every device; ordering within a conversation must be correct.
- Sent / delivered / read receipts; online status and "typing…".
- Push notifications when the app is closed.

**Non-functional:** low latency (under ~200 ms when both are online); **no lost messages**; no duplicates shown; highly available.

**Estimates:**

| Quantity | Assumption | Result |
|---|---|---|
| Daily active users | 50 million | — |
| Messages | 40 per user per day | 2 billion/day ≈ **23,000/s** (peak ~70,000/s) |
| Concurrent connections | ~20% online at peak | **10 million** open connections |
| Storage | ~200 bytes per message | 2B × 200 B = **400 GB/day**, ~150 TB/year |

Two things stand out: **millions of long-lived connections** and a **write-heavy** message store.

## Step 2: Real-time connections (WebSockets / SignalR)
Normal HTTP can't push a message to a phone. Each online client keeps one **WebSocket** connection open to a **chat (gateway) server**; messages flow both ways over it (see *Networking → Real-time updates*).

> **Real life:** an open phone line versus sending letters. Once the line is open, both sides can speak at any moment with no setup delay.

**The routing problem:** with 10 million connections, you need ~200 chat servers (≈50,000 connections each). Priya is connected to server 17 and Rahul to server 142. When Priya sends to Rahul, server 17 must find **which server holds Rahul's connection**.

**Solution: a session registry + pub/sub between servers.**
- When a user connects, record `user → server` in Redis (`conn:rahul = chat-142`), with a TTL refreshed by heartbeats.
- To deliver, look up the recipient's server and send the message to it through a **pub/sub channel** (Redis pub/sub, or a message broker), and that server pushes it down the socket.

```text
 Priya ══WS══► Chat server 17 ──► Message service ──► store in DB (assign sequence number)
                                       │
                                       ├── lookup conn:rahul → chat-142 (Redis)
                                       ▼
                              pub/sub channel "chat-142" ──► Chat server 142 ══WS══► Rahul
                                       │
                                       └── Rahul offline? ──► push notification service (FCM / APNs)
```

**In .NET, SignalR does much of this for you:** groups, connection management and a **backplane** (Redis) or **Azure SignalR Service**, which holds the millions of connections so your servers don't have to.

```csharp
public class ChatHub(IMessageService messages) : Hub
{
    // Clients call this over the WebSocket
    public async Task Send(string conversationId, string clientMessageId, string text)
    {
        var userId = Context.UserIdentifier!;                              // from the JWT
        var msg = await messages.SaveAsync(conversationId, userId, clientMessageId, text);   // idempotent on clientMessageId

        await Clients.Caller.SendAsync("ack", clientMessageId, msg.Seq);  // ✓ sent (stored on the server)
        await Clients.Group(conversationId).SendAsync("message", msg);    // fan out to members (any server, via backplane)
    }

    public override async Task OnConnectedAsync()
    {
        foreach (var c in await messages.ConversationsOfAsync(Context.UserIdentifier!))
            await Groups.AddToGroupAsync(Context.ConnectionId, c);
        await base.OnConnectedAsync();
    }
}

// Program.cs — scale out: Azure SignalR Service (or .AddStackExchangeRedis(...) as a backplane)
builder.Services.AddSignalR().AddAzureSignalR();
app.MapHub<ChatHub>("/hubs/chat");
```

```java
// Spring WebSocket (STOMP): clients send to /app/chat.send, subscribers get /topic/conversation.{id}
@MessageMapping("/chat.send")
public void send(ChatMessage in, Principal user) {
    ChatMessage saved = messageService.save(in.conversationId(), user.getName(), in.clientMessageId(), in.text());
    broker.convertAndSend("/topic/conversation." + saved.conversationId(), saved);   // relay via RabbitMQ/Redis broker when scaled out
}
```

```python
# FastAPI WebSocket endpoint: one task per connection, Redis pub/sub to reach other servers
@app.websocket("/ws")
async def chat(ws: WebSocket, user=Depends(current_user)):
    await ws.accept()
    await redis.set(f"conn:{user.id}", SERVER_ID, ex=60)
    async for raw in ws.iter_json():
        msg = await save_message(raw["conversationId"], user.id, raw["clientMessageId"], raw["text"])
        await ws.send_json({"type": "ack", "clientMessageId": raw["clientMessageId"], "seq": msg["seq"]})
        for member in await members_of(msg["conversationId"]):
            server = await redis.get(f"conn:{member}")
            if server:
                await redis.publish(f"chat:{server.decode()}", json.dumps({"to": member, "msg": msg}))
            else:
                await push_queue.enqueue(member, msg)          # offline → push notification
```

> Remember: one WebSocket per online user; a registry says which server holds each user; servers relay messages to each other through pub/sub. SignalR + Azure SignalR Service packages this for .NET.

## Step 3: Message storage
**Access pattern:** almost always "**the latest N messages of conversation X**", then scroll back. Writes are huge (23,000/s); updates are rare.

**Good fit: a wide-column store** (Cassandra, ScyllaDB, HBase) or **Cosmos DB**, with:
- **Partition key:** `conversation_id`, so a conversation's messages live together.
- **Clustering/sort key:** a **sequence number** (or time-ordered id) descending, so "latest 50" is one fast range read.

```sql
-- Cassandra-style table
CREATE TABLE messages (
    conversation_id  text,
    seq              bigint,          -- per-conversation, increasing
    message_id       uuid,
    sender_id        text,
    body             text,
    created_at       timestamp,
    PRIMARY KEY ((conversation_id), seq)
) WITH CLUSTERING ORDER BY (seq DESC);
```

**Ordering.** Clocks on phones and servers disagree, so don't order by the client's timestamp. The server assigns each message a **per-conversation sequence number** (e.g. Redis `INCR seq:{conversationId}`, or an ordered id generator), and clients display in `seq` order.

**No duplicates.** The phone may resend a message if it didn't get the ack (bad network). The client attaches a **`clientMessageId`** (UUID); the server stores it and ignores a repeat: the same **idempotency** idea as in *Messaging*.

**Huge groups and partitions:** a very active group can become a hot partition; split it by time bucket (`conversation_id + month`).

**Media** (photos, voice notes) is uploaded to **blob storage** (Azure Blob/S3) via a pre-signed URL; the message only contains the link. A CDN serves the downloads.

> Remember: partition by conversation, sort by a server-assigned sequence; dedupe with a client message id; media in blob storage.

## Step 4: Delivery, receipts and offline users
**The ticks are just state changes sent back to the sender:**

| Tick | Meaning | Triggered when |
|---|---|---|
| ✓ Sent | Stored on the server | The server saves it and acks the sender |
| ✓✓ Delivered | Reached the recipient's device | The recipient's app acks receipt |
| Blue ✓✓ Read | The recipient opened the chat | The app sends "read up to seq 1042" |

Sending **"read up to seq N"** (one event for many messages) instead of one receipt per message saves a lot of traffic.

**Offline users and multiple devices.** Each device remembers the **last sequence number it has seen** per conversation. When it reconnects, it asks "give me everything after seq 1042" (a **sync**), so nothing is missed even if real-time delivery failed. This also makes every device (phone, laptop) converge on the same history.

**Push notifications:** if the recipient has no live connection, a notification service sends a push through **FCM** (Android) / **APNs** (iOS), usually via a queue (see *Case study: notification system*). The push only says "new message"; the app then syncs the real data.

> Remember: real-time push is the fast path; "sync since last seq" on reconnect is the reliable path that guarantees nothing is lost.

## Step 5: Presence and "typing…"
**Online / last seen:** the client sends a **heartbeat** every ~30 s over its socket; the server updates `presence:{user} = online` with a TTL of ~60 s in Redis. No heartbeat → the key expires → the user is offline, and `last_seen` is saved.

**Who gets told?** Broadcasting every status change to every contact is expensive (a user with 500 contacts going online = 500 messages). Common fixes:
- Only push presence to users **currently viewing** a chat with that person; others fetch it when they open the chat.
- Batch and throttle presence updates.

**"Typing…"** is sent over the socket as an ephemeral event, **never stored**, and expires on its own after a few seconds.

> **Watch out:** presence is "best effort", not exact. Mobile networks drop silently, so rely on TTLs, not on a clean "disconnect" event.

## Step 6: Fan-out for group messages
**In plain words:** **Fan-out** is turning one sent message into deliveries to many recipients.

- **Small groups (≤ a few hundred):** **fan-out on write**: when a message arrives, look up the members and deliver to each online member's server immediately; offline members catch up through sync.
- **Very large groups / channels (thousands+):** delivering one message to 100,000 members at once is expensive. Use **fan-out on read**: store the message once; clients fetch new messages for that channel when they open it or poll lightly, and only notify a subset.

| | Fan-out on write | Fan-out on read |
|---|---|---|
| Work happens | When the message is sent | When someone reads |
| Read latency | Instant | Slightly slower |
| Cost for huge groups | Very high | Low |
| Use for | 1:1 and small groups | Large channels, broadcast lists |

The same trade-off appears in **news feeds** (Twitter/Instagram): normal users fan out on write; celebrities with millions of followers fan out on read.

## The full design
```text
 Phones/Web ══WebSocket══► Chat gateway servers (or Azure SignalR Service)
                                  │            ▲
                    send/ack/read │            │ deliver (pub/sub between servers)
                                  ▼            │
                           Message service ────┘
                           │      │       │
                           │      │       └──► Presence (Redis, TTL heartbeats)
                           │      └──► Session registry (Redis: user → server)
                           ▼
                  Message store (Cassandra / Cosmos DB; partition = conversation)
                           │
                           └──► Queue ──► Push notification workers ──► FCM / APNs
 Media: client ──► Blob storage (pre-signed URL) ──► CDN
```

## Interview answers
**How do you deliver a message to a user connected to a different server?**
Each online user holds a WebSocket to one gateway server, and a registry in Redis maps user to server. The receiving server stores the message, looks up the recipient's server and forwards the message over a pub/sub channel or broker, and that server pushes it down the socket. SignalR provides this with a Redis backplane or Azure SignalR Service. If the user is offline, a push notification is sent and the message is fetched on the next sync.

**How do you store chat messages, and keep them in order?**
In a write-optimised store such as Cassandra or Cosmos DB, partitioned by conversation id and sorted by a server-assigned, per-conversation sequence number, so fetching the latest messages is a single range read. Ordering uses that sequence rather than device clocks. Duplicates from client retries are ignored using a client-generated message id, and media goes to blob storage with only a link in the message.

**How do sent, delivered and read receipts work?**
They're state updates flowing back to the sender: sent when the server persists the message and acks it, delivered when the recipient's device acknowledges receipt, and read when the recipient opens the conversation and reports "read up to sequence N". Sending a high-water mark rather than one receipt per message keeps traffic low.

**How do you implement online presence at scale?**
Clients send heartbeats over their connection, and the server sets a presence key in Redis with a short TTL; if heartbeats stop, the key expires and the user shows as offline with a last-seen time. To avoid broadcasting every change to all contacts, presence is pushed only to users actively viewing that chat and fetched on demand otherwise. It's best-effort by design.

**Fan-out on write vs fan-out on read?**
Fan-out on write delivers or copies a message to every recipient when it is sent, giving instant reads but a cost proportional to group size, which suits 1:1 and small groups. Fan-out on read stores the message once and recipients pull it when they read, which is cheaper for very large groups or channels but slightly slower to read. Large systems mix both depending on audience size.
