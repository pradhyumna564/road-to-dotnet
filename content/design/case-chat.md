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

### The code: classes + a `Main` that calls them

`Main` plays two phones. Priya is connected to chat server 17 and Rahul to chat server 142. The registry says which server holds each user's WebSocket, servers hand messages to each other (the pub/sub hop), a retry with the same `clientMessageId` isn't stored twice, and an offline user gets a push notification instead.

```csharp
using System;
using System.Collections.Generic;

public record ChatMessage(string ConversationId, long Seq, string From, string ClientMessageId, string Text);

// Message service: stores messages in order and ignores retries of the same clientMessageId
public class MessageStore
{
    private readonly Dictionary<string, List<ChatMessage>> _byConversation = new();
    private readonly Dictionary<string, ChatMessage> _byClientId = new();

    public (ChatMessage Message, bool Duplicate) Save(string conversationId, string from, string clientMessageId, string text)
    {
        if (_byClientId.TryGetValue(clientMessageId, out var existing)) return (existing, true);   // a retry: same message
        if (!_byConversation.TryGetValue(conversationId, out var list)) _byConversation[conversationId] = list = new();
        var msg = new ChatMessage(conversationId, list.Count + 1, from, clientMessageId, text);
        list.Add(msg);
        _byClientId[clientMessageId] = msg;
        return (msg, false);
    }

    public int Count(string conversationId) => _byConversation.TryGetValue(conversationId, out var l) ? l.Count : 0;
}

// Redis in real life: which chat server holds each online user's WebSocket
public class SessionRegistry
{
    private readonly Dictionary<string, ChatServer> _online = new();
    public void Connect(string user, ChatServer server) => _online[user] = server;
    public void Disconnect(string user) => _online.Remove(user);
    public ChatServer? ServerOf(string user) => _online.GetValueOrDefault(user);
}

public class PushService                                        // FCM / APNs in real life
{
    public void Notify(string user, ChatMessage m) =>
        Console.WriteLine($"  [push] {user} is offline -> phone notification \"{m.From}: {m.Text}\"");
}

public class ChatServer(string name, MessageStore store, SessionRegistry registry, PushService push,
                        Dictionary<string, string[]> members)
{
    public string Name { get; } = name;

    // A client sent a message over its WebSocket to this server
    public void Send(string from, string conversationId, string clientMessageId, string text)
    {
        var (msg, duplicate) = store.Save(conversationId, from, clientMessageId, text);
        Console.WriteLine($"  [{Name}] ack to {from}: {clientMessageId} stored as #{msg.Seq}{(duplicate ? " (retry, not stored again)" : "")}");
        if (duplicate) return;

        foreach (var member in members[conversationId])
        {
            if (member == from) continue;
            var target = registry.ServerOf(member);
            if (target is null) push.Notify(member, msg);
            else target.Deliver(member, msg, Name);             // the pub/sub hop to the server holding the socket
        }
    }

    public void Deliver(string user, ChatMessage m, string fromServer) =>
        Console.WriteLine($"  [{Name}] from {fromServer} via pub/sub -> {user}'s WebSocket: #{m.Seq} {m.From}: {m.Text}");
}

public static class Program
{
    public static void Main()
    {
        var store = new MessageStore();
        var registry = new SessionRegistry();
        var push = new PushService();
        var members = new Dictionary<string, string[]> { ["order-1042"] = ["priya", "rahul"] };
        var chat17 = new ChatServer("chat-17", store, registry, push, members);
        var chat142 = new ChatServer("chat-142", store, registry, push, members);
        registry.Connect("priya", chat17);
        registry.Connect("rahul", chat142);

        Console.WriteLine("Priya (on chat-17) messages Rahul (on chat-142):");
        chat17.Send("priya", "order-1042", "p-001", "Is my order ready?");
        Console.WriteLine("Priya's phone never got the ack, so it retries the same message:");
        chat17.Send("priya", "order-1042", "p-001", "Is my order ready?");
        Console.WriteLine("Rahul replies:");
        chat142.Send("rahul", "order-1042", "r-001", "Yes, the rider is on the way");
        Console.WriteLine("Rahul goes offline; Priya sends again:");
        registry.Disconnect("rahul");
        chat17.Send("priya", "order-1042", "p-002", "Thanks!");
        Console.WriteLine($"Messages stored in order-1042: {store.Count("order-1042")}");
    }
}
```

