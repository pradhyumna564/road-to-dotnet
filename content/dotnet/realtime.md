## Beyond request and response
**In plain words:** Normal REST is "the client asks, the server answers". But some features need the **server to push updates** the moment something happens (the order status changes, the delivery rider moves), and some internal service calls need to be **as fast and strongly typed as possible**. .NET has two tools for this:
- **SignalR** for **real-time push** to browsers and apps.
- **gRPC** for **fast, typed service-to-service calls**.

> **Real life:** REST is sending letters: you write, they reply. SignalR is a phone call that stays open, so either side can talk at any moment. gRPC is a strict, high-speed internal intercom between departments, using a fixed form everyone agreed on.

| Need | Use |
|---|---|
| Public CRUD API for apps and partners | REST (JSON) |
| Live order tracking, chat, dashboards, notifications to users | **SignalR** |
| Fast internal calls between your own microservices | **gRPC** |

## SignalR: real-time push
**In plain words:** **SignalR** keeps a **live connection** open between the server and each client. The server can then call methods **on the client** instantly ("order 1042 is now Out for delivery"). It picks the best transport automatically: **WebSockets** first, then Server-Sent Events, then long polling. It also handles reconnecting and grouping users.

```csharp
// Server: a hub is like a controller for real-time messages
public interface IOrderClient                                    // methods the SERVER can call on clients
{
    Task StatusChanged(int orderId, string status);
    Task RiderMoved(int orderId, double lat, double lng);
}

[Authorize]
public class OrderHub : Hub<IOrderClient>
{
    // Client calls this to follow one order
    public Task Track(int orderId) => Groups.AddToGroupAsync(Context.ConnectionId, $"order-{orderId}");
    public Task StopTracking(int orderId) => Groups.RemoveFromGroupAsync(Context.ConnectionId, $"order-{orderId}");
}

builder.Services.AddSignalR();
app.MapHub<OrderHub>("/hubs/orders");

// Anywhere in the app (a service, a background job): push to everyone tracking order 1042
public class OrderStatusNotifier(IHubContext<OrderHub, IOrderClient> hub)
{
    public Task OutForDeliveryAsync(int orderId) =>
        hub.Clients.Group($"order-{orderId}").StatusChanged(orderId, "Out for delivery");
}
```

```javascript
// Browser client (@microsoft/signalr)
const conn = new signalR.HubConnectionBuilder()
  .withUrl("/hubs/orders", { accessTokenFactory: () => token })
  .withAutomaticReconnect()
  .build();

conn.on("StatusChanged", (orderId, status) => showStatus(orderId, status));
conn.on("RiderMoved", (orderId, lat, lng) => moveMarker(lat, lng));
await conn.start();
await conn.invoke("Track", 1042);
```

| Send to | Code |
|---|---|
| Everyone | `Clients.All` |
| One connection | `Clients.Client(connectionId)` |
| A logged-in user (all their devices) | `Clients.User(userId)` |
| A group (everyone tracking order 1042) | `Clients.Group("order-1042")` |
| Everyone except the caller | `Clients.Others` |

**Scaling out:** each server only knows **its own** connections. With several servers, add a **backplane** (Redis) or use **Azure SignalR Service**, so a message sent on server A reaches clients connected to server B.

```csharp
builder.Services.AddSignalR().AddStackExchangeRedis(redisConn);   // or .AddAzureSignalR()
```

> **Watch out:** Don't send private data to `Clients.All`. Use groups or `Clients.User`, and check in the hub that the user may track that order (it's their own) before adding them to its group.

> Remember: SignalR = server pushes to clients over a persistent connection (WebSockets preferred); groups and users target messages; use a backplane or Azure SignalR to scale out.

> **In real projects:** Live order tracking, chat, admin dashboards with live numbers, collaborative editing and in-app notifications are typical SignalR features.

## gRPC: fast, typed service-to-service calls
**In plain words:** **gRPC** is a way for one service to call another's methods **as if they were local**, with the **contract defined in a `.proto` file**. Messages are sent as compact binary (**Protocol Buffers**, or protobuf) over **HTTP/2**, which makes it much faster and smaller than JSON. Client and server code are **generated** from the `.proto` file, so both sides always agree on the types.

