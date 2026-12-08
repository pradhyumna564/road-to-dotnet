## SignalR hubs
Real-time server → client push over WebSockets (with automatic fallbacks).

```csharp
public class OrderHub : Hub
{
    public Task JoinOrder(int orderId) => Groups.AddToGroupAsync(Context.ConnectionId, $"order-{orderId}");
}
builder.Services.AddSignalR();
app.MapHub<OrderHub>("/hubs/orders");
// from anywhere:
await hubContext.Clients.Group("order-42").SendAsync("StatusChanged", "Shipped");
```
To scale across servers, use a backplane (Redis) or Azure SignalR Service.

> **In real projects:** Live order-tracking, chat, notifications and dashboards that update without refreshing.

## gRPC services and protobuf
Contract-first RPC over HTTP/2 with compact binary messages.

```protobuf
service Pricing { rpc GetPrice (PriceRequest) returns (PriceReply); }
message PriceRequest { string sku = 1; }
message PriceReply { double price = 1; }
```
```csharp
public class PricingService : Pricing.PricingBase
{
    public override Task<PriceReply> GetPrice(PriceRequest r, ServerCallContext ctx) => Task.FromResult(new PriceReply { Price = 499 });
}
```

> **In real projects:** Fast internal service-to-service calls in microservices.

## REST vs gRPC
| | REST (JSON) | gRPC |
|---|---|---|
| Format | text JSON | binary protobuf |
| Contract | optional (OpenAPI) | required (.proto) |
| Streaming | limited | built-in, bidirectional |
| Browser support | native | needs gRPC-Web |
| Best for | public APIs | internal service-to-service |

> **In real projects:** Public APIs stay REST/JSON for browsers; internal high-volume calls use gRPC.

## Interview answers
- **When choose gRPC?** Internal microservice calls needing low latency and strong contracts, streaming, or polyglot services — not for public browser-facing APIs.