```java
import java.util.*;

record ChatMessage(String conversationId, long seq, String from, String clientMessageId, String text) {}

// Message service: stores messages in order and ignores retries of the same clientMessageId
class MessageStore {
    record Saved(ChatMessage message, boolean duplicate) {}
    private final Map<String, List<ChatMessage>> byConversation = new HashMap<>();
    private final Map<String, ChatMessage> byClientId = new HashMap<>();

    Saved save(String conversationId, String from, String clientMessageId, String text) {
        ChatMessage existing = byClientId.get(clientMessageId);
        if (existing != null) return new Saved(existing, true);                     // a retry: same message
        List<ChatMessage> list = byConversation.computeIfAbsent(conversationId, k -> new ArrayList<>());
        ChatMessage msg = new ChatMessage(conversationId, list.size() + 1, from, clientMessageId, text);
        list.add(msg);
        byClientId.put(clientMessageId, msg);
        return new Saved(msg, false);
    }

    int count(String conversationId) { return byConversation.getOrDefault(conversationId, List.of()).size(); }
}

// Redis in real life: which chat server holds each online user's WebSocket
class SessionRegistry {
    private final Map<String, ChatServer> online = new HashMap<>();
    void connect(String user, ChatServer server) { online.put(user, server); }
    void disconnect(String user) { online.remove(user); }
    ChatServer serverOf(String user) { return online.get(user); }
}

class PushService {                                             // FCM / APNs in real life
    void notify(String user, ChatMessage m) {
        System.out.println("  [push] " + user + " is offline -> phone notification \"" + m.from() + ": " + m.text() + "\"");
    }
}

class ChatServer {
    final String name;
    private final MessageStore store; private final SessionRegistry registry; private final PushService push;
    private final Map<String, List<String>> members;

    ChatServer(String name, MessageStore store, SessionRegistry registry, PushService push, Map<String, List<String>> members) {
        this.name = name; this.store = store; this.registry = registry; this.push = push; this.members = members;
    }

    // A client sent a message over its WebSocket to this server
    void send(String from, String conversationId, String clientMessageId, String text) {
        MessageStore.Saved s = store.save(conversationId, from, clientMessageId, text);
        System.out.println("  [" + name + "] ack to " + from + ": " + clientMessageId + " stored as #" + s.message().seq()
            + (s.duplicate() ? " (retry, not stored again)" : ""));
        if (s.duplicate()) return;

        for (String member : members.get(conversationId)) {
            if (member.equals(from)) continue;
            ChatServer target = registry.serverOf(member);
            if (target == null) push.notify(member, s.message());
            else target.deliver(member, s.message(), name);       // the pub/sub hop to the server holding the socket
        }
    }

    void deliver(String user, ChatMessage m, String fromServer) {
        System.out.println("  [" + name + "] from " + fromServer + " via pub/sub -> " + user + "'s WebSocket: #" + m.seq()
            + " " + m.from() + ": " + m.text());
    }
}

public class Main {
    public static void main(String[] args) {
        MessageStore store = new MessageStore();
        SessionRegistry registry = new SessionRegistry();
        PushService push = new PushService();
        Map<String, List<String>> members = Map.of("order-1042", List.of("priya", "rahul"));
        ChatServer chat17 = new ChatServer("chat-17", store, registry, push, members);
        ChatServer chat142 = new ChatServer("chat-142", store, registry, push, members);
        registry.connect("priya", chat17);
        registry.connect("rahul", chat142);

        System.out.println("Priya (on chat-17) messages Rahul (on chat-142):");
        chat17.send("priya", "order-1042", "p-001", "Is my order ready?");
        System.out.println("Priya's phone never got the ack, so it retries the same message:");
        chat17.send("priya", "order-1042", "p-001", "Is my order ready?");
        System.out.println("Rahul replies:");
        chat142.send("rahul", "order-1042", "r-001", "Yes, the rider is on the way");
        System.out.println("Rahul goes offline; Priya sends again:");
        registry.disconnect("rahul");
        chat17.send("priya", "order-1042", "p-002", "Thanks!");
        System.out.println("Messages stored in order-1042: " + store.count("order-1042"));
    }
}
```