```protobuf
// Protos/pricing.proto: the shared contract
syntax = "proto3";
option csharp_namespace = "QuickBite.Pricing";

service Pricing {
  rpc Quote (QuoteRequest) returns (QuoteReply);                    // unary: one request, one reply
  rpc WatchSurge (SurgeRequest) returns (stream SurgeUpdate);       // server streaming
}

message QuoteRequest { int32 restaurant_id = 1; repeated int32 item_ids = 2; string city = 3; }
message QuoteReply  { double subtotal = 1; double delivery_fee = 2; double total = 3; }
message SurgeRequest { string city = 1; }
message SurgeUpdate  { double multiplier = 1; }
```

```csharp
// Server (dotnet new grpc): implement the generated base class
public class PricingService : Pricing.PricingBase
{
    public override Task<QuoteReply> Quote(QuoteRequest req, ServerCallContext ctx)
    {
        double subtotal = req.ItemIds.Count * 150;
        double fee = subtotal >= 500 ? 0 : 40;
        return Task.FromResult(new QuoteReply { Subtotal = subtotal, DeliveryFee = fee, Total = subtotal + fee });
    }
}
builder.Services.AddGrpc();
app.MapGrpcService<PricingService>();

// Client (in another service): a generated, strongly typed client
builder.Services.AddGrpcClient<Pricing.PricingClient>(o => o.Address = new Uri("https://pricing"));

public class CheckoutService(Pricing.PricingClient pricing)
{
    public async Task<double> TotalAsync(int restaurantId, int[] items)
    {
        var reply = await pricing.QuoteAsync(new QuoteRequest { RestaurantId = restaurantId, ItemIds = { items }, City = "Pune" });
        return reply.Total;
    }
}
```

| gRPC call type | Shape | Example |
|---|---|---|
| Unary | 1 request → 1 response | Get a price quote |
| Server streaming | 1 request → stream of responses | Live surge-price updates |
| Client streaming | Stream of requests → 1 response | Upload rider GPS points, get a summary |
| Bidirectional | Streams both ways | Live chat between services |

> **Watch out:** Browsers can't call gRPC directly (they don't give enough control over HTTP/2). Use **gRPC-Web** or **JSON transcoding** to expose the same service to browsers, or keep gRPC for internal service-to-service traffic.

> **Watch out:** In `.proto` files, never reuse or change a **field number** after release. Add new fields with new numbers, so older clients keep working.

> Remember: gRPC = contract-first (.proto), binary protobuf over HTTP/2, generated typed clients, streaming support; best between your own services.

## REST vs gRPC vs SignalR
| | REST (JSON) | gRPC | SignalR |
|---|---|---|---|
| Direction | Client asks, server answers | Client calls; streaming possible both ways | Server **pushes**; both ways |
| Format | JSON text (readable) | Protobuf binary (compact, fast) | JSON or MessagePack |
| Contract | OpenAPI (optional) | `.proto` (required, code generated) | Hub interface |
| Browser support | ✅ Everywhere | ⚠ Needs gRPC-Web / transcoding | ✅ |
| Easy to debug with curl/Postman | ✅ | Harder (needs tools) | Medium |
| Best for | Public APIs, partners, web/mobile apps | Internal microservice calls, low latency, streaming | Live updates to users |

> Remember: REST outside, gRPC inside, SignalR for live updates to people.

## Interview answers
**When would you choose gRPC?**
For internal service-to-service communication where performance and strict contracts matter: high-volume, low-latency calls between microservices, polyglot services sharing one `.proto` contract with generated clients, and streaming scenarios (server, client or bidirectional) over HTTP/2. Protobuf's binary format is smaller and faster to serialise than JSON. I'd keep REST/JSON for public and browser-facing APIs, because gRPC needs HTTP/2 and isn't directly callable from browsers without gRPC-Web or JSON transcoding, and it's harder to inspect by hand.

**How does SignalR work and how do you scale it?**
SignalR keeps a persistent connection per client, preferring WebSockets and falling back to Server-Sent Events or long polling. It exposes hubs where clients call server methods and the server calls client methods, targeting all clients, specific users, connections or groups. Each server only holds its own connections, so with multiple instances you add a Redis backplane or use Azure SignalR Service to route messages to whichever server holds the client's connection. Sticky sessions are needed when transports other than WebSockets are used without Azure SignalR.

**SignalR vs polling?**
Polling makes the client ask repeatedly ("any update?"), which wastes requests and adds delay. SignalR pushes updates over an open connection the moment they happen, with far fewer requests and near-instant delivery.