```cpp
#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

struct ChatMessage { string conversationId; long long seq; string from, clientMessageId, text; };

// Message service: stores messages in order and ignores retries of the same clientMessageId
class MessageStore {
    map<string, vector<ChatMessage>> byConversation;
    map<string, ChatMessage> byClientId;
public:
    pair<ChatMessage, bool> save(const string& conversationId, const string& from, const string& clientMessageId, const string& text) {
        if (auto it = byClientId.find(clientMessageId); it != byClientId.end()) return {it->second, true};   // a retry
        auto& list = byConversation[conversationId];
        ChatMessage msg{conversationId, (long long)list.size() + 1, from, clientMessageId, text};
        list.push_back(msg);
        byClientId[clientMessageId] = msg;
        return {msg, false};
    }
    size_t count(const string& conversationId) { return byConversation[conversationId].size(); }
};

class ChatServer;

// Redis in real life: which chat server holds each online user's WebSocket
class SessionRegistry {
    map<string, ChatServer*> online;
public:
    void connect(const string& user, ChatServer* server) { online[user] = server; }
    void disconnect(const string& user) { online.erase(user); }
    ChatServer* serverOf(const string& user) { auto it = online.find(user); return it == online.end() ? nullptr : it->second; }
};

class PushService {                                             // FCM / APNs in real life
public:
    void notify(const string& user, const ChatMessage& m) {
        cout << "  [push] " << user << " is offline -> phone notification \"" << m.from << ": " << m.text << "\"\n";
    }
};

class ChatServer {
    MessageStore& store; SessionRegistry& registry; PushService& push;
    const map<string, vector<string>>& members;
public:
    string name;
    ChatServer(string n, MessageStore& s, SessionRegistry& r, PushService& p, const map<string, vector<string>>& m)
        : store(s), registry(r), push(p), members(m), name(move(n)) {}

    // A client sent a message over its WebSocket to this server
    void send(const string& from, const string& conversationId, const string& clientMessageId, const string& text) {
        auto [msg, duplicate] = store.save(conversationId, from, clientMessageId, text);
        cout << "  [" << name << "] ack to " << from << ": " << clientMessageId << " stored as #" << msg.seq
             << (duplicate ? " (retry, not stored again)" : "") << "\n";
        if (duplicate) return;

        for (const auto& member : members.at(conversationId)) {
            if (member == from) continue;
            ChatServer* target = registry.serverOf(member);
            if (!target) push.notify(member, msg);
            else target->deliver(member, msg, name);              // the pub/sub hop to the server holding the socket
        }
    }

    void deliver(const string& user, const ChatMessage& m, const string& fromServer) {
        cout << "  [" << name << "] from " << fromServer << " via pub/sub -> " << user << "'s WebSocket: #" << m.seq
             << " " << m.from << ": " << m.text << "\n";
    }
};

int main() {
    MessageStore store;
    SessionRegistry registry;
    PushService push;
    map<string, vector<string>> members{{"order-1042", {"priya", "rahul"}}};
    ChatServer chat17("chat-17", store, registry, push, members);
    ChatServer chat142("chat-142", store, registry, push, members);
    registry.connect("priya", &chat17);
    registry.connect("rahul", &chat142);

    cout << "Priya (on chat-17) messages Rahul (on chat-142):\n";
    chat17.send("priya", "order-1042", "p-001", "Is my order ready?");
    cout << "Priya's phone never got the ack, so it retries the same message:\n";
    chat17.send("priya", "order-1042", "p-001", "Is my order ready?");
    cout << "Rahul replies:\n";
    chat142.send("rahul", "order-1042", "r-001", "Yes, the rider is on the way");
    cout << "Rahul goes offline; Priya sends again:\n";
    registry.disconnect("rahul");
    chat17.send("priya", "order-1042", "p-002", "Thanks!");
    cout << "Messages stored in order-1042: " << store.count("order-1042") << "\n";
}
```

**Output**

```text
Priya (on chat-17) messages Rahul (on chat-142):
  [chat-17] ack to priya: p-001 stored as #1
  [chat-142] from chat-17 via pub/sub -> rahul's WebSocket: #1 priya: Is my order ready?
Priya's phone never got the ack, so it retries the same message:
  [chat-17] ack to priya: p-001 stored as #1 (retry, not stored again)
Rahul replies:
  [chat-142] ack to rahul: r-001 stored as #2
  [chat-17] from chat-142 via pub/sub -> priya's WebSocket: #2 rahul: Yes, the rider is on the way
Rahul goes offline; Priya sends again:
  [chat-17] ack to priya: p-002 stored as #3
  [push] rahul is offline -> phone notification "priya: Thanks!"
Messages stored in order-1042: 3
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
